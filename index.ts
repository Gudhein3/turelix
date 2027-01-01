//    Turelix - A simple music player
//    Copyright (C) 2027 Nikolay Shevelko
//
//    This program is free software; you can redistribute it and/or modify
//    it under the terms of the GNU General Public License as published by
//    the Free Software Foundation; either version 2 of the License, or
//    (at your option) any later version.
//
//    This program is distributed in the hope that it will be useful,
//    but WITHOUT ANY WARRANTY; without even the implied warranty of
//    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
//    GNU General Public License for more details.
//
//    You should have received a copy of the GNU General Public License along
//    with this program; if not, see <https://www.gnu.org/licenses/>.

let music_list: Array<string> = [];

type MusicData = {
    name: string
    title: string
    composer: string
    gain: number
    buffer: AudioBuffer
    samples: Float32Array<ArrayBuffer>
    loop_start: number
    sample_rate: number
    duration: number
    formal_name: string
};

console.log("If it says something like \"AudioContext was prevented of playing\",\nAnd, I know it will,\nJust ignore it.\nThat message doesn't mean anything, and the sound is going to play anyways, so why do care?.");

let current_music: MusicData = null as any as MusicData;

let loading_list: string[] = [];
const onmusicload = new OcEvent();
// LLM-generated slop section
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
//

// Utils
  function to_ordinal(n: number): string {
      const last = n % 10;
      let suffix;
      if (10 < (n % 100) && (n % 100) < 20) suffix = 'th';
      else if (last == 1) suffix = 'st';
      else if (last == 2) suffix = 'nd';
      else if (last == 3) suffix = 'rd';
      else suffix = 'th';
      return n + suffix;
  }

  // Source - https://stackoverflow.com/a/12646864
  function shuffle(array: any[]) {
      for (let i = array.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const temp = array[i];
          array[i] = array[j];
          array[j] = temp;
      }
  }

  function concat<T>(a: T[], b: T[]): T[] {
      return Array.prototype.concat(a, b);
  }

  function exclude<T>(array: T[], id: number): T[] {
      return concat(array.slice(0, id), array.slice(id + 1));
  }

  function join(arr: string[], sep: string): string {
      if (arr.length == 0) return "";
      if (arr.length == 1) return arr[0];
      let c = arr[0];
      for (let i = 1; i < arr.length; ++i) {
          c += sep + arr[i];
      }
      return c;
  }
//

let music_cache: Map<string, MusicData> = new Map();
async function fetch_music_data(name: string): Promise<MusicData> {
    // We have already loaded it.
    if (music_cache.has(name)) {
        return music_cache.get(name) as MusicData;
    }
    // We are already loading it.
    if (loading_list.indexOf(name) != -1) {
        while (!await music_cache.has(name)) {
            await sleep(100);
        }
        return music_cache.get(name) as MusicData;
    }
    loading_list.push(name);
    onmusicload.ping();
    const ftch = await (await fetch(`music/${name}.json`, {
        "method": "GET",
    })).json();


    const response = await fetch(`music/${ftch.file}`);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = await audioCtx.decodeAudioData(arrayBuffer);

    const music = {
        name: name,
        title: ftch.title,
        composer: ftch.composer,
        gain: ftch.gain || 1.0,
        buffer: buffer,
        samples: buffer.getChannelData(0),
        loop_start: ftch.loop_start || null,
        sample_rate: buffer.sampleRate,
        duration: buffer.duration,
        formal_name: name
    };

    music_cache.set(name, music);

    const idx = loading_list.indexOf(name);
    if (idx !== -1) {
        loading_list = Array.prototype.concat(loading_list.slice(0, idx), loading_list.slice(idx + 1));
        onmusicload.ping();
    }
    return music;
}

const onmusicchange = new OcEvent();

let last_source: AudioBufferSourceNode | null = null;
let last_source_amp: GainNode | null = null;

let last_player_time: number = -1;

let audioCtx = new AudioContext();
function play(start: number) {
    const prev_source = last_source;
    const prev_source_amp = last_source_amp;
    last_source = audioCtx.createBufferSource();
    last_source.buffer = current_music.buffer;
    // idk if there is a better way of gaining sound
    // but im too lazy to search for it.

    last_source_amp = audioCtx.createGain();
    last_source_amp.gain.value = current_music.gain;
    last_source.connect(last_source_amp);
    last_source_amp.connect(audioCtx.destination);

    prev_source?.stop(0);
    last_source.start(0, start);
}

async function switch_to_music(music: string) {
    current_music = await fetch_music_data(music);
    play_position = 0;
    update_hash();
    onmusicchange.ping();
}

