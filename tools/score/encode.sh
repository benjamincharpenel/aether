#!/bin/sh
# Turns the rendered sound into what the application ships. Usage: encode.sh <rendered folder> <src/assets/audio>
# Opus in WebM first, about half the weight at equal quality; MP3 for the browsers that do not read it.
set -eu
from=$1
to=$2
mkdir -p "$to/signs"
encode() { # name, Opus rate, MP3 rate, folder
  ffmpeg -hide_banner -loglevel error -y -i "$from/$1.wav" -map_metadata -1 -fflags +bitexact -flags:a +bitexact -c:a libopus -b:a "$2" -vbr on -application audio "$to/$4$1.webm"
  ffmpeg -hide_banner -loglevel error -y -i "$from/$1.wav" -map_metadata -1 -fflags +bitexact -flags:a +bitexact -c:a libmp3lame -b:a "$3" "$to/$4$1.mp3"
}
encode beyond-the-horizon 112k 160k ''
encode beyond-the-horizon-weightless 112k 160k ''
encode horizon-air 64k 96k ''
encode horizon-depth 56k 80k ''
for sign in open close select confirm on off enter leave; do encode "$sign" 56k 64k signs/; done
