import json
import sys
import os

songs_listed = json.load(open("music/songs.json"))

def yn(prompt: str) -> bool:
    while True:
        ans = input(prompt + "(y/n) ")
        if ans == 'y':
            return True
        if ans == 'n':
            return False

def ask(prompt: str, default: str | None) -> str:
    prompt += "" if default is None else f"[{default}] "
    while True:
        ans = input(prompt).strip()
        if ans:
            return ans
        if default is not None:
            return default
        continue

def askf(prompt: str, default: float | None) -> float:
    while True:
        ans = ask(prompt, str(default))
        try:
            return float(ans)
        except ValueError:
            print("Not a number")

songs = sorted(x for x in os.listdir("music") if not x.endswith('.json'))
idx: str | int | None = None
msg = ""

for i, song in enumerate(songs):
    preface = f"({i}) {song} "
    # TODO: Hardcoded
    inc_mark = ' ' * (50-len(preface)) + '\x1b[31m(ALREADY LISTED)\x1b[0m' if song[:song.rfind('.')] in songs_listed else ''
    print(f"{preface}{inc_mark}")

while True:
    print(msg)
    idx = input("Choose song: ")
    if not idx.isnumeric():
        msg = "======== Not a number!!!"
        continue
    idx = int(idx)
    # idx cannot be less than 0, this check is just for case
    if idx < 0 or idx >= len(songs):
        msg = "======== Invalid index!!!"
        continue
    break


song_name_raw = songs[idx]
song_name = song_name_raw[:song_name_raw.rfind('.')]

print(f"Chose {song_name}")

if song_name in songs_listed:
    if not yn("Song seems to be already listed. Do you want to add it again?"):
        exit()

composer, title = None, None

# BandCamp-ish naming format
tmp = song_name.split(' - ', maxsplit=1)
if len(tmp) == 2:
    composer = tmp[0]
    title = tmp[1]
# TODO: add other formats to guess from

if composer is not None:
    composer = composer.strip()
if title is not None:
    title = title.strip()

jname = song_name
gain = 1.0
loop_start = 0.0

while True:
    composer = ask("Who is the composer of the song?", composer)
    title = ask("What is the title of the song?", title)
    jname = ask("What to call json file?", jname)
    jname_full = f"music/{jname}.json"
    if os.path.exists(jname_full):
        if not yn("Json file seems to exist. Do you want to rewrite it?"):
            continue
    gain = askf("How much to gain the volume?", gain)
    loop_start = askf("Where does the loop start(0 - no loop)?", loop_start)

    d = {
        "file": song_name_raw,
        "title": title,
        "composer": composer,
        "gain": gain,
    }
    if loop_start != 0.0:
        d["loop_start"] = loop_start
    result = json.dumps(d, indent=4)
    print(result)
    print(f"Into {jname_full}")
    if not yn("Confirm"):
        continue
    with open(jname_full, 'w') as f:
        f.write(result)
    if yn("Add the song to the songs list?"):
        songs = json.load(open("music/songs.json"))
        songs.append(jname)
        with open("music/songs.json", 'w') as f:
            json.dump(songs, f, indent=4)
    break