let tape: string[] = [];
let tape_randomization = false;
const ontapeupd = new OcEvent();

function shuffle_tape() {
    if (current_music !== null)
        tape_rem(current_music.name);
    shuffle(tape);
    if (current_music !== null)
        tape = concat([current_music.name], tape);
    ontapeupd.ping();
}

function tape_add(music: string) {
    if (tape.indexOf(music) !== -1) return;
    tape.push(music);
    fetch_music_data(music);
}

function tape_rem(music: string) {
    const idx = tape.indexOf(music);
    if (idx === -1) return;
    tape = exclude(tape, idx);
}

async function prev_music() {
    let idx;
    idx = (tape.indexOf(current_music.name) - 1 + tape.length) % tape.length;
    await switch_to_music(tape[idx]);
}

async function next_music() {
    // If the current music is not in the playlist,
    // the method `indexOf` returns -1, hence (index+1)%tape.length is 0,
    // which is a valid index in any non-empty list.

    let idx;
    idx = (tape.indexOf(current_music.name) + 1) % tape.length;
    if (tape_randomization && idx === 0) shuffle_tape();
    await switch_to_music(tape[idx]);
}

function hash_serialize(): string {
    return encodeURI(JSON.stringify({current_music: current_music?.name,
                                     tape: tape,
                                     rand: tape_randomization}));
}

function update_hash() {
    location.hash = hash_serialize();
}

async function hash_deserialize(hash: string) {
    try {
        const json = JSON.parse(decodeURI(hash));
        current_music = await fetch_music_data(json.current_music);
        tape = json.tape;
        for (const music of tape) {
            fetch_music_data(music);
        }
        tape_randomization = json.rand;
    } catch (e) {
        // TODO: Logic dumb, but I don't want to deal with it
        // console.log(e);
        current_music = await fetch_music_data(music_list[0]);
        tape = [];
        tape_randomization = false;
    }
    play_position = 0; // I think it's okay
    ontapeupd.ping();
    onmusicchange.ping();
}

