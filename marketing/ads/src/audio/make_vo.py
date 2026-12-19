# 광고 내레이션을 로컬 Qwen3-TTS로 생성한다 (패튼위드 홍보 영상과 같은 방식)
#   python make_vo.py design            # 음성 설계 모델로 남성 기준 목소리 후보 → vo/_ref/cand-*.wav
#   python make_vo.py lines <ref.wav>   # 기준 목소리 복제로 vo.json 전체 문장 → vo/<광고>/<번호>.wav
#   python make_vo.py lines <ref.wav> --only pushup,back
#   VO_SPEED=1.12 python make_vo.py lines <ref.wav>   # 전체를 12% 빠르게 (경쾌한 톤)
#   LINES=back/05,routine/06 VO_SEED=700 python make_vo.py lines <ref.wav>   # 검수에서 걸린 문장만 다시
#   VO_LANG=en python make_vo.py lines <ref.wav>      # 영어 대본 vo.en.json → vo_en/<광고>/<번호>.wav (같은 목소리)
# 실행 환경: D:\CodexWork\patentwith-qwen3tts-20261115\.venv (qwen_tts, torch cu)
# 모델: 같은 폴더 model-voicedesign(1.7B, 음성 설계), model(0.6B, 음성 복제). 오프라인으로만 실행.
# 장면보다 길면 ffmpeg atempo 로 최대 1.15배까지 당기고, 그래도 넘치면 report 에 over 표시.
import json, os, subprocess, sys
for k in ('HF_HUB_OFFLINE', 'TRANSFORMERS_OFFLINE', 'HF_HUB_DISABLE_TELEMETRY'):
    os.environ[k] = '1'
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

HERE = os.path.dirname(os.path.abspath(__file__))
LANG = os.environ.get('VO_LANG', 'ko')   # ko | en
OUT = os.path.join(HERE, 'vo' if LANG == 'ko' else f'vo_{LANG}')
REF_DIR = os.path.join(HERE, 'vo', '_ref')   # 기준 목소리 후보는 언어와 상관없이 vo/_ref
MODELS = os.environ.get('QWEN_TTS_DIR', r'D:\CodexWork\patentwith-qwen3tts-20261115')
REF_TEXT = '기구 없이, 하루 이십 분이면 충분해요. 오늘부터 같이 시작해요.'
VOICES = [
    '20대 후반 한국인 남성. 밝고 자신감 있는 운동 코치 톤, 또렷한 발음, 약간 빠른 말투.',
    '30대 초반 한국인 남성. 낮고 차분하지만 힘 있는 목소리, 친근한 광고 내레이션.',
    '20대 한국인 남성. 에너지 넘치고 경쾌한 목소리, 웃으며 말하는 느낌.',
]
MARGIN = 0.15   # 다음 장면 전에 남길 여유(초)
MAX_TEMPO = 1.15
SEED = int(os.environ.get('VO_SEED', '473'))   # 발음이 어긋난 문장은 시드를 바꿔 다시 생성
SPEED = float(os.environ.get('VO_SPEED', '1'))   # 전체 말 속도 배율 (예: 1.12 = 12% 빠르게)
LINES = [x for x in os.environ.get('LINES', '').split(',') if x]   # 일부 문장만 다시 만들 때 (광고/번호)


def load(name):
    return Qwen3TTSModel.from_pretrained(os.path.join(MODELS, name), device_map='cuda:0', dtype=torch.bfloat16,
                                         attn_implementation='sdpa', local_files_only=True)


def trim(a, thr=0.01):
    idx = np.flatnonzero(np.abs(a) > thr)
    return a if len(idx) == 0 else a[max(0, idx[0] - 240): idx[-1] + 1200]


def design(n=2):
    m = load('model-voicedesign')
    d = REF_DIR; os.makedirs(d, exist_ok=True)
    k = 0
    for vi, desc in enumerate(VOICES):
        for j in range(n):
            torch.manual_seed(100 + vi * 10 + j)
            w, sr = m.generate_voice_design(text=REF_TEXT, instruct=desc, language='Korean')
            sf.write(os.path.join(d, f'cand-{k}.wav'), trim(w[0]), sr, subtype='PCM_16')
            print('cand', k, f'{len(w[0]) / sr:.2f}s', desc, flush=True)
            k += 1


def tempo(path, factor):
    tmp = path + '.tmp.wav'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-af', f'atempo={factor:.3f}', tmp], check=True)
    os.replace(tmp, path)


def lines(ref, only=None):
    m = load('model')
    prompt = m.create_voice_clone_prompt(ref_audio=ref, ref_text=REF_TEXT)
    script = {k: v for k, v in json.load(open(os.path.join(HERE, 'vo.json' if LANG == 'ko' else f'vo.{LANG}.json'), encoding='utf8')).items() if not k.startswith('_')}
    os.makedirs(OUT, exist_ok=True)
    rp = os.path.join(OUT, 'report.json')
    report = json.load(open(rp, encoding='utf8')) if os.path.exists(rp) else {}
    for c, items in script.items():
        if only and c not in only:
            continue
        d = os.path.join(OUT, c); os.makedirs(d, exist_ok=True)
        for i, (start, text, end) in enumerate(items):
            if LINES and f'{c}/{i:02d}' not in LINES:
                continue
            room = end - start - MARGIN
            torch.manual_seed(SEED + i)
            # 짧은 문장은 생성이 끝나지 않고 길어질 때가 있어 장면 길이의 2배(12Hz 토큰)로 막는다
            w, sr = m.generate_voice_clone(text=text, language='Korean' if LANG == 'ko' else 'English', voice_clone_prompt=prompt, non_streaming_mode=True,
                                           max_new_tokens=int((end - start) * 12 * 2) + 12)
            a = trim(w[0]); f = os.path.join(d, f'{i:02d}.wav')
            sf.write(f, a, sr, subtype='PCM_16')
            if SPEED != 1:
                tempo(f, SPEED)
            sec = sf.info(f).duration
            if sec > room:
                tempo(f, min(MAX_TEMPO, sec / room))
                sec = sf.info(f).duration
            report[f'{c}/{i:02d}'] = {'text': text, 'start': start, 'sec': round(sec, 2), 'room': round(room, 2), 'over': sec > room + 0.01}
            print(c, i, f'{sec:.2f}s / {room:.2f}s', 'OVER' if sec > room + 0.01 else '', text, flush=True)
    json.dump(report, open(rp, 'w', encoding='utf8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
    design() if sys.argv[1] == 'design' else lines(sys.argv[2], only)
