// License: Public Domain
// This file is not a part of Turelix

const LOREM_TITLE = "Lorem ipsum dolor sit amet.";
const LOREM_SHORT = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce faucibus sapien eros, ac egestas sem malesuada nec.";
const LOREM_DESCRIPTION = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce faucibus sapien eros, ac egestas sem malesuada nec. Mauris tristique magna eu lacus ullamcorper, id molestie dui elementum. In sed nulla nulla. Etiam efficitur nisi ut sem sodales, eget vehicula arcu lacinia. Aenean eget orci quis nunc iaculis consectetur sit amet quis lacus. Phasellus neque eros, consequat mollis nisi ut, iaculis tempor lectus. Mauris non nulla arcu.";
const LOREM_BODY = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce faucibus sapien eros, ac egestas sem malesuada nec. Mauris tristique magna eu lacus ullamcorper, id molestie dui elementum. In sed nulla nulla. Etiam efficitur nisi ut sem sodales, eget vehicula arcu lacinia. Aenean eget orci quis nunc iaculis consectetur sit amet quis lacus. Phasellus neque eros, consequat mollis nisi ut, iaculis tempor lectus. Mauris non nulla arcu.\n\nDonec quis bibendum est. Praesent id massa non arcu fringilla commodo sit amet porta ligula. Sed lobortis gravida malesuada. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Ut lacinia dolor vitae lacus scelerisque, nec placerat ipsum condimentum. Nulla faucibus tempor semper. Vestibulum at lectus viverra, aliquet dui eu, condimentum libero. Mauris eget libero a nibh sodales luctus. Aliquam erat volutpat.\n\nVivamus venenatis est non vestibulum laoreet. Maecenas facilisis nisl et pellentesque placerat. Vivamus varius orci in mattis egestas. Quisque enim dui, maximus vitae gravida vitae, fringilla at nunc. Morbi nec lobortis turpis. Quisque aliquet libero nec dolor ullamcorper, ut ultrices ante consectetur. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Interdum et malesuada fames ac ante ipsum primis in faucibus. Nulla eget interdum arcu. Integer vel condimentum nunc, eu tincidunt ligula. Curabitur imperdiet nisl in velit egestas, nec faucibus est elementum. Maecenas pharetra suscipit magna ut eleifend. Phasellus sit amet dictum ante. Aliquam iaculis mi et nibh sagittis semper. Interdum et malesuada fames ac ante ipsum primis in faucibus. Nam sed tempus lorem, eget cursus felis.";

type OcElement = HTMLElement & {
    set$: (name: string, value_func: (self: OcElement) => any) => OcElement
    on_event$: (name: keyof HTMLElementEventMap, value_func: (self: OcElement) => Function) => OcElement
    call$: (name: keyof OcElement, args: any[]) => OcElement
    reload$: (f: (self: OcElement) => void, now: Boolean) => OcElement
    reload_on$: (ev: OcEvent) => OcElement
    reload: Function
    do_on$: (event: OcEvent, value_func: (self: OcElement) => Function) => OcElement
    id$: (new_id: string) => OcElement
    class$: (className: string) => OcElement // Adds a class, does not replace ones before it
};

function element(tag: keyof HTMLElementTagNameMap, ...children: (string | HTMLElement)[]): OcElement {
    const result = document.createElement(tag) as OcElement;
    for (const child of children) {
        if (typeof (child) === 'string') {
            result.appendChild(document.createTextNode(child));
        }
        else {
            result.appendChild(child);
        }
    }
    result.set$ = (name, value_func) => {
        (result as any)[name] = value_func(result);
        return result;
    };
    result.on_event$ = (name, f_func) => {
        result.addEventListener(name, f_func(result) as any);
        return result;
    };
    result.call$ = (name, ...args) => {
        (result as any)[name](...args);
        return result;
    };
    result.reload_on$ = (ev) => {
        ev.subscribe((...args: any[]) => result.reload(result, ...args));
        return result;
    };
    result.reload$ = (f, now = false) => {
        result.reload = f;
        if (now)
            result.reload(result);
        return result;
    };
    result.reload = () => {
        // By default result thing just propagates the event through its children.
        // But its functionality can be overwritten.
        for (const child of (result.children as any as any[])) {
            if (child.reload)
                child.reload(child);
        }
    };
    result.do_on$ = (ev, f) => {
        let func = f(result);
        ev.subscribe((...args: any[]) => func(...args));
        return result;
    };
    result.id$ = (id) => {
        result.id = id;
        return result;
    };
    result.class$ = (className) => {
        result.classList.add(className);
        return result;
    };
    return result;
}