let play_position = 0;
(async () => {
    music_list = await (await fetch(`music/songs.json`, {
        "method": "GET",
    })).json();

    let is_playing = false;
    let has_stream_started = false;
    let was_playing = false;
    let slider_is_changing = false;

    const regupd = new OcEvent();
    regupd.subscribe(async () => {
        if (is_playing && play_position >= current_music.duration) {
            if (tape.length !== 0) {
                await next_music();
            } else {
                play_position = current_music.loop_start || 0;
                play(play_position);
                last_player_time = window.performance.now()-play_position*1000;
            }
        }
        if (is_playing && !has_stream_started) {
            play(play_position);
            last_player_time = window.performance.now()-play_position*1000;
            has_stream_started = true;
        }
        if (!is_playing && has_stream_started) {
            last_source?.stop(0);
            play_position = (window.performance.now()-last_player_time)/1000;
            has_stream_started = false;
        }
        if (is_playing) {
            play_position = (window.performance.now()-last_player_time)/1000;
        }
    });

    let time_info = $div("Loading...");
    const update_time_info = () => {
        time_info.innerText=`${play_position.toFixed(3)}/${current_music.duration.toFixed(3)}`;
    };

    ontapeupd.subscribe(() => {
        update_hash();
    });


    const slider = $input().set$("type", _=>"range").set$("valueAsNumber", _=>0)
                    .set$("step", _=>"any");

    onmusicchange.subscribe(() => {
        update_time_info();
        slider.set$("max", _=>current_music.duration);
        last_source?.stop(0);
        has_stream_started = false;
        update_hash();
    });

    let music_list_el = $div(
        $button("Add all").on_event$("click", _=>async () => {
            for (const music of music_list) {
                tape_add(music);
                ontapeupd.ping();
            };
        })
    ).id$("list");

    const music_btn_update = (music: string, self: OcElement) => {
        const idx = tape.indexOf(music);
        if (idx !== -1) {
            // Preload music
            self.innerText = "[Rem]";
            self.style.color = "#F0F";
        } else {
            self.innerText = "[Add]";
            self.style.color = "#000";
        }
    }

    for (const music of music_list) {
        music_list_el.appendChild($div(
            $input().set$("type", _=>"radio").on_event$("click", _=>() => {
                switch_to_music(music);
            }).do_on$(onmusicchange, self=>() => {
                const _self = (self as OcElement & HTMLInputElement);
                _self.checked = current_music.formal_name === music;
            }),
            music,
            $b($a("[Add]").on_event$("click", self=>() => {
        	    const idx = tape.indexOf(music);
                if (idx === -1)
                    // Preload music
                    tape_add(music);
                else
                    tape_rem(music);

                ontapeupd.ping(); // Implicitly calling the following method, updating the text.
            }).do_on$(ontapeupd, self=>() => {
                music_btn_update(music, self);
            })),
            $span("").do_on$(ontapeupd, self => () => {
                const idx = tape.indexOf(music);
                self.innerText = idx !== -1 ? to_ordinal(idx + 1) : "";
            }))
        )
    }

    create_document(
        $title("Turelix").do_on$(onmusicchange, self => () => { self.innerText = `Turelix: Playing ${current_music?.title}` }),
        $div(
            $div(
                $div(
                    $p("Playing: Loading...").id$("title").do_on$(onmusicchange, self => () => {
                        self.innerText = `Playing: ${current_music?.title}`;
                    }),
                    $p("").id$("composer").do_on$(onmusicchange, self => () => {
                        self.innerText = `${current_music?.composer}`;
                    })
                ).set$("style", _=>"height: 20vw"),
                slider.id$("time_slider").do_on$(regupd, self => () => {
                    if (is_playing) {
                        (self as HTMLInputElement & OcElement).valueAsNumber = play_position;
                        update_time_info();
                    }
                }).on_event$("mousedown", _ => () => {
                    last_source?.stop();
                    was_playing = is_playing;
                    is_playing = false;
                    slider_is_changing = true;
                }).on_event$("mouseup", _ => () => {
                    if (was_playing) {
                        play(play_position);
                        last_player_time = window.performance.now()-play_position*1000;
                        is_playing = true;
                    }
                    slider_is_changing = false;
                }).on_event$("mousemove", self => () => {
                    if (slider_is_changing) {
                        play_position = (self as HTMLInputElement & OcElement).valueAsNumber;
                        update_time_info();
                    }
                }).on_event$("change", self => () => {
                    play_position = (self as HTMLInputElement & OcElement).valueAsNumber;
                    update_time_info();
                }),
                time_info.id$("time_info"),
                $div($div(
                    $button("<").set$("disabled", _=>true).on_event$("click", _=>async () => {
                        await prev_music();
                    }).do_on$(ontapeupd, self=>() => {
                        (self as any).disabled = tape.length == 0;
                    }),
                    $button("Play").on_event$("click", self => () => {
                        // Putting a weak assignment or whatever was motivated by an intend.
                        if (current_music == null)
                            return;
                        is_playing = !is_playing;
                        if (is_playing) {
                            play(play_position);
                            last_player_time = window.performance.now()-play_position*1000;
                            self.innerText = "Stop";
                        } else {
                            last_source?.stop();
                            self.innerText = "Play";
                        }
                    }),
                    $button(">").set$("disabled", _=>true).on_event$("click", _=>async () => {
                         await next_music();
                     }).do_on$(ontapeupd, self=>() => {
                         (self as any).disabled = tape.length == 0;
                     })
                )).class$("centeral_box"),
                $div($button("Randomize").reload$(self => {
                    if (tape_randomization) {
                        self.innerText = "Stop randomization";
                    } else {
                        self.innerText = "Randomize";
                    }
        	    }, true).on_event$("click", self => () => {
                    tape_randomization = !tape_randomization;
                    if (tape_randomization)
        		        shuffle_tape(); // Implicit serialization
                    else
                        update_hash();
		            self.reload(self);
                })).class$("centeral_box"),
                $p("").do_on$(onmusicload, self => () => {
                    const len = loading_list.length;
                    if (len !== 0) {
                        let text = "Loading: "
                        for (let i = 0; i < len; ++i) {
                            text += "\n" + loading_list[i];
                        }
                        self.innerText = text;
                    } else self.innerText = ""
                })
            ).id$("most"),
            music_list_el
        ).id$("flex")
    );

    const load_music_based_on_hash = async () => {
        let hashLocation = document.location.hash.slice(1);
        await hash_deserialize(hashLocation);
        onmusicchange.ping(); // I think it should be called
        // if (hashLocation === undefined) {
        //     hashLocation = music_list[0];
        // }

        // current_music = await fetch_music_data(hashLocation);
        // onmusicchange.ping();
    };

    // I don't want to subscribe for it because for some odd reason the browser sends the `hashchange` event when the hash is modified by the code itself
    // window.addEventListener("hashchange", load_music_based_on_hash);

    await load_music_based_on_hash();

    setInterval(() => regupd.ping(), 9);
})();
