<template>
  <svg class="horizon-station" viewBox="0 0 1584 528" focusable="false" aria-hidden="true">
    <defs>
      <linearGradient id="observatory-shell">
        <stop stop-color="#ffe1a7"/><stop offset=".18" stop-color="#96acbb"/>
        <stop offset=".48" stop-color="#374f70"/><stop offset=".72" stop-color="#849bb7"/>
        <stop offset="1" stop-color="#162d52"/>
      </linearGradient>
      <linearGradient id="observatory-metal" x2="0" y2="1">
        <stop stop-color="#ffdeaa"/><stop offset=".4" stop-color="#678397"/><stop offset="1" stop-color="#294362"/>
      </linearGradient>
      <clipPath id="home-ridge">
        <path d="M0 478l102 -16 35 5 45 -3 36 3 34 -7 36 -14 41 0 53 -10 42 -12 39 -2
          22 -6 30 2 17 -6 31 10 18 -2 22 3 28 4 30 9 18 -4 19 7 20 -3 39 -11 28 -5 33 -14
          21 -2 20 -10 47 -9 17 -4 14 -8 8 -1 4 -4 29 -2 6 -3H1002V326l-4 -2v-12l5 -2
          v-7l-2 -2 3 -5C1005 253 1036 213 1082 212l11 -1 7 3 13 1Q1176 228 1175 298
          l3 3v8l-4 2v6l30 4 12 5 39 12 22 5 -4 17 22 2 15 -4 15 -13 15 -2 8 -5 24 -3
          3 -10 -7 -5c-19 4 3 -18 26 -32q15 -8 4 11l-4 9 -9 9 5 17 22 -1 16 2 11 5 24 -4
          3 -7q-23 1 8 -17 10 -4 -4 11l2 11 16 4 20 -6 25 -11 19 -2 19 -6 36 -18V528H0Z" />
      </clipPath>
      <linearGradient id="home-silhouette" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#40566b" />
        <stop offset="1" stop-color="#11263a" />
      </linearGradient>
      <linearGradient id="home-alpenglow" x1=".55" y1=".22" x2=".76" y2="1">
        <stop stop-color="#f6e0c5" stop-opacity=".7" />
        <stop offset=".47" stop-color="#e5cca5" stop-opacity=".4" />
        <stop offset="1" stop-color="#3b707d" stop-opacity=".35" />
      </linearGradient>
      <radialGradient id="home-signal">
        <stop stop-color="#fffbd3" />
        <stop offset=".22" stop-color="#ffbc72" stop-opacity=".86" />
        <stop offset="1" stop-color="#ff9451" stop-opacity="0" />
      </radialGradient>
    </defs>
    <g clip-path="url(#home-ridge)">
      <rect width="1584" height="528" fill="url(#home-silhouette)" />
      <g class="ridge">
        <path d="M0 484L465 413 661 423 935 344 1264 288 1584 253V528H0Z" fill="#354d66"/>
        <path d="M0 478L417 418 498 377 632 424 748 399 928 360 1093 264 1275 359 1584 256V343L1422 383 1263 384 1214 404 1036 364 979 377 941 414 769 429 683 462 523 428 429 456Z" fill="#a0b2c4"/>
        <path d="M296 483L434 436 596 455 713 438 1000 366 1110 346 1173 369 1080 368 944 395 856 423 796 431 652 465 491 463Z" fill="#e5e9df"/>
        <path d="M465 528L1072 395 1169 433 1348 369 1585 320V532Z" fill="#1a3552"/>
        <path v-for="n in 108" :key="n" :transform="'translate('+(655+(n*137)%940)+' '+(399+(n*53)%125)+') rotate(-13)'"
          d="M0 0L59-4 115 2 88 3 97 5Z" :fill="n%3?'#031a3b4a':'#c9deec35'"/>
        <path d="M1002 335V235L1064 204H1160L1177 300V338Z" fill="url(#observatory-shell)"/>
        <g fill="none" stroke="#10284f" stroke-width="2.2">
          <path d="M1019 302Q1020 226 1087 210M1052 302Q1050 229 1087 210M1111 302Q1108 229 1087 210M1144 302Q1135 228 1087 210"/>
          <path d="M1004 274H1172M1000 300H1180"/>
        </g>
        <path d="M1004 297Q1011 230 1075 213L1102 214Q1060 229 1051 297Z" fill="#10233c" stroke="#839ab4" stroke-width="3"/>
        <path d="M1053 298L1044 282 1027 270 1038 251 1071 273 1083 296Z" fill="url(#observatory-metal)"/>
        <path d="M993 298H1183V310H997Z" fill="url(#observatory-metal)"/>
        <path d="M973 318H1142L1261 345V388H973Z" fill="#1d3754"/>
        <g v-for="i in 24" :key="i" :transform="'translate('+(999+i*10)+' '+(332+Math.max(0,i-14)*2)+')'">
          <path d="M0 0H7V16H0Z" :fill="i%7===0?'#496278':'#ffc976'"/>
          <path d="M3 0V16M0 8H7" stroke="#473833" stroke-width=".7"/>
        </g>
        <path d="M963 358H1144L1261 382M969 320H1145L1260 345" stroke="#f8c883" stroke-width="3" fill="none"/>
        <path d="M977 380V340H1045V384H1057V351H1130V384H1268V413H945Z" fill="#304966"/>
        <path d="M984 351H1027V374H984ZM1060 355H1125V372H1060Z" fill="#f8c285"/>
        <path d="M993 365H1029M1062 364H1122M1004 349V377M1094 350V373" stroke="#162d4a" stroke-width="3"/>
        <g v-for="n in 2" :key="'dish'+n" :transform="n===1?'translate(1370 330)':'translate(1446 341) scale(.68)'">
          <path d="M-10 14L-5-27H4L12 14Z" fill="url(#observatory-shell)"/>
          <g transform="translate(0 -29) rotate(-34)">
            <path d="M-38-9Q0 32 39-9Z" fill="url(#observatory-metal)"/>
            <ellipse cy="-10" rx="38" ry="7" fill="#c6d9e5"/>
            <path d="M-29-10L0-46 28-10M0-46V-10" stroke="#183659" stroke-width="1.8" fill="none"/>
          </g>
        </g>
      </g>
      <path class="dawn" fill="url(#home-alpenglow)" d="M0 0H1584V528H0Z" />
    </g>
    <g fill="url(#home-signal)">
      <circle class="beacon" cx="1061" cy="288" r="14" />
      <circle class="beacon" cx="1095" cy="370" r="6" />
      <circle class="beacon" cx="1386" cy="332" r="5" />
    </g>
  </svg>
