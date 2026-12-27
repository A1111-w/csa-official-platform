<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="hare-milk" x2=".45" y2="1"><stop stop-color="#fff8c9"/><stop offset=".4" stop-color="#fff4ea"/><stop offset=".83" stop-color="#e6a8ab"/><stop offset="1" stop-color="#954467"/></linearGradient>
      <linearGradient id="hare-gold" x2=".3" y2="1"><stop stop-color="#fffaaf"/><stop offset=".27" stop-color="#ffb446"/><stop offset=".51" stop-color="#fffdaa"/><stop offset=".82" stop-color="#da7732"/><stop offset="1" stop-color="#974823"/></linearGradient>
      <linearGradient id="hare-velvet" x2=".8" y2=".8"><stop stop-color="#ab507d"/><stop offset=".55" stop-color="#571d5c"/><stop offset="1" stop-color="#240e36"/></linearGradient>
      <linearGradient id="hare-inner" x2=".44" y2="1"><stop stop-color="#ec5542"/><stop offset=".5" stop-color="#ffb77c"/><stop offset="1" stop-color="#f79480"/></linearGradient>
      <radialGradient id="hare-iris" cx=".3" cy=".4"><stop stop-color="#ffc878"/><stop offset=".63" stop-color="#ef7457"/><stop offset="1" stop-color="#843658"/></radialGradient>
      <g id="hare-star" fill="url(#hare-gold)"><path d="M0-24L4-5L17 0L4 5L0 24L-4 5L-17 0L-4-5Z"/></g>
      <g id="hare-foot"><ellipse cx="0" cy="0" rx="35" ry="65" fill="url(#hare-milk)" stroke="#ffde91" stroke-width="3"/><ellipse cy="-6" rx="20" ry="34" fill="#f2a48f"/><path d="M-13-44V-50M0-47V-54M14-44V-49" stroke="#ffb794" stroke-width="6"/></g>
    </defs>
    <g class="spin" style="--duration:120s" stroke="#ffd28c">
      <circle cx="325" cy="305" r="246" stroke-width="1.6"/>
      <circle cx="325" cy="305" r="250" stroke-dasharray="1 12" stroke-width="5"/>
      <circle cx="325" cy="305" r="261" stroke-dasharray="100 36"/>
      <use v-for="i in 12" :key="i" href="#hare-star" :transform="'rotate('+i*30+' 325 305) translate(325 52) scale(.67)'"/>
    </g>
    <g class="drift">
      <g class="flutter" style="transform-origin:6% 32%;--duration:3.5s">
        <path d="M311 304C430 229 509 465 615 312L589 431L604 421Q567 493 438 468L366 432Z" fill="url(#hare-velvet)" stroke="#ffbe5a" stroke-width="4"/>
        <path d="M359 335Q477 424 581 378Q566 429 480 425L516 453Q419 438 359 335Z" fill="#862960"/>
        <path d="M455 450L571 439L590 366M441 346Q433 360 529 386" stroke="#ecad79" stroke-width="2"/>
        <use href="#hare-star" x="542" y="410"/>
      </g>
      <use href="#hare-foot" transform="translate(468 453) rotate(99)"/>
      <path d="M264 281Q210 344 278 453Q345 526 472 454Q429 375 341 292" fill="url(#hare-milk)" stroke="#ffda94" stroke-width="3"/>
      <path d="M259 326L322 375L305 420L288 401L291 451L366 470L460 436L428 355L360 295Z" fill="url(#hare-velvet)" stroke="url(#hare-gold)" stroke-width="4"/>
      <path d="M289 406L344 434L317 316L408 395L353 373L386 450L335 432L315 466" stroke="#efad68" stroke-width="3"/>
      <circle v-for="i in 3" :key="i" :cx="318+i*8" :cy="371+i*20" r="5" fill="url(#hare-gold)"/>
      <use href="#hare-foot" transform="translate(312 485) rotate(-28)"/>
      <g class="lift" style="transform-origin:39% 90%;--duration:3.2s">
        <g class="flutter" style="transform-origin:10% 76%">
          <path d="M269 205Q366 97 545 107C630 124 475 216 318 234Z" fill="url(#hare-milk)" stroke="#fff1aa" stroke-width="3"/>
          <path d="M310 206Q418 142 544 129Q498 180 310 206Z" fill="url(#hare-inner)"/>
        </g>
        <path d="M274 208Q279 114 407 56C508 9 430 155 309 215Z" fill="url(#hare-milk)" stroke="#fff4c0" stroke-width="4"/>
        <path d="M299 191Q340 107 426 71Q401 136 299 191Z" fill="url(#hare-inner)"/>
        <path d="M267 166Q207 168 188 225Q133 254 172 289Q195 322 268 320L256 328Q336 342 373 287L397 294L379 263L401 268L367 226Q340 163 267 166Z" fill="url(#hare-milk)" stroke="#ffe299" stroke-width="4"/>
        <path d="M163 251Q190 220 244 253Q294 302 334 273Q315 321 230 316Q167 305 163 251Z" fill="#fffdef"/>
        <path d="M151 249L176 245L170 263Z" fill="#b54753"/>
        <path d="M172 278Q183 287 198 278M204 263L140 273M214 275L157 298" stroke="#b76e68" stroke-width="2.5"/>
        <g class="blink">
          <path d="M224 241Q234 199 282 212L295 201L291 218L306 215Q289 228 281 249" fill="#52183d"/>
          <ellipse cx="258" cy="235" rx="28" ry="31" fill="url(#hare-iris)"/>
          <g class="look"><ellipse cx="252" cy="232" rx="19" ry="25" fill="#391432"/><circle cx="246" cy="217" r="9" fill="white"/><circle cx="263" cy="240" r="4" fill="#fff9ca"/></g>
        </g>
        <path d="M223 201Q240 187 257 192" stroke="#d68c7d" stroke-width="5"/>
        <path d="M309 269l8-10m3 12 8-10m3 11 6-7" stroke="#ff9677" stroke-width="4"/>
        <g transform="rotate(-15 243 154)">
          <path d="M196 171L175 85Q174 61 226 60Q292 56 290 77L287 168Z" fill="url(#hare-velvet)" stroke="#ffc372" stroke-width="4"/>
          <path d="M177 85Q222 109 291 78M193 154Q236 166 286 148" stroke="url(#hare-gold)" stroke-width="6"/>
          <path d="M188 132L284 125L288 148L193 155Z" fill="#dd3e38"/>
          <ellipse cx="240" cy="172" rx="89" ry="14" fill="#2e1139" stroke="#ffbb54" stroke-width="4"/>
          <use href="#hare-star" x="247" y="128"/>
        </g>
        <path d="M364 256Q370 294 335 295Q334 337 379 308Q406 283 364 256" fill="url(#hare-gold)"/>
        <path d="M258 316Q247 298 207 314L233 366L270 339L324 353L329 300Q294 294 258 316Z" fill="#b12736" stroke="#ff9341" stroke-width="3"/>
        <circle cx="260" cy="329" r="17" fill="url(#hare-gold)"/>
      </g>
      <path d="M373 338Q394 282 458 310Q495 343 415 393L392 373L382 379Z" fill="url(#hare-milk)" stroke="#ffce7f" stroke-width="3"/>
      <path d="M269 363Q226 481 138 321" stroke="#ffe5a6" stroke-width="7" stroke-dasharray="1 9"/>
      <g class="sway" data-cue="swing" style="--duration:2.2s">
        <circle cx="150" cy="355" r="21" stroke="url(#hare-gold)" stroke-width="9"/><rect x="133" y="366" width="34" height="14" rx="4" fill="#bd6a2a"/>
        <circle cx="150" cy="462" r="91" fill="url(#hare-gold)" stroke="#ffedb2" stroke-width="4"/>
        <circle cx="150" cy="462" r="77" fill="#371431" stroke="#87371e" stroke-width="4"/>
        <circle cx="150" cy="462" r="66" stroke="#ffbc54" stroke-width="2"/>
        <path v-for="i in 12" :key="i" :transform="'rotate('+30*i+' 150 462)'" d="M150 400V409" stroke="#fff3bf" stroke-width="4"/>
        <path d="M119 436L150 462L188 432" stroke="#ffdb7a" stroke-width="5"/>
        <path class="seconds" d="M150 411V474" stroke="#ff7b4d" stroke-width="2.5"/>
        <circle cx="150" cy="462" r="7" fill="#fff7ad"/>
      </g>
      <use href="#hare-star" x="414" y="265"/><use href="#hare-star" x="93" y="354"/>
    </g>
  </svg>
</template>
<style scoped>
.seconds { transform-origin:150px 462px; animation:stage-circle 60s steps(60,end) infinite; }
</style>
