declare const LOREM_TITLE = "Lorem ipsum dolor sit amet.";
declare const LOREM_SHORT = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce faucibus sapien eros, ac egestas sem malesuada nec.";
declare const LOREM_DESCRIPTION = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce faucibus sapien eros, ac egestas sem malesuada nec. Mauris tristique magna eu lacus ullamcorper, id molestie dui elementum. In sed nulla nulla. Etiam efficitur nisi ut sem sodales, eget vehicula arcu lacinia. Aenean eget orci quis nunc iaculis consectetur sit amet quis lacus. Phasellus neque eros, consequat mollis nisi ut, iaculis tempor lectus. Mauris non nulla arcu.";
declare const LOREM_BODY = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce faucibus sapien eros, ac egestas sem malesuada nec. Mauris tristique magna eu lacus ullamcorper, id molestie dui elementum. In sed nulla nulla. Etiam efficitur nisi ut sem sodales, eget vehicula arcu lacinia. Aenean eget orci quis nunc iaculis consectetur sit amet quis lacus. Phasellus neque eros, consequat mollis nisi ut, iaculis tempor lectus. Mauris non nulla arcu.\n\nDonec quis bibendum est. Praesent id massa non arcu fringilla commodo sit amet porta ligula. Sed lobortis gravida malesuada. Orci varius natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Ut lacinia dolor vitae lacus scelerisque, nec placerat ipsum condimentum. Nulla faucibus tempor semper. Vestibulum at lectus viverra, aliquet dui eu, condimentum libero. Mauris eget libero a nibh sodales luctus. Aliquam erat volutpat.\n\nVivamus venenatis est non vestibulum laoreet. Maecenas facilisis nisl et pellentesque placerat. Vivamus varius orci in mattis egestas. Quisque enim dui, maximus vitae gravida vitae, fringilla at nunc. Morbi nec lobortis turpis. Quisque aliquet libero nec dolor ullamcorper, ut ultrices ante consectetur. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Interdum et malesuada fames ac ante ipsum primis in faucibus. Nulla eget interdum arcu. Integer vel condimentum nunc, eu tincidunt ligula. Curabitur imperdiet nisl in velit egestas, nec faucibus est elementum. Maecenas pharetra suscipit magna ut eleifend. Phasellus sit amet dictum ante. Aliquam iaculis mi et nibh sagittis semper. Interdum et malesuada fames ac ante ipsum primis in faucibus. Nam sed tempus lorem, eget cursus felis.";

declare type OcElement = HTMLElement & {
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

declare function element(tag: keyof HTMLElementTagNameMap, ...children: (string | HTMLElement)[]): OcElement;

declare class OcEvent {
    subscribers: Function[];
    constructor();
    free(): void;
    subscribe(f: Function): void;
    ping(...args: any[]): void;
}

declare type OcContext = {
    route: OcElement
    redirectedFrom: string
};

declare function router(routes: Record<string, (ctx: OcContext) => OcElement>): OcElement;

declare function create_document(head: OcElement, body: OcElement): void;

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
