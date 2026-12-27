<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="cat-shell" x2=".4" y2="1"><stop stop-color="#fffef3"/><stop offset=".65" stop-color="#fff3e8"/><stop offset="1" stop-color="#ecb5c6"/></linearGradient>
      <linearGradient id="cat-peach" x2=".3" y2="1"><stop stop-color="#ffcd74"/><stop offset="1" stop-color="#f27654"/></linearGradient>
      <linearGradient id="cat-ruby" x2=".2" y2="1"><stop stop-color="#ffb8cd"/><stop offset=".48" stop-color="#fa6aaa"/><stop offset="1" stop-color="#b93479"/></linearGradient>
      <linearGradient id="cat-wave" x2=".65" y2="1"><stop stop-color="#dbc5ff"/><stop offset=".5" stop-color="#9282eb"/><stop offset="1" stop-color="#60439a"/></linearGradient>
      <linearGradient id="cat-glass" x2=".7" y2="1"><stop stop-color="#9264cc"/><stop offset=".52" stop-color="#412465"/><stop offset=".88" stop-color="#55cbfb"/><stop offset="1" stop-color="#edfdfa"/></linearGradient>
      <g id="cat-paw"><path d="M-19 14Q-24 5-12 0Q0-18 12 0Q24 5 19 14Q14 21 0 15Q-16 23-19 14" fill="currentColor"/><ellipse cx="-23" cy="-8" rx="5" ry="8" fill="currentColor"/><ellipse cx="23" cy="-8" rx="5" ry="8" fill="currentColor"/><ellipse cx="-9" cy="-19" rx="6" ry="8" fill="currentColor"/><ellipse cx="9" cy="-19" rx="6" ry="8" fill="currentColor"/></g>
      <g id="cat-flower">
        <path v-for="i in 5" :key="i" :transform="'rotate('+i*72+')'" fill="#ff90b2" stroke="#fffbf8" stroke-width="2.2" d="M0 4Q-26-10-9-27L1-21L8-27Q26-10 0 4Z"/>
        <circle r="9" fill="#ffcc53" stroke="#fff9db" stroke-width="3"/>
      </g>
      <g id="cat-eye">
        <path d="M-40-43Q-26-30-19-34Q16-48 31-17L31 16Q-7 46-30 11L-32-21L-45-28L-33-27Z" fill="#482452"/>
        <ellipse rx="33" ry="32" fill="#fff6ec"/>
        <g class="look">
          <ellipse cy="-4" rx="28" ry="32" fill="url(#cat-glass)"/><ellipse cy="-8" rx="15" ry="20" fill="#24194f"/>
          <circle cx="-13" cy="-20" r="10" fill="white"/><path d="M13-3l4 8 8 3-8 3-4 9-4-9-8-3 8-3Z" fill="#fff9d8"/><circle cx="-11" cy="13" r="3.5" fill="white"/>
        </g>
      </g>
    </defs>
    <g class="drift" stroke="#633568" stroke-width="5">
      <g class="lift" style="transform-origin:20% 93%;--duration:2.6s">
        <path d="M389 496C541 564 597 488 546 428C469 341 579 292 580 366" stroke="#fff" stroke-width="68"/>
        <path d="M389 496C541 564 597 488 546 428C469 341 579 292 580 366" stroke-width="55"/>
        <path d="M389 496C541 564 597 488 546 428C469 341 579 292 580 366" stroke="url(#cat-peach)" stroke-width="46"/>
        <path d="M550 476L557 465M548 432L535 417M549 342Q578 327 580 366" stroke="#fff8e9" stroke-width="46" stroke-linecap="butt"/>
      </g>
      <path d="M207 344Q138 391 160 484L209 505L195 538Q316 604 462 527L448 474Q517 502 520 430Q499 359 406 330Z" fill="url(#cat-wave)" stroke="#fff6f6" stroke-width="13"/>
      <path d="M207 344Q138 391 160 484L209 505L195 538Q316 604 462 527L448 474Q517 502 520 430Q499 359 406 330Z" fill="url(#cat-wave)"/>
      <path d="M230 352L274 437L254 554L371 561L342 412L394 366" fill="#fff3c5"/>
      <path d="M207 337L189 405L257 397L274 438L308 399L346 445L367 410L429 420L405 331Z" fill="url(#cat-ruby)"/>
      <path d="M194 382L263 370L278 412M345 420L365 391L408 405M196 515L234 530M401 450L418 502" stroke="#ffebfc" stroke-width="6"/>
      <g class="sway" stroke-width="3"><path d="M310 399v39"/><path d="M310 435C277 407 270 449 310 469C350 443 339 410 310 435" fill="#ffcf59"/></g>
      <g class="lift" style="--duration:2.7s">
        <path d="M142 250C110 43 445-27 481 202" stroke="#fff" stroke-width="37"/>
        <path d="M142 250C110 43 445-27 481 202" stroke-width="25"/>
        <path d="M142 250C110 43 445-27 481 202" stroke="url(#cat-ruby)" stroke-width="16"/>
        <rect x="106" y="190" width="65" height="112" rx="30" fill="#f46094"/>
        <g transform="rotate(5 311 249)">
          <path id="cat-face" d="M148 199Q125 32 172 52Q228 68 269 118Q316 104 364 116Q437 24 459 54Q483 92 459 207C496 293 433 375 311 379Q134 378 135 249Z" fill="url(#cat-shell)" stroke="#fff8fd" stroke-width="14"/>
          <use href="#cat-face" stroke="#633568" stroke-width="5"/>
          <path d="M151 200Q134 41 177 55Q224 73 266 120L286 117Q287 193 238 191L228 187Q181 222 151 200" fill="url(#cat-peach)" stroke="none"/>
          <path d="M367 118Q445 22 459 63Q476 121 455 206Q401 194 386 157L392 166L354 122Z" fill="#675783" stroke="none"/>
          <path d="M179 160Q160 41 232 133L214 132L215 144ZM400 128Q461 46 439 163L431 149L405 150Z" fill="#ffa0b8" stroke="#8d5063" stroke-width="3"/>
          <path d="M277 124L300 105L299 117L332 105L319 128" fill="#fffce7" stroke="none"/>
          <path d="M163 251l-49-18m49 35-54-1m331-15 46-18m-47 40 52-6" stroke-width="3.5"/>
          <g stroke="none"><ellipse cx="203" cy="287" rx="31" ry="15" fill="#ffb6ba"/><ellipse cx="385" cy="285" rx="34" ry="16" fill="#ffb6ba"/></g>
          <path d="M192 282l-6 10m18-11-7 12m175-12-7 10m20-10-7 11m19-12-6 11" stroke="#ee8186" stroke-width="3"/>
          <g class="blink" stroke="none"><use href="#cat-eye" x="222" y="238"/><use href="#cat-eye" transform="translate(362 238) scale(-1 1)" style="--eye-side:-1"/></g>
          <path d="M209 179q12-11 25-6m108 1q15-7 29 4" stroke-width="6"/>
          <path d="M273 286Q293 343 315 286" fill="#ff81a3"/>
          <path d="M269 283Q281 292 293 279Q306 295 320 280" fill="#fff7dc"/>
          <path d="M284 265Q293 260 302 265L293 274Z" fill="#db677e" stroke-width="3"/>
          <g transform="rotate(12 461 232)">
            <rect x="422" y="166" width="72" height="130" rx="32" fill="url(#cat-wave)"/>
            <rect x="442" y="178" width="66" height="106" rx="30" fill="url(#cat-ruby)"/>
            <path d="M455 206q1-15 18-16" stroke="#fff7ce" stroke-width="5"/>
            <use href="#cat-paw" transform="translate(475 234) scale(.85)" stroke="none" color="#ffefef"/>
          </g>
          <use href="#cat-flower" transform="translate(410 151) rotate(18) scale(1.2)"/>
        </g>
      </g>
      <g class="lift" data-cue="wave" style="transform-origin:80% 90%;--duration:1.9s">
        <rect x="346" y="401" width="144" height="104" rx="52" fill="url(#cat-wave)" transform="rotate(-16 418 450)"/>
        <path d="M401 448Q358 431 376 396Q354 366 384 357Q384 333 410 337Q431 316 446 341Q475 338 470 366Q500 406 453 441Q435 456 401 448" fill="url(#cat-shell)"/>
        <use href="#cat-paw" transform="translate(427 390) rotate(-16) scale(1.32)" color="#ff8ca5" stroke="none"/>
      </g>
      <g transform="rotate(-16 169 435)">
        <rect x="102" y="327" width="145" height="215" rx="23" fill="#8a3878" stroke="white" stroke-width="12"/>
        <rect x="96" y="323" width="140" height="212" rx="22" fill="url(#cat-ruby)"/>
        <rect x="109" y="337" width="56" height="56" rx="13" fill="#fff0fb" stroke-width="3"/><circle cx="124" cy="351" r="8" fill="#281948"/><circle cx="148" cy="378" r="8" fill="#281948"/>
        <use href="#cat-flower" x="178" y="438"/>
        <path d="M192 348l7 12 15 2-11 12 3 15-14-8-13 7 1-15-10-10 14-3Z" fill="#ffdb5d" stroke="white" stroke-width="3"/>
        <path d="M115 421Q135 410 142 430Q171 441 151 461Q168 478 146 489Q101 518 80 483Q59 450 89 430Z" fill="url(#cat-shell)"/>
        <path d="M112 448l29-18m-19 41 29-10" stroke-width="3"/>
      </g>
      <g class="sway" stroke="white" stroke-width="5"><path d="M74 208C25 129 88 137 88 161C129 124 139 189 74 208" fill="#fa628b"/></g>
      <use class="glow" href="#cat-flower" x="536" y="211"/>
    </g>
  </svg>
</template>
