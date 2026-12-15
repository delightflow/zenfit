# 광고 내레이션을 OmniVoice로 생성한다 (남성 기준 목소리 1개를 정해 모든 문장을 같은 목소리로 복제)
#   python make_vo.py design            # 기준 목소리 후보 N개 → vo/_ref/cand-*.wav (한 문장)
#   python make_vo.py lines <ref.wav>   # vo.json 전체 문장 → vo/<광고>/<번호>.wav
#   python make_vo.py lines <ref.wav> --only pushup,back
# 장면보다 길게 나온 문장은 duration 으로 장면 길이에 맞춰 다시 생성한다.
import json, os, sys
import numpy as np
import soundfile as sf
import torch
from omnivoice import OmniVoice

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'vo')
SR = 24000
REF_TEXT = '기구 없이, 하루 이십 분이면 충분해요. 오늘부터 같이 시작해요.'
MARGIN = 0.15  # 다음 장면 전에 남길 여유(초)


def trim(a, thr=0.01):
    idx = np.flatnonzero(np.abs(a) > thr)
    return a if len(idx) == 0 else a[max(0, idx[0] - 240): idx[-1] + 1200]


def load():
    return OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map='cuda:0' if torch.cuda.is_available() else 'cpu',
                                     dtype=torch.float16 if torch.cuda.is_available() else torch.float32)


def design(n=6):
    m = load()
    d = os.path.join(OUT, '_ref'); os.makedirs(d, exist_ok=True)
    styles = ['male, young adult, moderate pitch', 'male, young adult, low pitch', 'male, middle-aged, moderate pitch']
    for i in range(n):
        torch.manual_seed(100 + i)
        a = trim(m.generate(text=REF_TEXT, instruct=styles[i % len(styles)])[0])
        sf.write(os.path.join(d, f'cand-{i}.wav'), a, SR)
        print('cand', i, styles[i % len(styles)], f'{len(a) / SR:.2f}s', flush=True)


def lines(ref, only=None):
    m = load()
    script = {k: v for k, v in json.load(open(os.path.join(HERE, 'vo.json'), encoding='utf8')).items() if not k.startswith('_')}
    report = {}
    for c, items in script.items():
        if only and c not in only:
            continue
        d = os.path.join(OUT, c); os.makedirs(d, exist_ok=True)
        for i, (start, text, end) in enumerate(items):
            room = end - start - MARGIN
            torch.manual_seed(7)
            a = trim(m.generate(text=text, ref_audio=ref, ref_text=REF_TEXT)[0])
            fitted = False
            if len(a) / SR > room:
                torch.manual_seed(7)
                a = trim(m.generate(text=text, ref_audio=ref, ref_text=REF_TEXT, duration=room)[0])
                fitted = True
            sf.write(os.path.join(d, f'{i:02d}.wav'), a, SR)
            report[f'{c}/{i:02d}'] = {'text': text, 'start': start, 'sec': round(len(a) / SR, 2), 'room': round(room, 2), 'fitted': fitted}
            print(c, i, f'{len(a) / SR:.2f}s / {room:.2f}s', 'fit' if fitted else '', text, flush=True)
    json.dump(report, open(os.path.join(OUT, 'report.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    cmd = sys.argv[1]
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
    design() if cmd == 'design' else lines(sys.argv[2], only)