class OcEvent {
    subscribers: Function[];
    constructor() {
        this.subscribers = [];
    }
    free() {
        this.subscribers = [];
    }
    subscribe(f: Function) {
        this.subscribers.push(f);
    }
    ping(...args: any[]) {
        for (const sub of this.subscribers) {
            sub(...args);
        }
    }
}

const TAGS = ["a", "abbr", "acronym", "address", "applet", "area", "article", "aside", "audio", "base", "basefont", "bdi", "bdo", "bgsound", "big", "blockquote", "body", "b", "br", "button", "caption", "canvas", "center", "cite", "code", "colgroup", "col", "data", "datalist", "dd", "dfn", "del", "details", "dialog", "dir", "div", "dl", "dt", "embed", "fieldset", "figcaption", "figure", "font", "footer", "form", "frame", "frameset", "h1", "h2", "h3", "h4", "h5", "h6", "head", "header", "hgroup", "hr", "html", "iframe", "img", "input", "ins", "isindex", "i", "kbd", "keygen", "label", "legend", "link", "li", "main", "mark", "marquee", "menuitem", "meta", "meter", "nav", "nobr", "noembed", "noscript", "object", "optgroup", "option", "output", "p", "param", "em", "pre", "progress", "q", "rp", "rt", "ruby", "s", "script", "section", "small", "source", "spacer", "span", "strike", "strong", "style", "sub", "sup", "summary", "svg", "table", "tbody", "td", "textarea", "template", "tfoot", "th", "thead", "time", "title", "tr", "track", "tt", "u", "var", "video", "wbr", "xmp"];
for (let tagName of TAGS) {
    (window as any)["$" + tagName] = (...children: any[]) => element(tagName as any, ...children);
}

type OcContext = {
    route: OcElement
    redirectedFrom: string
};

function router(routes: Record<string, (ctx: OcContext) => OcElement>): OcElement {
    const result = $div();
    function syncHash() {
        console.assert("/404" in routes); // Every good router should have /404 handler
        let hashLocation = document.location.hash.split('#')[1];
        const context = {
            route: result,
            redirectedFrom: hashLocation
        };
        if (!hashLocation) {
            hashLocation = '/';
        }
        if (!(routes[hashLocation])) {
            hashLocation = "/404";
        }
        result.replaceChildren(routes[hashLocation](context));
        return result;
    }

    syncHash();
    window.addEventListener("hashchange", syncHash);
    result.reload = syncHash;
    return result;
}

function create_document(head: OcElement, body: OcElement): void {
    document.head.appendChild(head);
    document.body.appendChild(body);
}

