<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="jay-blue" x2=".56" y2="1"><stop stop-color="#adfcff"/><stop offset=".3" stop-color="#47b4ff"/><stop offset=".7" stop-color="#2656cd"/><stop offset="1" stop-color="#17277f"/></linearGradient>
      <linearGradient id="jay-belly" x2=".44" y2="1"><stop stop-color="white"/><stop offset=".6" stop-color="#fffcec"/><stop offset="1" stop-color="#9dd8ff"/></linearGradient>
      <linearGradient id="jay-yellow" x2=".4" y2="1"><stop stop-color="#fff6a8"/><stop offset=".5" stop-color="#ffce21"/><stop offset="1" stop-color="#ff7005"/></linearGradient>
      <linearGradient id="jay-mix" x2=".5" y2="1"><stop stop-color="#1c6ee5"/><stop offset=".7" stop-color="#061e71"/><stop offset="1" stop-color="#657eef"/></linearGradient>
      <linearGradient id="jay-key" x2=".15" y2="1"><stop stop-color="#fff"/><stop offset=".82" stop-color="#e7ebff"/><stop offset=".86" stop-color="#9eb6ed"/><stop offset="1" stop-color="#648ac8"/></linearGradient>
      <g id="jay-note">
        <path d="M-18 0V-42L23-50V-9" stroke="currentColor" stroke-width="8"/>
        <path d="M-17-42L21-49L21-39L-17-33Z" fill="currentColor"/>
        <g fill="currentColor" transform="rotate(-20)"><ellipse cx="-27" cy="-10" rx="15" ry="11"/><ellipse cx="15" cy="-3" rx="15" ry="11"/></g>
      </g>
    </defs>
    <g class="drift" style="--duration:4.4s">
      <g transform="rotate(-9 312 486)" stroke="#182b74" stroke-width="4">
        <rect x="71" y="437" width="490" height="95" rx="27" fill="url(#jay-mix)"/>
        <rect x="60" y="412" width="490" height="99" rx="19" fill="url(#jay-blue)"/>
        <rect x="77" y="427" width="456" height="70" rx="10" fill="#081954"/>
        <g v-for="i in 10" :key="i" :transform="'translate('+(39+i*44)+' 430)'">
          <rect class="piano-key" :style="{animationDelay:-.43*i+'s'}" width="40" height="62" rx="6" :fill="i===3?'url(#jay-yellow)':'url(#jay-key)'" stroke="none"/>
        </g>
        <rect v-for="i in [1,2,4,5,6,8,9]" :key="'black'+i" :x="68+44*i" y="428" width="23" height="40" rx="4" fill="#15266d" stroke="none"/>
      </g>
      <g class="flutter" style="transform-origin:10% 66%">
        <path d="M372 340Q422 281 538 270Q594 248 577 287L526 324Q637 303 577 351Q554 370 428 401Z" fill="url(#jay-blue)" stroke="#16388b" stroke-width="4"/>
        <path d="M420 377L566 318L506 360L571 350L466 393Z" fill="#1843a4"/>
        <path d="M536 278L491 315L554 294" fill="#93efff"/>
      </g>
      <path d="M270 385L242 425L217 436M374 379L356 414L337 423M242 426L273 435M356 415L382 423" stroke="#a23a15" stroke-width="20"/>
      <path d="M270 382L242 421L217 434M374 378L356 411L337 421M242 423L273 432M356 412L382 421" stroke="#ffaf17" stroke-width="12"/>
      <path class="flutter" style="transform-origin:94% 40%;--duration:1.4s" d="M218 294Q132 247 77 183Q53 196 85 254Q45 245 85 294Q58 299 91 328Q141 361 207 329" fill="url(#jay-blue)" stroke="#173987" stroke-width="4"/>
      <path d="M168 281Q168 155 319 148Q444 162 470 291Q495 355 541 369Q486 411 375 399Q134 450 168 281" fill="url(#jay-blue)" stroke="#1b3a8c" stroke-width="5"/>
      <path d="M192 290Q176 367 253 404Q374 420 438 357L334 286Z" fill="url(#jay-belly)"/>
      <path d="M258 367l16 11 15-14m17-8 17 12 13-15" stroke="#b4d5fa" stroke-width="5"/>
      <g class="lift" style="--duration:1.9s">
        <path d="M152 216C133 45 376 7 423 193" stroke="#152e79" stroke-width="46"/>
        <path d="M152 216C133 45 376 7 423 193" stroke="url(#jay-yellow)" stroke-width="34"/>
        <ellipse cx="156" cy="222" rx="40" ry="69" fill="url(#jay-yellow)" stroke="#19488d" stroke-width="5"/>
        <path d="M150 226Q159 130 259 121Q190 63 246 74Q293 81 316 121Q342 38 377 75Q389 111 351 129Q436 145 430 258L452 249L436 279Q386 365 255 338Q145 333 150 226Z" fill="url(#jay-blue)" stroke="#123581" stroke-width="5"/>
        <path d="M168 256Q227 178 296 240Q321 271 378 269Q345 355 223 326Q171 315 168 256Z" fill="url(#jay-belly)"/>
        <path d="M217 151Q266 130 292 143M285 126L240 91" stroke="#adf5ff" stroke-width="8"/>
        <g class="blink">
          <ellipse cx="232" cy="215" rx="41" ry="51" fill="white"/>
          <g class="look"><ellipse cx="220" cy="214" rx="29" ry="41" fill="url(#jay-mix)"/>
            <ellipse cx="215" cy="210" rx="21" ry="32" fill="#0c2047"/>
            <circle cx="205" cy="194" r="10" fill="white"/><circle cx="228" cy="217" r="5" fill="#e5fdff"/></g>
        </g>
        <path d="M183 242Q161 216 96 264Q122 295 168 285Z" fill="url(#jay-yellow)" stroke="#9e471d" stroke-width="4"/>
        <path d="M96 264Q151 264 182 249L156 276Z" fill="#bb4224"/>
        <ellipse cx="273" cy="270" rx="23" ry="11" fill="#ffaf86"/>
        <g transform="rotate(13 390 236)">
          <rect x="332" y="156" width="110" height="151" rx="49" fill="url(#jay-mix)" stroke="#142c6d" stroke-width="4"/>
          <rect x="362" y="166" width="94" height="135" rx="43" fill="url(#jay-yellow)" stroke="#ae6412" stroke-width="4"/>
          <ellipse cx="414" cy="235" rx="32" ry="48" fill="#fff5c8"/>
          <use href="#jay-note" transform="translate(421 252) scale(.66)" color="#2555c5"/>
        </g>
      </g>
      <g class="flutter" data-cue="flap" style="transform-origin:10% 78%;--duration:1.2s">
        <path d="M363 348Q353 311 414 294Q520 247 541 170Q575 183 549 242Q593 213 570 264Q617 247 567 312Q489 386 382 375Z" fill="url(#jay-blue)" stroke="#173c8d" stroke-width="5"/>
        <path d="M406 345Q483 329 549 242Q546 278 463 337L570 270Q535 332 406 345" fill="#72dfff"/>
        <path d="M394 312Q405 285 440 301L433 307Q470 298 453 317L388 344Z" fill="#beefff"/>
      </g>
      <g class="notes"><use href="#jay-note" transform="translate(112 162) rotate(-8) scale(.85)" color="#2056c0"/></g>
      <g class="notes" style="animation-delay:-2s"><use href="#jay-note" transform="translate(475 143) rotate(14) scale(.76)" color="#1745ae"/></g>
      <path class="glow" d="M532 112L538 134L558 141L540 148L533 168L526 148L507 141L526 135Z" fill="#ffcb15" stroke="#fff" stroke-width="3"/>
    </g>
  </svg>
</template>
<style scoped>
.notes { animation:cloud-tune 4.5s ease-out infinite; }
.piano-key { animation:cloud-play 4.3s ease-in-out infinite; }
@keyframes cloud-tune { 0% { opacity:0; transform:translateY(25px); } 45% { opacity:1; } 95%,100% { opacity:0; transform:translate(18px,-44px); } }
@keyframes cloud-play { 0%,15%,100% { transform:none; } 6% { transform:translateY(6px); } }
</style>
