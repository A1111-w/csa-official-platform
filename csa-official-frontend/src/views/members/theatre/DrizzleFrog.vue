<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="frog-leaf" x2=".33" y2="1"><stop stop-color="#e8ef88"/><stop offset=".46" stop-color="#93cd55"/><stop offset="1" stop-color="#328c57"/></linearGradient>
      <linearGradient id="frog-rain" x2=".8" y2="1"><stop stop-color="#fff9c6"/><stop offset=".22" stop-color="#ffdb62"/><stop offset=".68" stop-color="#ef9e1b"/><stop offset="1" stop-color="#995732"/></linearGradient>
      <linearGradient id="frog-red" x2=".21" y2="1"><stop stop-color="#ff9351"/><stop offset=".45" stop-color="#eb3f35"/><stop offset=".85" stop-color="#b51926"/><stop offset="1" stop-color="#751b2c"/></linearGradient>
      <linearGradient id="frog-drop" x2=".05" y2="1"><stop stop-color="#103f5340"/><stop offset=".8" stop-color="#dcfffd8a"/><stop offset="1" stop-color="#dbfffc"/></linearGradient>
      <radialGradient id="frog-eye" cx=".45" cy=".24"><stop stop-color="#558995"/><stop offset=".54" stop-color="#15383e"/><stop offset="1" stop-color="#061825"/></radialGradient>
      <g id="frog-pearl">
        <circle r="13" fill="url(#frog-drop)" stroke="#f0fffe" stroke-width="1"/><path d="M-8-4Q-6-9 0-9" stroke="#fff" stroke-width="3"/>
      </g>
      <g id="frog-look">
        <circle r="59" fill="url(#frog-leaf)" stroke="#236051" stroke-width="4"/>
        <g class="blink">
          <circle r="45" fill="#fffce7"/>
          <g class="look"><circle cy="-1" r="34" fill="url(#frog-eye)"/><circle cx="-12" cy="-13" r="11" fill="white"/><circle cx="13" cy="6" r="5" fill="#cfefff"/></g>
        </g>
      </g>
    </defs>
    <g class="glow" stroke="#cafff2" stroke-width="2" opacity=".7">
      <ellipse cx="293" cy="544" rx="238" ry="39" stroke-dasharray="430 67 20 60"/>
      <ellipse cx="288" cy="542" rx="259" ry="51" stroke-dasharray="120 80 18 30"/>
    </g>
    <g class="drift" style="--duration:5s">
      <path d="M47 522C75 470 340 443 482 494Q548 533 469 546Q342 589 190 560L225 530L140 555Q61 559 47 522Z" fill="#1c5543" stroke="#113b3b" stroke-width="4"/>
      <path d="M47 515Q93 451 282 470Q525 455 521 523Q431 572 187 554L237 524L119 544Z" fill="url(#frog-leaf)" stroke="#beea93" stroke-width="3"/>
      <path d="M61 518Q125 490 284 514L316 557M325 513L485 530M228 511L178 475" stroke="#287555" stroke-width="3"/>
      <use href="#frog-pearl" x="102" y="508"/><use href="#frog-pearl" x="441" y="525"/>
      <g class="sway" data-cue="swing" style="transform-box:view-box;transform-origin:428px 406px;--duration:4.2s">
        <g transform="translate(453 107) rotate(7) translate(-340 -107)">
          <path d="M-34 210Q237 362 490 223L385 140L195 164Z" fill="#6d222e" stroke="#ffaf62" stroke-width="4"/>
          <path d="M85 244L340 152L478 222M193 285L340 152L415 259" stroke="#a56b51" stroke-width="3"/>
          <path d="M340 43L343 390Q342 440 299 421Q287 410 291 396" stroke="#3d2935" stroke-width="13"/>
          <path d="M338 43L341 390Q340 438 299 421Q287 410 291 396" stroke="#ffe0a6" stroke-width="6"/>
          <path d="M-45 219C12 84 234 52 333 57Q456 65 502 233Q472 192 425 234Q356 185 267 225Q177 169 99 221Q41 180-45 219" fill="url(#frog-red)" stroke="#ffd57d" stroke-width="4"/>
          <path d="M-42 216Q62 76 333 57Q174 77 99 221Q40 180-42 216M267 225Q251 133 333 57Q413 110 425 234Q356 185 267 225Z" fill="#ff6450" opacity=".52"/>
          <path d="M99 221Q153 93 333 57Q421 112 425 234M267 225Q251 133 333 57M333 57Q439 87 488 196" stroke="#ffcc83" stroke-width="2.7"/>
          <path d="M16 161Q80 97 184 83M158 151Q209 104 266 89M314 89Q374 110 388 163" stroke="#fff0d0" stroke-width="6" opacity=".62"/>
          <path d="M-13 189Q38 165 99 205Q177 153 267 207Q356 168 425 218Q460 185 485 206" stroke="#ffc773" stroke-width="2" stroke-dasharray="5 5"/>
          <use href="#frog-pearl" x="239" y="148"/>
          <use href="#frog-pearl" x="408" y="188"/>
          <circle v-for="i in [[-45,219],[99,221],[267,225],[425,234],[502,233]]" :key="i[0]" :cx="i[0]" :cy="i[1]" r="6" fill="#ffe499"/>
          <path d="M324 63L336 31Q340 26 346 34L351 66Z" fill="#46283a" stroke="#ffcf8d" stroke-width="3"/>
          <path class="drip" d="M-45 224Q-62 252-45 252Q-28 252-45 224" fill="url(#frog-drop)" stroke="#effcff"/>
        </g>
      </g>
      <g transform="rotate(-6 313 348)">
        <path d="M170 322Q149 378 198 409L154 472Q259 519 429 477L401 390Q461 369 441 316Q428 213 327 236Q200 213 170 322" fill="url(#frog-rain)" stroke="#714536" stroke-width="5"/>
        <path d="M185 381L166 463Q216 481 264 483L286 403M338 410L359 478L419 470L381 405" stroke="#ffe88c" stroke-width="4"/>
        <path d="M275 417L266 484H331L321 407" fill="#964f29"/>
        <ellipse cx="305" cy="340" rx="143" ry="83" fill="url(#frog-leaf)" stroke="#25624f" stroke-width="5"/>
        <path d="M182 363Q302 326 432 363Q398 424 298 421Q216 419 182 363" fill="#eaf6b7"/>
        <use href="#frog-look" x="223" y="288"/><use href="#frog-look" x="379" y="288"/>
        <path d="M253 363Q295 392 337 363" stroke="#143c39" stroke-width="6"/>
        <path d="M287 340l2-3m17 0 2 3" stroke="#2e6243" stroke-width="5"/>
        <ellipse cx="218" cy="363" rx="18" ry="9" fill="#fc9572"/><ellipse cx="382" cy="363" rx="19" ry="9" fill="#fc9572"/>
        <path d="M189 391L245 405L291 416L249 449L184 416M298 419L408 391L398 421L342 448Z" fill="url(#frog-rain)" stroke="#865331" stroke-width="4"/>
        <path d="M304 437V490M274 420L256 436M365 420L347 429" stroke="#fff3af" stroke-width="4"/>
        <circle cx="301" cy="433" r="8" fill="#c53729" stroke="#fff7ce" stroke-width="3"/>
        <path d="M254 487Q232 544 194 523Q170 539 164 515Q139 500 179 490ZM347 494Q318 541 379 537Q412 546 416 522Q419 499 383 488Z" fill="url(#frog-leaf)" stroke="#346145" stroke-width="4"/>
        <path d="M206 431Q187 412 172 433L146 461Q183 492 213 461" fill="url(#frog-rain)" stroke="#814e30" stroke-width="4"/>
        <path d="M168 448Q141 417 129 434Q105 447 134 460Q123 489 164 475L187 460Z" fill="url(#frog-leaf)" stroke="#285740" stroke-width="4"/>
      </g>
      <path d="M374 423L398 396Q411 362 444 375Q477 391 452 407Q465 430 440 435Q436 452 392 442Z" fill="url(#frog-leaf)" stroke="#325a45" stroke-width="4"/>
      <path d="M453 407L433 399M441 433L424 422" stroke="#347548" stroke-width="3"/>
      <use href="#frog-pearl" x="154" y="361"/>
    </g>
  </svg>
</template>
<style scoped>
.drip { animation:tip-drop 3.5s ease-in infinite; }
@keyframes tip-drop { 0%,30% { opacity:0; } 48% { opacity:1; transform:translateY(0); } 85%,100% { opacity:0; transform:translate(28px,205px); } }
</style>
