// 광고 소재 렌더러: 프레임 단위 스크린샷 → ffmpeg(H.264)
//   node render.js                       # 전체 (영상 5개 + 정적 이미지)
//   node render.js --only pushup         # 한 컨셉만
//   node render.js --preview 1,4,8,13    # 지정 초의 프레임만 PNG로 (확인용)
//   node render.js --audio-only          # 영상은 그대로 두고 소리(내레이션+음악)만 다시 입힘
//   node render.js --vo                  # 내레이션 버전 → simfit_<컨셉>_9x16_15s_vo.mp4 (없으면 노래만 버전)
//   node render.js --real                # real/ 의 실사 클립을 3D 대신 섞음 → 파일명 끝에 _real
//   node render.js --lang en             # 영어판 (ad.html?lang=en, audio/vo.en.json·vo_en/, screens/en/) → 파일명 끝에 _en
// 소리: audio/vo/<컨셉>/NN.wav (audio/make_vo.py) + 배경음악 BGM(기본 audio/bgm.mp3, BGM_START초부터).
//       없으면 무음 트랙. 자세한 건 audio/README.md
// 필요: Playwright(Chromium), ffmpeg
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
const AUDIO = path.join(SRC, 'audio');
const BGM = process.env.BGM || path.join(AUDIO, 'bgm.mp3');
const BGM_START = Number(process.env.BGM_START || 37);
const VO = args.includes('--vo');
const REAL = args.includes('--real');
const LANG = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : 'ko';
const SUF = LANG === 'ko' ? '' : `_${LANG}`;
const videoName = (c) => `simfit_${c}_9x16_15s${VO ? '_vo' : ''}${REAL ? '_real' : ''}${SUF}.mp4`;

// 내레이션(장면 시각에 배치) + 배경음악(내레이션 구간 덕킹) → -14 LUFS 스테레오 48kHz
// 내레이션이 없으면 배경음악(노래)만, 둘 다 없으면 null (호출부에서 무음 트랙 사용)
function mixAudio(c, dur, outFile) {
  const script = JSON.parse(fs.readFileSync(path.join(AUDIO, LANG === 'ko' ? 'vo.json' : `vo.${LANG}.json`), 'utf8'))[c] || [];
  const vo = !VO ? [] : script.map(([start], i) => [start, path.join(AUDIO, LANG === 'ko' ? 'vo' : `vo_${LANG}`, c, `${String(i).padStart(2, '0')}.wav`)]).filter(([, f]) => fs.existsSync(f));
  const hasBgm = fs.existsSync(BGM);
  if (!vo.length && !hasBgm) return null;
  if (!vo.length) {
    // 노래만 (가사가 메시지를 전하는 버전): 앞뒤 페이드, -14 LUFS
    // -vn: Flow Music MP3 등은 앨범 표지가 영상 스트림으로 들어 있어 빼지 않으면 ffmpeg 가 멈춘다
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(BGM_START), '-t', String(dur), '-i', BGM, '-vn', '-af',
      `aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.15,afade=t=out:st=${dur - 0.8}:d=0.8,loudnorm=I=-14:TP=-1.5:LRA=11,apad=whole_dur=${dur},atrim=0:${dur}`,
      '-ar', '48000', '-c:a', 'aac', '-b:a', '128k', outFile]);
    return outFile;
  }
  const ins = [], f = [];
  if (hasBgm) ins.push('-ss', String(BGM_START), '-t', String(dur), '-i', BGM);
  vo.forEach(([, file]) => ins.push('-i', file));
  const off = hasBgm ? 1 : 0;
  vo.forEach(([start], i) => f.push(`[${i + off}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(start * 1000)}:all=1[v${i}]`));
  f.push(`${vo.map((_, i) => `[v${i}]`).join('')}amix=inputs=${vo.length}:normalize=0,apad=whole_dur=${dur}[vo]`);
  if (hasBgm) {
    f.push(`[0:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.35,afade=t=in:d=0.3,afade=t=out:st=${dur - 0.8}:d=0.8[bg]`);
    f.push('[vo]asplit[vo1][vo2]', '[bg][vo1]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350[bgd]');
    f.push(`[bgd][vo2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:${dur}[out]`);
  } else {
    f.push(`[vo]loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:${dur}[out]`);
  }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...ins, '-filter_complex', f.join(';'), '-map', '[out]', '-ar', '48000', '-c:a', 'aac', '-b:a', '128k', outFile]);
  return outFile;
}

if (args.includes('--audio-only')) {
  for (const c of only) {
    const mp4 = path.join(OUT, videoName(c));
    const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString());
    const m4a = mixAudio(c, dur, path.join(require('os').tmpdir(), `simfit-${c}.m4a`));
    if (!m4a) { console.log('skip (소리 파일 없음)', c); continue; }
    const tmp = mp4.replace(/\.mp4$/, '.tmp.mp4');
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', mp4, '-i', m4a, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', tmp]);
    fs.renameSync(tmp, mp4);
    fs.rmSync(m4a);
    console.log('audio', mp4);
  }
  process.exit(0);
}

(async () => {
  const { chromium } = require('playwright'); // --audio-only 에는 필요 없어서 여기서 불러옴
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const url = (c, m, w, h) => `file://${path.join(SRC, 'ad.html')}?c=${c}&m=${m}&w=${w}&h=${h}&vo=${VO ? 1 : 0}&real=${REAL ? 1 : 0}&lang=${LANG}`;

  for (const c of only) {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(url(c, 'video', 1080, 1920));
    await page.evaluate(() => window.ready);
    const stage = await page.$('#stage');

    if (preview) {
      for (const t of preview) {
        await page.evaluate((t) => window.seek(t), t);
        await stage.screenshot({ path: path.join(OUT, `preview-${c}-${t}s${SUF}.png`) });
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
    const mp4 = path.join(OUT, videoName(c));
    const m4a = mixAudio(c, dur, path.join(dir, 'audio.m4a'));
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'),
      // 내레이션+음악, 없으면 무음 오디오 트랙 (일부 매체는 오디오 트랙이 없으면 거부)
      ...(m4a ? ['-i', m4a] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']), '-shortest',
      '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow',
      '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', mp4]);
    // 썸네일 (엔드카드 직전 장면)
    fs.copyFileSync(path.join(dir, `${String(Math.round(1.5 * FPS)).padStart(4, '0')}.jpg`), path.join(OUT, `simfit_${c}_thumb${SUF}.jpg`));
    fs.rmSync(dir, { recursive: true, force: true });
    console.log('video', mp4);

    for (const [name, w, h] of STATIC_SIZES) {
      const sp = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      await sp.goto(url(c, 'static', w, h));
      await sp.evaluate(() => window.ready);
      await (await sp.$('#stage')).screenshot({ path: path.join(OUT, `simfit_${c}_${name}_${w}x${h}${SUF}.png`) });
      await sp.close();
    }
    console.log('static', c);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
