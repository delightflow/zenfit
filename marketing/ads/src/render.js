// 광고 소재 렌더러: 프레임 단위 스크린샷 → ffmpeg(H.264)
//   node render.js                       # 전체 (영상 5개 + 정적 이미지)
//   node render.js --only pushup         # 한 컨셉만
//   node render.js --preview 1,4,8,13    # 지정 초의 프레임만 PNG로 (확인용)
// 필요: Playwright(Chromium), ffmpeg
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const SRC = __dirname;
const OUT = path.resolve(SRC, '..', 'out');
const FPS = 30;
const CONCEPTS = ['pushup', 'monday', 'norenew', 'back', 'routine', 'demo'];
const STATIC_SIZES = [['feed45', 1080, 1350], ['square', 1080, 1080], ['story', 1080, 1920]];

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : CONCEPTS;
const preview = args.includes('--preview') ? args[args.indexOf('--preview') + 1].split(',').map(Number) : null;
const tmpRoot = process.env.FRAMES_DIR || path.join(require('os').tmpdir(), 'simfit-frames');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const url = (c, m, w, h) => `file://${path.join(SRC, 'ad.html')}?c=${c}&m=${m}&w=${w}&h=${h}`;

  for (const c of only) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(url(c, 'video', 1080, 1920));
    await page.evaluate(() => window.ready);
    const stage = await page.$('#stage');

    if (preview) {
      for (const t of preview) {
        await page.evaluate((t) => window.seek(t), t);
        await stage.screenshot({ path: path.join(OUT, `preview-${c}-${t}s.png`) });
      }
      await page.close();
      console.log('preview', c);
      continue;
    }

    const dur = await page.evaluate(() => window.DURATION);
    const dir = path.join(tmpRoot, c);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const frames = Math.round(dur * FPS);
    for (let i = 0; i < frames; i++) {
      await page.evaluate((t) => window.seek(t), i / FPS);
      await stage.screenshot({ path: path.join(dir, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
    }
    await page.close();
    const mp4 = path.join(OUT, `simfit_${c}_9x16_15s.mp4`);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'),
      // 무음 오디오 트랙 (일부 매체는 오디오 트랙이 없으면 거부)
      '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-shortest',
      '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow',
      '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', mp4]);
    // 썸네일 (엔드카드 직전 장면)
    fs.copyFileSync(path.join(dir, `${String(Math.round(1.5 * FPS)).padStart(4, '0')}.jpg`), path.join(OUT, `simfit_${c}_thumb.jpg`));
    fs.rmSync(dir, { recursive: true, force: true });
    console.log('video', mp4);

    for (const [name, w, h] of STATIC_SIZES) {
      const sp = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      await sp.goto(url(c, 'static', w, h));
      await sp.evaluate(() => window.ready);
      await (await sp.$('#stage')).screenshot({ path: path.join(OUT, `simfit_${c}_${name}_${w}x${h}.png`) });
      await sp.close();
    }
    console.log('static', c);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
