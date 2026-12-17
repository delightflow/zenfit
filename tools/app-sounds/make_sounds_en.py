# 운동 화면의 영어 숫자·안내 소리(assets/sounds/en/*.mp3)를 광고 내레이션과 같은 남성 목소리(Qwen3-TTS 복제)로 만든다
#   <qwen venv python> make_sounds_en.py <기준 목소리.wav>
#   ONLY=5,15,go VO_SEED=900 ... 로 일부만 다시 만든다 (Whisper 확인에서 잘못 들린 것)
#   기준 목소리: marketing/ads/src/audio/vo/_ref/cand-4.wav (한국어 문장 REF_TEXT 를 읽은 녹음)
# 실행 환경은 marketing/ads/src/audio/make_vo.py 와 같다 (D:\CodexWork\patentwith-qwen3tts-20261115\.venv, 오프라인).
import os, subprocess, sys
for k in ('HF_HUB_OFFLINE', 'TRANSFORMERS_OFFLINE', 'HF_HUB_DISABLE_TELEMETRY'):
    os.environ[k] = '1'
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'assets', 'sounds', 'en'))
MODELS = os.environ.get('QWEN_TTS_DIR', r'D:\CodexWork\patentwith-qwen3tts-20261115')
REF_TEXT = '기구 없이, 하루 이십 분이면 충분해요. 오늘부터 같이 시작해요.'
WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
         'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
         'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty']
PHRASES = {'start': "Let's get started!", 'set_complete': 'Set complete!', 'go': "Let's go!", 'rest': 'Rest.'}


def trim(a, thr=0.01):
    idx = np.flatnonzero(np.abs(a) > thr)
    return a if len(idx) == 0 else a[max(0, idx[0] - 240): idx[-1] + 1200]


def main(ref):
    m = Qwen3TTSModel.from_pretrained(os.path.join(MODELS, 'model'), device_map='cuda:0', dtype=torch.bfloat16,
                                      attn_implementation='sdpa', local_files_only=True)
    prompt = m.create_voice_clone_prompt(ref_audio=ref, ref_text=REF_TEXT)
    os.makedirs(OUT, exist_ok=True)
    items = {str(i + 1): w.capitalize() + '!' for i, w in enumerate(WORDS)} | {'5': 'Five.'} | PHRASES   # 'Five!' 는 FIBE 로 들려 마침표로
    only = [x for x in os.environ.get('ONLY', '').split(',') if x]
    for name, text in items.items():
        if only and name not in only:
            continue
        # 짧은 단어는 생성이 끝나지 않고 길게 이어질 때가 있어 토큰 수를 막고, 2초를 넘으면 시드를 바꿔 다시 만든다
        for seed in range(int(os.environ.get('VO_SEED', '473')), 10**6):
            torch.manual_seed(seed)
            w, sr = m.generate_voice_clone(text=text, language='English', voice_clone_prompt=prompt, non_streaming_mode=True, max_new_tokens=60)
            a = trim(w[0])
            if len(a) / sr <= 2.0:
                break
            print('  retry', name, f'{len(a) / sr:.1f}s', flush=True)
        wav = os.path.join(OUT, f'{name}.wav')
        sf.write(wav, a, sr, subtype='PCM_16')
        mp3 = os.path.join(OUT, f'{name}.mp3')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-ac', '1', '-b:a', '64k', mp3], check=True)
        os.remove(wav)
        print(name, f'{len(a) / sr:.2f}s', text, flush=True)


if __name__ == '__main__':
    main(sys.argv[1])
