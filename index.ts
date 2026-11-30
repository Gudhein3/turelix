let music_list: Array<string> = [];

type MusicData = {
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

let music_cache: Map<string, MusicData> = new Map();

let audioCtx = new AudioContext();

console.log("If it says something like \"AudioContext was prevented of playing\",\nAnd, I know it will,\nJust, ignore it.\nThat message doesn't mean anything, and the sound is going to play anyways, so why do care?.");

let current_song: MusicData = null as any as MusicData;

async function fetch_music_data(name: string): Promise<MusicData> {
    if (music_cache.has(name)) {
        return music_cache.get(name) as MusicData;
    }
    const ftch = await (await fetch(`music/${name}.json`, {
        "method": "GET",
    })).json();


    const response = await fetch(`music/${ftch.file}`);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = await audioCtx.decodeAudioData(arrayBuffer);

    const music = {
        title: ftch.title,
        composer: ftch.composer,
        gain: ftch.gain,
        buffer: buffer,
        samples: buffer.getChannelData(0),
        loop_start: ftch.loop_start || null,
        sample_rate: buffer.sampleRate,
        duration: buffer.duration,
        formal_name: name
    };

    music_cache.set(name, music);

    return music;
}

const onmusicchange = new OcEvent();

let last_source: AudioBufferSourceNode | null = null;
let last_source_amp: GainNode | null = null;

let last_player_time: number = -1;

function play(start: number) {
    const prev_source = last_source;
    const prev_source_amp = last_source_amp;
    last_source = audioCtx.createBufferSource();
    last_source.buffer = current_song.buffer;
    // idk if there is a better way of gaining sound
    // but im too lazy to search for it.

    last_source_amp = audioCtx.createGain();
    last_source_amp.gain.value = current_song.gain;
    last_source.connect(last_source_amp);
    last_source_amp.connect(audioCtx.destination);

    prev_source?.stop(0);
    last_source.start(0, start);
}

let play_position = 0;
(async () => {
    music_list = await (await fetch(`music/songs.json`, {
        "method": "GET",
    })).json();

    const regupd = new OcEvent();

    let is_playing = false;
    let is_really_playing = false;
    let was_playing = false;
    let slider_is_changing = false;

    let time_info = $div("Loading...");
    const update_time_info = () => {
        time_info.innerText=`${play_position.toFixed(3)}/${current_song.duration.toFixed(3)}`;
    };

    regupd.subscribe(() => {
        if (is_playing && play_position >= current_song.duration) {
            play_position = current_song.loop_start || 0;
            play(play_position);
            last_player_time = window.performance.now()-play_position*1000;
        }
        if (is_playing && !is_really_playing) {
            play(play_position);
            last_player_time = window.performance.now()-play_position*1000;
            is_really_playing = true;
        }
        if (!is_playing && is_really_playing) {
            last_source?.stop(0);
            play_position = (window.performance.now()-last_player_time)/1000;
            is_really_playing = false;
        }
        if (is_playing) {
            play_position = (window.performance.now()-last_player_time)/1000;
        }
    });

    const slider = $input().set$("type", _=>"range").set$("valueAsNumber", _=>0)
                    .set$("step", _=>"any");

    onmusicchange.subscribe(() => {
        update_time_info();
        slider.set$("max", _=>current_song.duration);
        last_source?.stop(0);
        is_really_playing = false;
    });

    let music_list_el = $div().id$("list");
    for (const music of music_list) {
        music_list_el.appendChild($div(
            $input().set$("type", _=>"radio").on_event$("click", _=>async () => {
                current_song = await fetch_music_data(music);
                play_position = 0;
                onmusicchange.ping();
                location.hash = music;
            }).do_on$(onmusicchange, self=>() => {
                (self as OcElement & HTMLInputElement).checked = current_song.formal_name === music;
            }),
            music
        ));
    }

    create_document(
        $title("Mixtape").do_on$(onmusicchange, self => () => { self.innerText = `Mixtape: Playing ${current_song?.title}` }),
        $div(
            $div(
                $p("Playing: Loading...").id$("title").do_on$(onmusicchange, self => () => {
                    self.innerText = `Playing: ${current_song?.title}`;
                }),
                $p("").id$("composer").do_on$(onmusicchange, self => () => {
                    self.innerText = `${current_song?.composer}`;
                }),
                $p("").set$("style", _=>"height: 100px"),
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
                // slider.id$("time_slider").do_on$(regupd, self => () => {
                //     if (is_playing) {
                //         (self as HTMLInputElement & OcElement).valueAsNumber = play_position;
                //         update_time_info();
                //     }
                // }).on_event$("mousedown", _ => () => {
                //     stop();
                //     was_playing = is_playing;
                //     is_playing = false;
                //     slider_is_changing = true;
                // }).on_event$("mouseup", _ => () => {
                //     if (was_playing) {
                //         play(play_position);
                //         is_playing = true;
                //     }
                //     slider_is_changing = false;
                // }).on_event$("mousemove", self => () => {
                //     if (slider_is_changing) {
                //         play_position = (self as HTMLInputElement & OcElement).valueAsNumber;
                //         update_time_info();
                //     }
                // }).on_event$("change", self => () => {
                //     play_position = (self as HTMLInputElement & OcElement).valueAsNumber;
                //     update_time_info();
                // }),
                time_info.id$("time_info"),
                $div($button("Play").id$("play_btn").on_event$("click", self => () => {
                    is_playing = !is_playing;
                    if (is_playing) {
                        play(play_position);
                        last_player_time = window.performance.now()-play_position*1000;
                        self.innerText = "Stop";
                    }
                    else {
                        last_source?.stop();
                        self.innerText = "Play";
                    }
                })).id$("play_btn_box")
            ).id$("most"),
            music_list_el
        ).id$("flex")
    );

    const load_music_based_on_hash = async () => {
        let hashLocation = document.location.hash.split('#')[1];
        if (hashLocation === undefined) {
            hashLocation = music_list[0];
        }

        current_song = await fetch_music_data(hashLocation);
        onmusicchange.ping();
    };

    window.addEventListener("hashchange", load_music_based_on_hash);

    await load_music_based_on_hash();

    setInterval(() => regupd.ping(), 5);
})();
