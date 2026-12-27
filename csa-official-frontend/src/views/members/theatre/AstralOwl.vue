<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="owl-cobalt" x2=".13" y2="1"><stop stop-color="#7fa7d6"/><stop offset=".42" stop-color="#2d5286"/><stop offset="1" stop-color="#0a1439"/></linearGradient>
      <linearGradient id="owl-bronze" x1=".1" x2=".44" y2="1"><stop stop-color="#fff6b7"/><stop offset=".34" stop-color="#db9941"/><stop offset=".51" stop-color="#ffeab1"/><stop offset=".88" stop-color="#c18130"/><stop offset="1" stop-color="#815129"/></linearGradient>
      <linearGradient id="owl-milk" x1=".3" x2=".85" y2=".8"><stop stop-color="#fffef1"/><stop offset=".55" stop-color="#f8dd9d"/><stop offset="1" stop-color="#ce8e53"/></linearGradient>
      <radialGradient id="owl-sky" cx=".22" cy=".15"><stop stop-color="#b7f2ff"/><stop offset=".43" stop-color="#469fd2"/><stop offset="1" stop-color="#0c2959"/></radialGradient>
      <radialGradient id="owl-eye" cy=".8"><stop stop-color="#fffec3"/><stop offset=".62" stop-color="#feb345"/><stop offset="1" stop-color="#87452d"/></radialGradient>
      <g id="owl-star"><path d="M0-22L5-5L17 0L5 5L0 22L-5 5L-17 0L-5-5Z" fill="#ffdfa2"/><circle r="4" fill="#fff"/></g>
      <g id="owl-feather"><path d="M0-21C0 0 25-5 0 21C-25-5 0 0 0-21" fill="url(#owl-bronze)"/><path d="M0 11V-4" stroke="#693e3c" stroke-width="2"/></g>
      <g id="owl-glance">
        <circle r="59" fill="#0b1a35"/>
        <circle r="50" fill="url(#owl-eye)"/>
        <g class="look"><circle cy="-3" r="38" fill="#060f29"/><circle cx="-12" cy="-24" r="12" fill="#fff"/>
          <use href="#owl-star" transform="translate(17 14) scale(.6)"/><circle cx="-4" cy="17" r="3.5" fill="#fff"/></g>
      </g>
    </defs>
    <g transform="translate(313 313)">
      <circle r="244" stroke="#ffe797" stroke-width="1.5"/><circle r="237" stroke="#ffd686"/>
      <g class="spin" style="--duration:90s">
        <circle r="248" stroke-width="6" stroke="#fed888" stroke-dasharray="1 6"/>
        <g v-for="i in 12" :key="i" :transform="'rotate('+30*i+')'">
          <use href="#owl-star" y="-244"/>
          <path d="M0-279V-264M0-219V-203" stroke="#ffeeb4" stroke-width="2"/>
        </g>
      </g>
      <ellipse rx="292" ry="98" transform="rotate(-31)" stroke="#edcf85" stroke-width="2"/>
    </g>
    <g class="drift">
      <path d="M157 362Q151 450 119 504Q185 505 307 575Q420 528 523 529Q473 447 464 318" fill="#151e45" stroke="url(#owl-bronze)" stroke-width="6"/>
      <ellipse cx="306" cy="400" rx="145" ry="158" fill="url(#owl-milk)"/>
      <g fill="#ac7344"><path v-for="(x,i) in [251,301,351,275,326,300]" :key="i" :transform="'translate('+x+' '+(i<3?404:i<5?443:485)+')'" d="M-18-7L0 4L18-7Q7 18 0 21Q-8 20-18-7"/></g>
      <g v-for="i in [1,-1]" :key="i" :transform="'translate(309 0) scale('+i+' 1)'">
        <path d="M113 299Q216 387 157 535Q117 526 82 447Q96 487 82 513Q32 457 60 362Z" fill="url(#owl-cobalt)" stroke="#172345" stroke-width="5"/>
        <path d="M122 375Q114 448 154 501M109 398Q97 430 113 463" stroke="#afc3d4" stroke-width="4"/>
        <path d="M103 358L108 391M136 367L138 407M154 390L154 426" stroke="#f6d69b" stroke-width="5"/>
      </g>
      <path d="M128 271L136 349L298 421L473 352L501 266" fill="#132448" stroke="url(#owl-bronze)" stroke-width="6"/>
      <path d="M145 322L154 338L290 401M312 403L453 341L472 317" stroke="#427ab0" stroke-width="3"/>
      <g class="lift" style="--duration:4.8s">
        <path d="M144 201Q143 162 117 78Q156 129 224 122Q262 103 299 102Q340 103 379 120Q442 119 484 67Q478 129 460 168Q498 218 465 309L491 301Q456 343 386 358L400 365L312 385L227 365L243 361Q144 341 112 284L138 292Q116 257 144 201Z" fill="url(#owl-cobalt)" stroke="#efd697" stroke-width="4"/>
        <path d="M125 92L177 143L158 145L210 164Q168 175 161 199M478 88L421 145L442 141L398 157L449 183" fill="url(#owl-bronze)"/>
        <path d="M310 210Q212 102 148 211Q107 322 301 369Q514 326 453 196Q402 112 310 210Z" fill="url(#owl-milk)"/>
        <path d="M253 134L306 200L366 132L334 147L307 125L286 149Z" fill="#101f40"/>
        <use href="#owl-star" x="308" y="148"/>
        <path d="M146 151L265 186Q287 198 296 233Q274 206 239 201L184 194L199 187ZM467 139L353 179Q323 193 317 235Q349 194 395 190L437 177L414 176Z" fill="#10203d"/>
        <g class="blink"><use href="#owl-glance" x="226" y="247"/><use href="#owl-glance" x="384" y="242"/></g>
        <path d="M282 289Q304 258 325 289L304 327Z" fill="url(#owl-bronze)" stroke="#713d28" stroke-width="3"/>
        <path d="M301 278L304 318L318 289Z" fill="#c17830"/>
        <circle cx="385" cy="240" r="74" fill="url(#owl-sky)" fill-opacity=".28" stroke="#533a38" stroke-width="14"/>
        <circle data-cue="flash" cx="385" cy="240" r="74" stroke="url(#owl-bronze)" stroke-width="10"/>
        <path d="M325 260L410 184L434 201L348 285Z" fill="#fff" opacity=".14"/>
        <path d="M338 200Q381 157 424 193" stroke="white" stroke-width="4"/>
        <path d="M457 241Q508 322 410 410" stroke="#ffd688" stroke-width="5" stroke-dasharray="2 8"/>
        <use href="#owl-feather" x="257" y="324"/><use href="#owl-feather" x="352" y="324"/>
      </g>
      <g class="sway">
        <circle cx="302" cy="394" r="28" fill="url(#owl-sky)" stroke="url(#owl-bronze)" stroke-width="7"/>
        <use href="#owl-star" x="302" y="394"/>
      </g>
      <g transform="rotate(-9 261 504)">
        <rect x="57" y="469" width="384" height="98" rx="8" fill="url(#owl-cobalt)" stroke="url(#owl-bronze)" stroke-width="4"/>
        <path d="M81 546L129 500L184 524L217 498L301 516L327 543L388 506" stroke="#c4e3fe" stroke-width="2"/>
        <use v-for="i in [[81,546],[129,500],[184,524],[217,498],[301,516],[327,543],[388,506]]" :key="i[0]" href="#owl-star" :transform="'translate('+i[0]+' '+i[1]+') scale(.52)'"/>
        <path d="M147 546Q266 435 370 555M216 561L259 474" stroke="#adc4cf" stroke-dasharray="3 5"/>
        <g v-for="i in [66,432]" :key="i">
          <rect :x="i-16" y="458" width="32" height="121" rx="10" fill="url(#owl-bronze)"/>
          <path :d="'M'+(i-16)+' 477h32m-32 80h32'" stroke="#553337" stroke-width="4"/>
        </g>
      </g>
    </g>
  </svg>
</template>
