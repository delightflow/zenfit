# Qwen3-TTS 기본 화자로 코칭 음원을 생성하고 앱에서 쓰는 MP3와 모듈 목록을 만든다.
import argparse
import json
import os
from pathlib import Path
import subprocess
import time

os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1', HF_HUB_DISABLE_TELEMETRY='1')
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'assets' / 'coach'
VOICES = {'ko': ('Korean', 'Sohee'), 'en': ('English', 'Ryan')}
PACE = {'ko': ('Korean', 'Ryan'), 'en': ('English', 'Aiden')}


def encode(wav, rate, path):
    samples = np.flatnonzero(np.abs(wav) > .012)
    if not len(samples):
        raise ValueError(f'Silent cue: {path}')
    wav = wav[max(0, samples[0] - int(.09*rate)):samples[-1] + int(.19*rate)]
    if not .5 < len(wav)/rate < 7.5:
        raise ValueError(f'Check duration {path}: {len(wav)/rate:.2f}')
    path.parent.mkdir(parents=True, exist_ok=True)
    # 한 구간에서 안내 둘을 이어 재생해도 다음 구간을 침범하지 않게 한다.
    filters = 'loudnorm=I=-17:TP=-2:LRA=7,aresample=24000'
    if len(wav)/rate > 5.3:
        filters = f'atempo={min(1.14,len(wav)/rate/5.3)},' + filters
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','pipe:0',
                    '-af',filters,'-b:a','80k','-map_metadata','-1',str(path)],
                   input=np.asarray(wav,dtype='<f4').tobytes(), check=True)
    return round(sf.info(str(path)).duration, 2)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('model', help='로컬 Qwen3-TTS-12Hz-0.6B-CustomVoice 경로')
    parser.add_argument('--batch', type=int, default=6)
    parser.add_argument('--seed', type=int, default=317)
    parser.add_argument('--lang', choices=VOICES)
    parser.add_argument('--pace', action='store_true', help='짧은 신호를 주는 코치 음원 생성')
    parser.add_argument('--only', help='다시 생성할 키 목록 (쉼표로 구분)')
    args = parser.parse_args()
    print('GPU', torch.cuda.get_device_name(0), torch.cuda.mem_get_info(), flush=True)
    model = Qwen3TTSModel.from_pretrained(args.model, device_map='cuda:0', dtype=torch.bfloat16,
                                          attn_implementation='sdpa', local_files_only=True)
    script = json.loads(Path(__file__).with_name('pace.json' if args.pace else 'coach.json').read_text(encoding='utf8'))
    only = set(args.only.split(',')) if args.only else set()
    voices = PACE if args.pace else VOICES
    for i, (lang, (language, speaker)) in enumerate(voices.items()):
        if args.lang and lang != args.lang:
            continue
        folder = (ROOT / 'assets' / 'pace' if args.pace else OUT) / lang
        keys = [k for k in script if (k in only if only else not (folder / (k+'.mp3')).exists())]
        for j in range(0, len(keys), args.batch):
            group = keys[j:j+args.batch]
            torch.manual_seed(args.seed + list(script).index(group[0]))
            start = time.monotonic()
            waves, rate = model.generate_custom_voice(text=[script[k][i] for k in group],
                language=language, speaker=speaker, max_new_tokens=93, non_streaming_mode=True)
            for key, wav in zip(group,waves):
                try:
                    seconds = encode(wav, rate, folder / (key+'.mp3'))
                    print(lang, key, seconds, flush=True)
                except ValueError as error:
                    print(error, flush=True)
            print('batch', round(time.monotonic()-start,1), 's', torch.cuda.max_memory_allocated()//1048576, 'MiB',flush=True)
    if not only and not args.lang and not args.pace:
        lines = ['// 코칭 음원의 정적 경로를 등록한다. make_coach.py에서 생성한다.', 'export const coachClips = {']
        for lang in VOICES:
            lines.append(f'  {lang}: {{')
            for key in script:
                assert (OUT / lang / (key+'.mp3')).exists(), (lang,key)
                lines.append(f"    {key}: require('../assets/coach/{lang}/{key}.mp3'),")
            lines.append('  },')
        lines.append('};')
        (ROOT / 'services' / 'coachClips.generated.ts').write_text('\n'.join(lines)+'\n', encoding='utf8', newline='\n')


if __name__ == '__main__':
    main()
