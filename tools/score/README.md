# La musique d'AETHER, refaite par une commande

Tout ce que l'on entend dans AETHER est écrit ici, en code, et joué par des instruments enregistrés.

| Fichier | Rôle |
| --- | --- |
| `horizon.py` | La partition de « Beyond the Horizon », première version |
| `weightless.py` | Sa variation plus douce, celle que l'application joue |
| `places.py` | Les ambiances et les sons d'interaction |
| `instruments.py`, `sampler.py` | Lire les enregistrements, jouer une note |
| `mixing.py`, `render.py` | Équilibre, salle, niveau, rendu |
| `encode.sh` | Fichiers livrés, Opus et MP3 |
| `analyse.py`, `compare.py` | Niveaux, équilibre, frottements écrits, clics ; deux versions face à face |
| `recordings.json`, `fetch.py` | Les enregistrements utilisés, leur révision et leur empreinte |

## Refaire

Il faut Python 3, numpy et ffmpeg. Les instruments pèsent environ 550 Mo ; ils ne sont pas dans le dépôt.

```bash
python3 tools/score/fetch.py .cache/instruments
```

```bash
python3 tools/score/render.py .cache/instruments .cache/score
```

```bash
tools/score/encode.sh .cache/score src/assets/audio
```

Le rendu prend quelques minutes. Il redonne les mêmes fichiers WAV à l'octet près sur la même machine ; un autre processeur ou une autre version de numpy peut changer les derniers bits, sans effet audible.

Pour n'en refaire qu'un : `render.py .cache/instruments .cache/score horizon-air`. Pour contrôler : `analyse.py .cache/score/*.wav`.

Droits et validation : [docs/AUDIO.md](../../docs/AUDIO.md).
