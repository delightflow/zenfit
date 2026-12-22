// 동작 시연 영상 렌더러
//   node render.js                 # 전체 → assets/demos/<id>.mp4
//   node render.js --only pushup,squat
//   node render.js --angle --only lunge,high_knees,bird_dog,dead_bug  # 보조 시점
//   node render.js --check         # IK 도달 오차·바닥 관통 검사
//   node render.js --sheet         # 키 장면 콘택트 시트 → tools/exercise-demos/out/sheet-<id>.png
//   node render.js --tex           # textures/face.png, top.png 를 입혀서 렌더
//   node render.js --bg living-16x9.jpg  # backgrounds/ 의 실사 사진 위에 합성 (Gemini 나노바나나 생성)
// 출력: 1280x720, 30fps, H.264, 2회 반복(최소 4초)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT_VIDEO = path.join(ROOT, 'assets', process.argv.includes('--angle') ? 'angles' : 'demos');
const OUT_SHEET = path.join(__dirname, 'out');
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const FPS = 30;
const width = 1280, height = 720;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const { EXERCISES } = await import(require('url').pathToFileURL(path.join(__dirname, 'poses.js')).href);
  const ids = opt('--only') ? opt('--only').split(',') : Object.keys(EXERCISES);
  const browser = await chromium.launch({ channel: flag('--chrome') ? 'chrome' : undefined, args: flag('--software') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : [...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  fs.mkdirSync(OUT_VIDEO, { recursive: true });
  fs.mkdirSync(OUT_SHEET, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'demo-'));

  for (const id of ids) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (e) => console.error(id, 'pageerror', e.message));
    await page.goto(`http://127.0.0.1:${port}/tools/exercise-demos/scene.html?w=${width}&h=${height}&tex=${flag('--tex') ? 1 : 0}${opt('--bg') ? `&bg=backgrounds/${opt('--bg')}` : ''}`);
    await page.waitForFunction(() => window.ready === true);
    const { period } = await page.evaluate(([id, angle]) => window.setup(id, angle), [id, flag('--angle')]);
    async function frame(time, file) {
      const jpeg = await page.evaluate(t => {
        window.renderAt(t);
        return window.snapshot();
      }, time);
      fs.writeFileSync(file, Buffer.from(jpeg, 'base64'));
    }

    if (flag('--check')) {
      console.log(id.padEnd(22), JSON.stringify(await page.evaluate(() => window.check(48))));
    } else if (flag('--sheet')) {
      const n = 6, files = [];
      for (let i = 0; i < n; i++) {
        const f = path.join(tmp, `${id}-${i}.jpg`);
        await frame(i * period / n, f);
        files.push(f);
      }
      const inputs = files.flatMap((f) => ['-i', f]);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-filter_complex',
        `[0][1][2]hstack=3[a];[3][4][5]hstack=3[b];[a][b]vstack=2,scale=1440:-1`, path.join(OUT_SHEET, `sheet-${id}.png`)]);
      console.log('sheet', id);
    } else {
      const reps = Math.max(2, Math.ceil(4 / period));
      const frames = Math.round(period * FPS);
      const dir = path.join(tmp, id);
      fs.mkdirSync(dir, { recursive: true });
      // 정지 자세도 포함해 한 주기만 그린 뒤 인코딩할 때 반복한다.
      const count = EXERCISES[id].keys.length === 1 ? 1 : frames;
      for (let i = 0; i < count; i++) {
        await frame(i * period / frames, path.join(dir, String(i).padStart(4, '0') + '.jpg'));
      }
      const out = path.join(OUT_VIDEO, `${id}.mp4`);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-stream_loop', '-1', '-i', path.join(dir, '%04d.jpg'), '-frames:v', String(frames * reps),
        '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', '19', '-preset', 'fast', '-movflags', '+faststart', '-an', out]);
      fs.rmSync(dir, { recursive: true, force: true });
      console.log('video', id, (fs.statSync(out).size / 1024).toFixed(0) + 'KB');
    }
    await page.close();
  }
  await browser.close();
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
