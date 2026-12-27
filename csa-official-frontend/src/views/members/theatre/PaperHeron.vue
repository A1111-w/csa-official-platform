<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="fold-cream" x2=".23" y2="1"><stop stop-color="#fffef3"/><stop offset=".64" stop-color="#ffeabc"/><stop offset="1" stop-color="#fdb172"/></linearGradient>
      <linearGradient id="fold-rose" x2=".81" y2="1"><stop stop-color="#ffb56f"/><stop offset=".73" stop-color="#d14e31"/><stop offset="1" stop-color="#932533"/></linearGradient>
      <linearGradient id="fold-ink" x2=".5" y2="1"><stop stop-color="#652f46"/><stop offset="1" stop-color="#321f38"/></linearGradient>
      <linearGradient id="fold-pearl" x1="1" y1="0" x2=".33" y2=".84"><stop stop-color="#fffef9"/><stop offset=".66" stop-color="#fff8d7"/><stop offset="1" stop-color="#e8a985"/></linearGradient>
      <pattern id="fold-print" patternUnits="userSpaceOnUse" width="52" height="26">
        <g v-for="x in [0,26,52]" :key="x" :transform="'translate('+x+' '+(x===26?13:26)+')'" stroke="#ffdb8c" stroke-width="1.2">
          <path d="M-25 0Q0-45 25 0M-19 0Q0-34 19 0M-12 0Q0-22 12 0M-6 0Q0-11 6 0"/>
        </g>
      </pattern>
      <g id="fold-maple" fill="url(#fold-rose)" stroke="#ffe7a9"><path d="M0 15L-20 13L-12 7L-32-9L-13-6L-16-21L-7-12L0-34L7-13L19-25L16-8L34-11L16 6L22 12Z"/><path d="M0 31V-22M-15-3L0 9L23-5" stroke-width="1.4"/></g>
    </defs>
    <g class="drift" style="--duration:6.4s">
      <g fill="none" stroke="#fff5be" opacity=".83">
        <circle cx="317" cy="291" r="198" stroke-width="2"/>
        <circle cx="317" cy="291" r="202" stroke-dasharray="38 6 4 5"/>
        <circle class="spin" cx="317" cy="291" r="209" stroke-width="6" stroke-dasharray="1 8"/>
      </g>
      <g class="flutter" style="transform-origin:86% 91%;--duration:3.4s">
        <path d="M327 334L102 73L160 181L142 173L189 244L172 242L246 331Z" fill="url(#fold-rose)" stroke="#ffdb94" stroke-width="3"/>
        <path d="M327 334L102 73L217 275L237 274L274 330" fill="url(#fold-print)"/>
        <path d="M102 73L351 293L318 332Z" fill="url(#fold-cream)"/>
        <path d="M103 74L310 313L337 297Z" fill="#c6785d"/>
      </g>
      <g class="flutter" style="transform-origin:5% 28%;--duration:4.2s">
        <path d="M206 324C317 441 453 279 518 405Q551 461 612 440L581 467L625 491C493 489 535 361 423 377C332 390 301 473 206 324Z" fill="url(#fold-rose)" stroke="#ffe495" stroke-width="2"/>
        <path d="M238 358C350 442 437 294 519 415Q540 461 572 463" stroke="#ffc25c" stroke-width="3"/>
        <path d="M224 335C266 457 394 345 458 422Q497 463 547 474Q495 486 458 452C396 371 272 466 224 335Z" fill="#a63522"/>
      </g>
      <path d="M239 335L605 216L407 348L282 396Z" fill="url(#fold-ink)" stroke="#ffdd8c" stroke-width="3"/>
      <path d="M322 334L605 216L386 279L606 150Z" fill="url(#fold-pearl)"/>
      <path d="M407 305L588 232L412 324L532 285L346 367Z" fill="url(#fold-print)"/>
      <path d="M207 347L295 251L402 325L302 415Z" fill="url(#fold-cream)" stroke="#fffde2" stroke-width="3"/>
      <path d="M207 347L295 251L302 415Z" fill="#ec9560"/>
      <path d="M286 338L403 320L302 415Z" fill="#a74d38"/>
      <g class="sway" style="--duration:3.2s">
        <path d="M218 339L224 463Q230 502 271 477L285 415" stroke="#8e3526" stroke-width="4"/>
        <g transform="rotate(-11 218 485)">
          <rect x="137" y="442" width="164" height="109" rx="6" fill="url(#fold-pearl)" stroke="#a05233" stroke-width="4"/>
          <path d="M141 545L211 484L296 547M140 445L218 510L302 445Z" fill="url(#fold-cream)" stroke="#d69662" stroke-width="3"/>
          <circle cx="218" cy="498" r="22" fill="url(#fold-rose)" stroke="#ffc055" stroke-width="3"/>
          <use href="#fold-maple" transform="translate(218 498) scale(.5)"/>
          <rect x="145" y="451" width="147" height="91" stroke="#d3a449" stroke-dasharray="9 5" stroke-width="2"/>
        </g>
      </g>
      <path d="M46 273L156 197L308 363L226 366L144 237Z" fill="url(#fold-cream)" stroke="#fffad4" stroke-width="3"/>
      <path d="M46 273L142 228L164 237L126 253Z" fill="url(#fold-ink)"/>
      <path d="M150 231L248 346L296 377L227 367Z" fill="#dd8e6c"/>
      <path d="M166 214L226 299L214 270L248 325L260 329L235 270Z" fill="#fff"/>
      <path d="M100 236L155 197L189 233L153 217Z" fill="#dc3a22"/>
      <path d="M117 246L146 219L165 226L146 235Z" fill="#583043"/>
      <circle class="blink" cx="147" cy="227" r="4" fill="#ffdf65"/>
      <path d="M209 338L234 314L245 325L217 352Z" fill="url(#fold-rose)" stroke="#ffe49a" stroke-width="2"/>
      <circle cx="225" cy="348" r="13" fill="#ffbd34" stroke="#fff3a9" stroke-width="4"/>
      <g class="wing" data-cue="flap">
        <path d="M258 354L522 59L479 156L492 142L454 224L472 208L444 258L456 251L413 302L369 330Z" fill="url(#fold-ink)" stroke="#ffeebc" stroke-width="3"/>
        <path d="M258 354L522 59L448 178L461 168L401 256L418 246L373 298L403 278L366 333Z" fill="url(#fold-rose)"/>
        <path d="M258 354L522 59L454 171L331 316Z" fill="url(#fold-print)"/>
        <path d="M250 361L341 152L522 59L336 309L377 286Z" fill="url(#fold-pearl)" stroke="#fff7dc" stroke-width="3"/>
        <path d="M250 361L341 152L522 59L370 175Z" fill="#fffff4"/>
        <path d="M250 361L370 175L522 59L339 259Z" fill="#fff1c5"/>
        <path d="M275 325L513 68M332 309L467 149M407 294L454 231" stroke="#e39947" stroke-width="2"/>
        <circle cx="403" cy="169" r="19" fill="#e85a30"/>
      </g>
      <use href="#fold-maple" transform="translate(546 300) rotate(29) scale(.85)"/>
      <use href="#fold-maple" transform="translate(92 397) rotate(-52) scale(.6)"/>
      <use href="#fold-maple" transform="translate(373 456) rotate(40) scale(.4)"/>
      <path d="M38 306q80-46 116-29M88 328q68-38 89-31M337 119L488 51M65 513Q28 461 108 435" stroke="#ffefca" stroke-width="3"/>
    </g>
  </svg>
</template>
<style scoped>
.wing { transform-origin:252px 352px; animation:crane-glide 3.6s ease-in-out infinite alternate; }
@keyframes crane-glide {
  from { transform:rotate(-6deg) scaleY(1.01); }
  to { transform:rotate(9deg) scaleY(.67); }
}
</style>