declare function $a(...children: (string | HTMLElement)[]): OcElement;
declare function $abbr(...children: (string | HTMLElement)[]): OcElement;
declare function $acronym(...children: (string | HTMLElement)[]): OcElement;
declare function $address(...children: (string | HTMLElement)[]): OcElement;
declare function $applet(...children: (string | HTMLElement)[]): OcElement;
declare function $area(...children: (string | HTMLElement)[]): OcElement;
declare function $article(...children: (string | HTMLElement)[]): OcElement;
declare function $aside(...children: (string | HTMLElement)[]): OcElement;
declare function $audio(...children: (string | HTMLElement)[]): OcElement;
declare function $base(...children: (string | HTMLElement)[]): OcElement;
declare function $basefont(...children: (string | HTMLElement)[]): OcElement;
declare function $bdi(...children: (string | HTMLElement)[]): OcElement;
declare function $bdo(...children: (string | HTMLElement)[]): OcElement;
declare function $bgsound(...children: (string | HTMLElement)[]): OcElement;
declare function $big(...children: (string | HTMLElement)[]): OcElement;
declare function $blockquote(...children: (string | HTMLElement)[]): OcElement;
declare function $body(...children: (string | HTMLElement)[]): OcElement;
declare function $b(...children: (string | HTMLElement)[]): OcElement;
declare function $br(...children: (string | HTMLElement)[]): OcElement;
declare function $button(...children: (string | HTMLElement)[]): OcElement;
declare function $caption(...children: (string | HTMLElement)[]): OcElement;
declare function $canvas(...children: (string | HTMLElement)[]): OcElement;
declare function $center(...children: (string | HTMLElement)[]): OcElement;
declare function $cite(...children: (string | HTMLElement)[]): OcElement;
declare function $code(...children: (string | HTMLElement)[]): OcElement;
declare function $colgroup(...children: (string | HTMLElement)[]): OcElement;
declare function $col(...children: (string | HTMLElement)[]): OcElement;
declare function $data(...children: (string | HTMLElement)[]): OcElement;
declare function $datalist(...children: (string | HTMLElement)[]): OcElement;
declare function $dd(...children: (string | HTMLElement)[]): OcElement;
declare function $dfn(...children: (string | HTMLElement)[]): OcElement;
declare function $del(...children: (string | HTMLElement)[]): OcElement;
declare function $details(...children: (string | HTMLElement)[]): OcElement;
declare function $dialog(...children: (string | HTMLElement)[]): OcElement;
declare function $dir(...children: (string | HTMLElement)[]): OcElement;
declare function $div(...children: (string | HTMLElement)[]): OcElement;
declare function $dl(...children: (string | HTMLElement)[]): OcElement;
declare function $dt(...children: (string | HTMLElement)[]): OcElement;
declare function $embed(...children: (string | HTMLElement)[]): OcElement;
declare function $fieldset(...children: (string | HTMLElement)[]): OcElement;
declare function $figcaption(...children: (string | HTMLElement)[]): OcElement;
declare function $figure(...children: (string | HTMLElement)[]): OcElement;
declare function $font(...children: (string | HTMLElement)[]): OcElement;
declare function $footer(...children: (string | HTMLElement)[]): OcElement;
declare function $form(...children: (string | HTMLElement)[]): OcElement;
declare function $frame(...children: (string | HTMLElement)[]): OcElement;
declare function $frameset(...children: (string | HTMLElement)[]): OcElement;
declare function $h1(...children: (string | HTMLElement)[]): OcElement;
declare function $h2(...children: (string | HTMLElement)[]): OcElement;
declare function $h3(...children: (string | HTMLElement)[]): OcElement;
declare function $h4(...children: (string | HTMLElement)[]): OcElement;
declare function $h5(...children: (string | HTMLElement)[]): OcElement;
declare function $h6(...children: (string | HTMLElement)[]): OcElement;
declare function $head(...children: (string | HTMLElement)[]): OcElement;
declare function $header(...children: (string | HTMLElement)[]): OcElement;
declare function $hgroup(...children: (string | HTMLElement)[]): OcElement;
declare function $hr(...children: (string | HTMLElement)[]): OcElement;
declare function $html(...children: (string | HTMLElement)[]): OcElement;
declare function $iframe(...children: (string | HTMLElement)[]): OcElement;
declare function $img(...children: (string | HTMLElement)[]): OcElement;
declare function $input(...children: (string | HTMLElement)[]): OcElement;
declare function $ins(...children: (string | HTMLElement)[]): OcElement;
declare function $isindex(...children: (string | HTMLElement)[]): OcElement;
declare function $i(...children: (string | HTMLElement)[]): OcElement;
declare function $kbd(...children: (string | HTMLElement)[]): OcElement;
declare function $keygen(...children: (string | HTMLElement)[]): OcElement;
declare function $label(...children: (string | HTMLElement)[]): OcElement;
declare function $legend(...children: (string | HTMLElement)[]): OcElement;
declare function $link(...children: (string | HTMLElement)[]): OcElement;
declare function $li(...children: (string | HTMLElement)[]): OcElement;
declare function $main(...children: (string | HTMLElement)[]): OcElement;
declare function $mark(...children: (string | HTMLElement)[]): OcElement;
declare function $marquee(...children: (string | HTMLElement)[]): OcElement;
declare function $menuitem(...children: (string | HTMLElement)[]): OcElement;
declare function $meta(...children: (string | HTMLElement)[]): OcElement;
declare function $meter(...children: (string | HTMLElement)[]): OcElement;
declare function $nav(...children: (string | HTMLElement)[]): OcElement;
declare function $nobr(...children: (string | HTMLElement)[]): OcElement;
declare function $noembed(...children: (string | HTMLElement)[]): OcElement;
declare function $noscript(...children: (string | HTMLElement)[]): OcElement;
declare function $object(...children: (string | HTMLElement)[]): OcElement;
declare function $optgroup(...children: (string | HTMLElement)[]): OcElement;
declare function $option(...children: (string | HTMLElement)[]): OcElement;
declare function $output(...children: (string | HTMLElement)[]): OcElement;
declare function $p(...children: (string | HTMLElement)[]): OcElement;
declare function $param(...children: (string | HTMLElement)[]): OcElement;
declare function $em(...children: (string | HTMLElement)[]): OcElement;
declare function $pre(...children: (string | HTMLElement)[]): OcElement;
declare function $progress(...children: (string | HTMLElement)[]): OcElement;
declare function $q(...children: (string | HTMLElement)[]): OcElement;
declare function $rp(...children: (string | HTMLElement)[]): OcElement;
declare function $rt(...children: (string | HTMLElement)[]): OcElement;
declare function $ruby(...children: (string | HTMLElement)[]): OcElement;
declare function $s(...children: (string | HTMLElement)[]): OcElement;
declare function $script(...children: (string | HTMLElement)[]): OcElement;
declare function $section(...children: (string | HTMLElement)[]): OcElement;
declare function $small(...children: (string | HTMLElement)[]): OcElement;
declare function $source(...children: (string | HTMLElement)[]): OcElement;
declare function $spacer(...children: (string | HTMLElement)[]): OcElement;
declare function $span(...children: (string | HTMLElement)[]): OcElement;
declare function $strike(...children: (string | HTMLElement)[]): OcElement;
declare function $strong(...children: (string | HTMLElement)[]): OcElement;
declare function $style(...children: (string | HTMLElement)[]): OcElement;
declare function $sub(...children: (string | HTMLElement)[]): OcElement;
declare function $sup(...children: (string | HTMLElement)[]): OcElement;
declare function $summary(...children: (string | HTMLElement)[]): OcElement;
declare function $svg(...children: (string | HTMLElement)[]): OcElement;
declare function $table(...children: (string | HTMLElement)[]): OcElement;
declare function $tbody(...children: (string | HTMLElement)[]): OcElement;
declare function $td(...children: (string | HTMLElement)[]): OcElement;
declare function $textarea(...children: (string | HTMLElement)[]): OcElement;
declare function $template(...children: (string | HTMLElement)[]): OcElement;
declare function $tfoot(...children: (string | HTMLElement)[]): OcElement;
declare function $th(...children: (string | HTMLElement)[]): OcElement;
declare function $thead(...children: (string | HTMLElement)[]): OcElement;
declare function $time(...children: (string | HTMLElement)[]): OcElement;
declare function $title(...children: (string | HTMLElement)[]): OcElement;
declare function $tr(...children: (string | HTMLElement)[]): OcElement;
declare function $track(...children: (string | HTMLElement)[]): OcElement;
declare function $tt(...children: (string | HTMLElement)[]): OcElement;
declare function $u(...children: (string | HTMLElement)[]): OcElement;
declare function $var(...children: (string | HTMLElement)[]): OcElement;
declare function $video(...children: (string | HTMLElement)[]): OcElement;
declare function $wbr(...children: (string | HTMLElement)[]): OcElement;
declare function $xmp(...children: (string | HTMLElement)[]): OcElement;
