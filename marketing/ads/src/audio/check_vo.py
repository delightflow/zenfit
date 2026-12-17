# 생성한 내레이션을 Whisper로 받아 적어 대본과 글자 단위로 비교한다 (발음 검수)
#   python check_vo.py vo/_ref/cand-*.wav      # 후보 목소리 검수 (기준 문장과 비교)
#   python check_vo.py                         # vo/report.json 의 전체 문장 검수
#   VO_LANG=en python check_vo.py              # 영어 vo_en/report.json 검수 (영어로 받아 적음)
import glob, json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

HERE = os.path.dirname(os.path.abspath(__file__))
REF_TEXT = '기구 없이, 하루 이십 분이면 충분해요. 오늘부터 같이 시작해요.'
LANG = os.environ.get('VO_LANG', 'ko')
VO_DIR = os.path.join(HERE, 'vo' if LANG == 'ko' else f'vo_{LANG}')


def norm(s):
    s = re.sub(r'[^가-힣a-zA-Z0-9]', '', s)
    if LANG != 'ko':
        s = s.lower()
        for a, b in [('27', 'twentyseven'), ('20', 'twenty'), ('8', 'eight'), ('5', 'five'), ('1', 'one')]:
            s = s.replace(a, b)
        return s
    for a, b in [('20', '이십'), ('8', '팔'), ('5', '오'), ('1', '일'), ('0', '영'), ('355', '삼백오십오')]:
        s = s.replace(a, b)
    return s


def cer(ref, hyp):
    r, h = norm(ref), norm(hyp)
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (r[i - 1] != h[j - 1]))
    return d[len(h)] / max(1, len(r))


def load(f):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


m = WhisperModel('medium', device='cpu', compute_type='int8', download_root=os.environ.get('WHISPER_DIR'))
hear = lambda f: ''.join(s.text for s in m.transcribe(load(f), language=LANG, beam_size=5)[0]).strip()

if len(sys.argv) > 1:
    for f in sorted(sum((glob.glob(a) for a in sys.argv[1:]), [])):
        h = hear(f)
        print(f'{os.path.basename(f)}  CER {cer(REF_TEXT, h):.2f}  | {h}', flush=True)
else:
    rep = json.load(open(os.path.join(VO_DIR, 'report.json'), encoding='utf8'))
    bad = 0
    for k, v in rep.items():
        h = hear(os.path.join(VO_DIR, k + '.wav'))
        e = cer(v['text'], h)
        bad += e > 0.15
        print(f'{"!!" if e > 0.15 else "ok"} {k}  CER {e:.2f}  {v["sec"]}s/{v["room"]}s  | {v["text"]}  →  {h}', flush=True)
    print('문제 문장', bad, '/', len(rep))