</template>

<style scoped>
.horizon-station {
  position: absolute;
  bottom: 0;
  right: -1%;
  width: min(113cqw, 231cqh);
  height: auto;
  pointer-events: none;
  mask-image: linear-gradient(90deg, transparent 6%, #000 55%);
}
.ridge { filter: brightness(calc(1 + var(--daylight) * .48)) saturate(calc(.94 - var(--daylight) * .35)); }
.dawn { opacity: calc(.71 * var(--daylight)); mix-blend-mode: screen; }
.beacon { animation: signal 6.4s ease-in-out infinite; animation-play-state: var(--lamp-motion, running); }
.beacon:nth-child(2) { animation-delay: -2s; }
.beacon:nth-child(3) { animation-delay: -1s; }
@keyframes signal { 0%, 25%, 65%, 100% { opacity: .2; } 46% { opacity: 1; } }
@media (max-width: 1100px) {
  .horizon-station { width: min(122cqw, 231cqh); right: -5%; }
}
@media (max-width: 720px) {
  .horizon-station {
    width: min(150cqw, 93cqh);
    bottom: 50%;
    right: -5%;
    mask-image: linear-gradient(to bottom, #000 68%, transparent);
  }
}
@media (prefers-reduced-motion: reduce) {
  .beacon { animation: none; }
}
</style>
