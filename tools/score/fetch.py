"""
Fetches the recordings the score is played with, and checks that they are the very same ones.

    python3 tools/score/fetch.py .cache/instruments

Only the files that are really used, at a fixed revision, about 550 MB. Nothing is kept in the repository.
"""
import hashlib
import json
import os
import sys
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))

if __name__ == '__main__':
    target = sys.argv[1]
    manifest = json.load(open(os.path.join(HERE, 'recordings.json')))
    wrong = []
    for library, entry in manifest.items():
        for path, digest in entry['files'].items():
            place = os.path.join(target, library, path)
            if not os.path.exists(place):
                os.makedirs(os.path.dirname(place), exist_ok=True)
                url = f"https://raw.githubusercontent.com/{entry['repository']}/{entry['revision']}/{urllib.parse.quote(path)}"
                urllib.request.urlretrieve(url, place)
            if hashlib.sha256(open(place, 'rb').read()).hexdigest() != digest:
                wrong.append(place)
        print(f"{library}: {len(entry['files'])} recordings, {entry['licence']}")
    if wrong:
        sys.exit('Not the expected recordings:\n' + '\n'.join(wrong))
