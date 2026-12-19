// 광고에 넣을 앱 화면(780x1688, 390x844 @2x)을 웹 개발 서버에서 퀴즈를 직접 진행하며 캡처한다
//   npx expo start --web --port 8099  (다른 창에서)
//   node marketing/ads/tools/capture-screens.js en      → marketing/ads/src/screens/en/*.png
//   node marketing/ads/tools/capture-screens.js ko      → marketing/ads/src/screens/*.png (덮어씀)
// 화면 구성은 한국어판 캡처와 같다: 인트로 → 부위 선택(등·어깨, 뱃살) → 등 정보 → 푸시업 질문 → 로딩 54% → 결과 → 결제 → 운동
const path = require('path');
const { chromium } = require('playwright');

const LANG = process.argv[2] || 'en';
const BASE = process.env.APP_URL || 'http://localhost:8099';
const OUT = path.resolve(__dirname, '..', 'src', 'screens', LANG === 'ko' ? '' : LANG);
const EN = LANG === 'en';
const t = (ko, en) => (EN ? en : ko);
// 결과 화면 이름 (한국어판은 '지수')
const NAME = t('지수', 'Jess');

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: EN ? 'en-US' : 'ko-KR' });
  // 헤드리스 브라우저는 화면 꺼짐 방지(Wake Lock)를 거부해 개발 모드 오류창이 뜨므로 캡처할 때만 대체한다
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => ({ release: async () => {}, addEventListener() {} }) } }); });
  const p = await ctx.newPage();
  // 영어판은 화면에 남은 한글을 찾아 출력한다 (번역 누락 확인)
  const hangul = async (name) => { if (!EN) return; const k = await p.evaluate(() => (document.body.innerText.match(/[^\n]*[가-힣][^\n]*/g) || []).slice(0, 10)); if (k.length) console.log('  한글 남음', name, JSON.stringify(k)); };
  const shot = async (name) => { await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, `${name}.png`) }); console.log('shot', name); await hangul(name); };
  const click = async (text) => { await p.getByText(text, { exact: true }).first().click(); };

  await p.goto(`${BASE}/quiz?lang=${LANG}`, { waitUntil: 'networkidle', timeout: 180000 });
  await p.waitForTimeout(2000);
  await shot('01-intro');
  await click(t('퀴즈 시작하기', 'Start the quiz'));

  await click(t('여성', 'Female'));
  await p.waitForTimeout(500);
  await click(t('30–39세', '30–39'));
  await p.waitForTimeout(500);
  await click(t('체력·건강', 'Fitness & health'));
  await p.waitForTimeout(500);
  await click(t('계속', 'Continue')); // 목표 응원 화면
  await click(t('보통', 'Average'));
  await p.waitForTimeout(500);
  await click(t('등·어깨 라인', 'Back & shoulders'));
  await click(t('뱃살·코어', 'Belly & core'));
  await shot('02-focus');
  await click(t('다음', 'Next'));
  await shot('03-info-back');
  await click(t('계속', 'Continue'));
  await click(t('거의 처음이에요', "I'm just getting started"));
  await p.waitForTimeout(600);
  await shot('04-pushup');
  await click(t('아직 못 해요', 'None yet'));
  await p.waitForTimeout(500);
  await click(t('계속', 'Continue')); // 푸시업 응원 화면
  await click(t('20분 정도', 'About 20 min'));
  await p.waitForTimeout(500);
  await click(t('주 3회', '3 days'));
  await p.waitForTimeout(500);
  await click(t('계속', 'Continue'));
  const typeNext = async (v) => { await p.keyboard.type(v); await p.waitForTimeout(300); await click(t('다음', 'Next')); await p.waitForTimeout(500); };
  await typeNext(t('163', '64'));
  await typeNext(t('58', '128'));
  await typeNext(t('58', '128'));
  await p.keyboard.type(NAME);
  await click(t('다음', 'Next'));
  // 로딩 54% 근처에서 찍는다 (2%씩 60ms)
  await p.waitForTimeout(1550);
  await p.screenshot({ path: path.join(OUT, '05-loading.png') }); console.log('shot 05-loading');
  await p.getByText(t('내 플랜 시작하기', 'Start my plan'), { exact: true }).waitFor({ timeout: 20000 });
  await shot('06-result');
  await click(t('내 플랜 시작하기', 'Start my plan'));
  await shot('07-paywall');

  // 운동 화면: 플랜 시작(한국어는 결제 의향 측정의 무료 시작) → 홈 → 운동
  if (EN) {
    // 영어판 결제 버튼은 Polar 결제창으로 나가므로, 결제 후 돌아오는 주소로 플랜을 열고 홈으로 간다
    await p.goto(`${BASE}/quiz/success?checkout_id=capture&plan=plan_8w`, { waitUntil: 'networkidle', timeout: 180000 });
    await p.waitForTimeout(1500);
    await p.goto(`${BASE}/`, { waitUntil: 'networkidle', timeout: 180000 });
  } else {
    await p.getByText(t('8주 플랜 시작하기', 'Start 8-Week Plan'), { exact: false }).first().click();
    await click(t('무료로 플랜 시작하기', 'Start my plan for free'));
  }
  await p.waitForTimeout(2500);
  await shot('08-home');
  await p.goto(`${BASE}/workout`, { waitUntil: 'networkidle', timeout: 180000 });
  await p.waitForTimeout(2500);
  await shot('09-workout');
  // 나머지 탭 화면은 캡처 없이 한글만 확인
  for (const r of ['/analysis', '/simulation', '/profile']) {
    await p.goto(`${BASE}${r}`, { waitUntil: 'networkidle', timeout: 180000 });
    await p.waitForTimeout(2000);
    await hangul(r);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
