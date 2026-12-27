<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="fox-coat" x1=".2" x2=".85" y2="1">
        <stop stop-color="#fffad6"/><stop offset=".24" stop-color="#fffdf4"/><stop offset=".68" stop-color="#d1e9e2"/><stop offset=".97" stop-color="#60989d"/>
      </linearGradient>
      <linearGradient id="fox-ear" x2=".7" y2="1"><stop stop-color="#204757"/><stop offset=".4" stop-color="#ab5460"/><stop offset="1" stop-color="#ffbe87"/></linearGradient>
      <linearGradient id="fox-cloak" x2=".88" y2=".62"><stop stop-color="#4db799"/><stop offset=".35" stop-color="#166a6b"/><stop offset="1" stop-color="#093742"/></linearGradient>
      <linearGradient id="fox-gilt" x2=".33" y2="1"><stop stop-color="#fff3ac"/><stop offset=".52" stop-color="#ffa733"/><stop offset="1" stop-color="#c36626"/></linearGradient>
      <linearGradient id="fox-silk" x2="0" y2="1"><stop stop-color="#f8481d"/><stop offset=".7" stop-color="#ae1714"/><stop offset="1" stop-color="#680e1b"/></linearGradient>
      <radialGradient id="fox-light"><stop stop-color="#fff795"/><stop offset=".25" stop-color="#ffb622" stop-opacity=".59"/><stop offset="1" stop-color="#f7710b" stop-opacity="0"/></radialGradient>
      <radialGradient id="fox-pearl" cx=".3" cy=".33"><stop stop-color="#fff"/><stop offset=".77" stop-color="#fdf2b7"/><stop offset="1" stop-color="#f7ac38"/></radialGradient>
      <pattern id="fox-weave" patternUnits="userSpaceOnUse" width="22" height="22">
        <path d="M0 11L11 0L22 11L11 22ZM6 11L11 6L16 11L11 16Z" stroke="#ffe0a0" opacity=".22"/>
      </pattern>
      <radialGradient id="fox-sun" cx="0" cy="1"><stop stop-color="#fd9637" stop-opacity=".78"/><stop offset="1" stop-color="#faae20" stop-opacity="0"/></radialGradient>
      <g id="fox-iris">
        <path d="M-35-27Q-17-19-5-20Q27-26 31 11C13 33-22 33-29-7Z" fill="#152c39"/>
        <g class="look">
          <ellipse cy="3" rx="19" ry="21" fill="url(#fox-gilt)"/><ellipse cx="-3" cy="-4" rx="13" ry="19" fill="#3c2022"/>
          <circle cx="-9" cy="-10" r="7" fill="white"/><circle cx="8" cy="13" r="3.7" fill="#fff4ae"/>
        </g>
      </g>
      <g id="fox-blossom" fill="#fff0a2"><path v-for="i in 5" :key="i" :transform="'rotate('+i*72+')'" d="M0-2Q-8-5-4-12L0-10L4-12Q9-5 0-2"/><circle r="2.2"/></g>
    </defs>
    <g class="drift">
      <g class="lift" style="transform-origin:42% 94%;--duration:4.8s">
        <path d="M358 520C538 491 407 331 544 240L536 266Q596 227 579 150Q647 229 596 334L617 308C652 478 529 573 358 556" fill="url(#fox-coat)" stroke="#ffefbe" stroke-width="3"/>
        <path d="M496 518Q619 450 584 315Q623 384 600 427Q623 397 621 352Q630 556 400 550" fill="#407f8c" opacity=".58"/>
        <path d="M493 385Q500 322 532 292L525 333Q584 275 589 216Q603 311 515 397L525 368Z" fill="#fffef2"/>
        <path d="M522 405q43-24 51-83m-37 119q62-38 50-121" stroke="#edaf53" stroke-width="4"/>
      </g>
      <g class="flutter" style="transform-origin:5% 65%">
        <path d="M346 342Q426 295 467 307Q540 338 606 251L585 310L624 313Q578 357 496 343T393 369Z" fill="url(#fox-silk)" stroke="#ffac3b" stroke-width="2"/>
        <path d="M434 330Q566 360 599 277" stroke="#ffb05e" stroke-width="2"/>
        <path d="M524 346Q572 370 604 364L588 374L610 378Q561 389 466 341" fill="url(#fox-silk)" stroke="#e44e26" stroke-width="3"/>
        <path d="M494 349Q545 371 572 373" stroke="#ffbd55"/>
        <use href="#fox-blossom" x="558" y="315"/>
      </g>
      <path d="M233 324Q203 380 235 427C222 471 166 507 159 571Q320 618 548 531Q431 485 447 397Q442 314 375 300Z" fill="url(#fox-cloak)" stroke="#b0cb9b" stroke-width="3"/>
      <path d="M233 324Q203 380 235 427C222 471 166 507 159 571Q320 618 548 531Q431 485 447 397Q442 314 375 300Z" fill="url(#fox-weave)"/>
      <path d="M298 364Q243 449 282 543L307 499L381 564L425 550Q310 480 352 361" fill="#071e31" opacity=".7"/>
      <path d="M233 375Q215 462 253 550L273 537L315 562L317 518L343 536Q289 438 329 379Z" fill="url(#fox-coat)"/>
      <path d="M360 377Q409 405 398 462L417 447Q434 511 497 533M445 490q-23-34-7-90M223 495Q192 547 191 575" stroke="#368e7f" stroke-width="4"/>
      <path d="M166 562Q207 574 226 570Q207 508 237 406M366 366Q326 490 441 554L510 530Q482 526 452 491M360 381Q337 481 459 550" stroke="#ebb958" stroke-width="3"/>
      <use v-for="i in 4" :key="i" href="#fox-blossom" :x="387+i*12" :y="430+i*24" />
      <g class="lift" style="--duration:3.8s">
        <path d="M211 305Q171 342 229 390L224 376Q261 406 346 368Q418 359 438 308Z" fill="url(#fox-silk)" stroke="#f67925" stroke-width="3"/>
        <path d="M212 352Q291 391 408 331M233 384Q306 389 388 348" stroke="#ffb552" stroke-width="3"/>
        <g transform="rotate(-6 303 245)">
          <path d="M199 224C153 185 150 80 157 54Q251 88 261 167L368 167C379 128 442 81 496 78Q490 163 436 226" fill="url(#fox-coat)" stroke="#fff5c6" stroke-width="4"/>
          <path d="M206 207Q165 146 172 80Q240 126 237 187M386 182Q420 115 477 99Q467 185 423 205" fill="url(#fox-ear)"/>
          <path d="M203 185L195 136L215 159L213 143L236 187M399 183L450 137L440 160L459 152L428 198" fill="#ffedd5"/>
          <path d="M183 217Q204 161 284 148L271 144L305 144L297 131Q326 130 340 141L334 127Q363 138 374 151Q435 172 446 225L469 244L448 248Q460 273 488 272Q480 285 460 294L479 296Q447 329 398 332L414 337C368 352 321 359 276 354Q207 350 176 300L150 294L170 285Q141 276 133 256L156 255Q171 249 177 232L161 236Z" fill="url(#fox-coat)" stroke="#fff4cf" stroke-width="3"/>
          <path d="M189 241Q204 180 277 173L262 164Q295 160 317 165Q272 175 263 225L270 217L261 272Q231 235 189 241" fill="#ffefd9"/>
          <path d="M155 259Q186 267 211 255Q249 252 276 290Q303 244 379 254L437 245L414 266L462 267Q427 307 392 306L403 313Q319 368 249 339Q190 319 180 290L191 296Z" fill="#fffbed"/>
          <path d="M260 191L279 158L292 189L272 216ZM249 197L258 228L229 202ZM303 191L288 223L329 191Z" fill="#cf3620"/>
          <path d="M276 175L281 189L273 202L270 189Z" fill="#ffe096"/>
          <path d="M187 266l35 11-36 1m17 8 28-3-22 12m156-17 48-16-14 15m-40 6 37 1-18 10" fill="#dc4b27"/>
          <g class="blink">
            <use href="#fox-iris" transform="translate(222 244) scale(.76 .9)"/>
            <use href="#fox-iris" style="--eye-side:-1" transform="translate(336 246) scale(-1 1)"/>
          </g>
          <path d="M253 277Q268 271 280 278Q278 287 265 291Q253 286 253 277" fill="#192537"/>
          <path d="M266 289Q265 305 250 301M266 290Q276 308 294 295" stroke="#6e4535" stroke-width="3"/>
          <path d="M185 272l-51-6m57 15-39 6m240-12 71-7m-62 15 54 8" stroke="#c78848" stroke-width="2"/>
          <path d="M223 185Q262 152 325 158L305 153L348 154M335 170L386 182L362 163M394 194L418 211L406 191" fill="#fffef6" opacity=".84"/>
          <path d="M175 252l22 6-10 3 35 8m159-7 32-6-14 6 38-6m-30 39-14 8 22-4-52 23 28-5-18 11" stroke="#ddaa6c" opacity=".58"/>
          <path d="M216 313Q252 333 284 328L278 332L315 326L302 334L354 323Q279 362 216 313Z" fill="#d18c5b" opacity=".17"/>
          <path d="M156 252Q205 280 285 232L293 317Q225 353 156 252Z" fill="url(#fox-sun)" opacity=".35"/>
          <path d="M369 181Q397 201 399 223M200 201l25-14" stroke="#dcaa64" stroke-width="5"/>
        </g>
        <g class="sway">
          <path d="M431 185L446 245L457 255" stroke="#ffbf41" stroke-width="4"/>
          <circle cx="432" cy="193" r="17" fill="url(#fox-gilt)" stroke="#fff6bb" stroke-width="2"/>
          <use href="#fox-blossom" x="432" y="193"/>
          <path d="M446 240L468 287L455 281L446 300L442 267Z" fill="#d8331f"/>
          <circle cx="446" cy="239" r="9" fill="url(#fox-pearl)"/>
        </g>
      </g>
      <g class="sway" style="--duration:2.3s">
        <circle cx="295" cy="384" r="22" fill="url(#fox-gilt)" stroke="#ffe685" stroke-width="2"/>
        <path d="M273 386Q294 391 317 383M295 387v17" stroke="#713927" stroke-width="3"/><circle cx="295" cy="390" r="5" fill="#6e3523"/>
      </g>
      <path d="M238 346L172 367L206 431L226 421L244 376M398 375Q360 402 327 446L403 496L432 420" fill="url(#fox-cloak)" stroke="#e6af59" stroke-width="4"/>
      <path d="M238 346L172 367L206 431L226 421L244 376M398 375Q360 402 327 446L403 496L432 420" fill="url(#fox-weave)"/>
      <path d="M196 366L216 411M206 364L224 409M359 418L411 459M352 425L408 469" stroke="#e1ad55" stroke-width="2"/>
      <path d="M383 413Q409 389 404 415Q386 416 380 398Q400 399 394 422Q380 414 394 395Q408 405 383 413" stroke="#f7c678" stroke-width="1.7"/>
      <path d="M181 362Q154 331 132 357Q124 351 115 364Q101 365 102 381Q106 409 138 402L188 393M349 422Q308 397 292 423Q272 449 307 465L343 459L364 449Z" fill="url(#fox-coat)" stroke="#ffe097" stroke-width="3"/>
      <path d="M115 365l6 11m10-19 11 13m163 55 12 9m-24 0 14 12" stroke="#b18458" stroke-width="3"/>
      <g class="sway" style="transform-origin:130px 391px;transform-box:view-box;--duration:3.2s">
        <path d="M81 409L197 367" stroke="#512821" stroke-width="11"/><path d="M80 404L195 363" stroke="#ffd666" stroke-width="3"/>
        <path d="M91 406V420L71 441H132L94 418" stroke="#ffcc4e" stroke-width="3"/>
        <path d="M73 439Q21 467 55 526Q89 557 142 529Q185 476 130 439Z" fill="#ec380c" stroke="#ffc23d" stroke-width="4"/>
        <ellipse cx="102" cy="487" rx="41" ry="51" fill="#ff8624" stroke="#ffec66" stroke-width="2"/>
        <ellipse cx="102" cy="487" rx="24" ry="51" fill="url(#fox-pearl)"/>
        <path d="M66 427H134V445H66ZM66 529H134V544H66Z" fill="#662925" stroke="#ffdb77" stroke-width="3"/>
        <path d="M50 466H153M44 487H158M47 508H155" stroke="#ffed7b" stroke-width="2" opacity=".6"/>
        <path d="M81 488L102 462L123 488L102 514Z" fill="#fff8d9" stroke="#ffaf21" stroke-width="1.5"/>
        <path d="M102 474L105 484L113 487L105 491L102 501L99 491L90 487L99 484Z" fill="#ff721b"/>
        <path d="M99 544v23m-2-5-9 30m12-29 2 33m2-31 9 27" stroke="#ed4920" stroke-width="5"/>
        <circle cx="101" cy="558" r="7" fill="url(#fox-gilt)"/>
      </g>
      <circle data-cue="flash" class="glow" cx="124" cy="478" r="191" fill="url(#fox-light)"/>
    </g>
  </svg>
</template>
