<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="cafe-red" x2=".6" y2=".9"><stop stop-color="#f7b43a"/><stop offset=".42" stop-color="#e36524"/><stop offset=".94" stop-color="#a33916"/></linearGradient>
      <linearGradient id="cafe-kraft" x2=".2" y2="1"><stop stop-color="#fffaec"/><stop offset=".68" stop-color="#ffedc8"/><stop offset="1" stop-color="#efbb7e"/></linearGradient>
      <linearGradient id="cafe-green" x2=".28" y2="1"><stop stop-color="#54a779"/><stop offset=".43" stop-color="#207356"/><stop offset="1" stop-color="#073b31"/></linearGradient>
      <linearGradient id="cafe-bean" x2=".17" y2="1"><stop stop-color="#803b23"/><stop offset=".84" stop-color="#3b1920"/></linearGradient>
      <pattern id="cafe-check" patternUnits="userSpaceOnUse" width="26" height="26"><path d="M6 0V26M0 6H26" stroke-width="11" stroke="#ffdca1" opacity=".34"/></pattern>
      <g id="cafe-leaf"><path d="M0 0Q-39-23-7-66Q33-31 0 0Z" fill="url(#cafe-green)" stroke="#ffd784" stroke-width="2"/><path d="M0 0L-5-45M-3-20L7-34" stroke="#99d383" stroke-width="3"/></g>
      <g id="cafe-ear"><path d="M-23 11Q-95-123-46-108Q23-103 66-33Z" fill="url(#cafe-kraft)" stroke="#fff6d3" stroke-width="7"/><path d="M-18-5Q-66-93-42-87Q-10-84 35-37Z" fill="url(#cafe-bean)"/></g>
      <g id="cafe-eye">
        <path d="M-23-24L12-16L6 18L-40 45L-52 9Z" fill="#8b2f15"/>
        <g class="blink"><g class="look"><ellipse rx="17" ry="24" fill="#301820"/><circle cx="-5" cy="-10" r="6.5" fill="#fffdf0"/></g></g>
        <path d="M-36-39Q-14-76 17-45L19-32L-11-36Z" fill="url(#cafe-kraft)"/>
      </g>
    </defs>
    <g class="drift" style="--duration:6.5s">
      <g class="lift" style="transform-origin:8% 93%;--duration:3.4s">
        <path d="M378 531Q570 525 525 364Q487 203 563 251Q598 280 607 393Q619 547 481 558Z" fill="url(#cafe-red)" stroke="#ffdda2" stroke-width="6"/>
        <path d="M517 335Q562 353 594 318L606 374Q581 407 533 397ZM535 436Q582 452 608 429L595 478Q570 507 512 482ZM491 501L566 523L505 553L428 519Z" fill="#73291b"/>
        <path d="M513 276Q510 225 559 247L580 270Q573 296 516 299Z" fill="#fffbda"/>
      </g>
      <g class="flutter" style="transform-origin:62% 63%;--duration:3.8s">
        <path d="M174 367Q94 371 51 300L40 312L56 363L47 355Q54 433 171 445" fill="url(#cafe-bean)" stroke="#f4be7d" stroke-width="5"/>
        <path d="M92 375l24 16-19 13-14-19Z" fill="#fb8452"/>
      </g>
      <path d="M211 296Q153 342 156 484L202 548L408 542Q482 488 440 364L399 289Z" fill="url(#cafe-bean)" stroke="#ffdfab" stroke-width="6"/>
      <path d="M173 341L202 429L396 445L434 355L407 312L205 296Z" fill="#b1451a"/>
      <path d="M173 341L202 429L396 445L434 355L407 312L205 296Z" fill="url(#cafe-check)"/>
      <path d="M197 323L232 404L165 519L290 559L452 524L393 403L419 331L386 309L356 386L250 381L220 310Z" fill="url(#cafe-green)" stroke="#fae8b9" stroke-width="5"/>
      <path d="M222 421L197 506L301 538L400 492L391 417M224 384L381 395" stroke="#ffe19b" stroke-width="3" stroke-dasharray="4 8"/>
      <circle v-for="i in [228,375]" :key="i" :cx="i" cy="385" r="10" fill="#ffcb45" stroke="#854621" stroke-width="3"/>
      <g class="lift" data-cue="hop" style="--duration:2.95s">
        <g transform="rotate(-6 301 229)">
          <use href="#cafe-ear" transform="translate(184 186) rotate(-5)"/>
          <use href="#cafe-ear" transform="translate(427 183) scale(-1 1) rotate(-6)"/>
          <path d="M130 224Q163 108 296 108Q434 106 479 216L502 260L482 256L501 286L476 286Q420 375 305 373Q168 367 134 299L111 312L120 283L100 280Z" fill="url(#cafe-red)" stroke="#ffedb1" stroke-width="7"/>
          <path d="M120 263L143 270L176 208L186 248L218 231L243 291Q272 297 304 283L362 279L416 216L421 249L459 225L467 264L483 279Q405 374 298 367Q189 355 144 288L132 304Z" fill="url(#cafe-kraft)"/>
          <path d="M279 165L282 215L298 184L311 205L325 160L380 164L411 180L396 151L339 132Z" fill="#b13b19"/>
          <use href="#cafe-eye" x="232" y="244"/><use href="#cafe-eye" transform="translate(374 244) scale(-1 1)" style="--eye-side:-1"/>
          <path d="M245 302Q263 262 301 280Q337 260 368 306Q353 337 306 342Q260 341 245 302Z" fill="#fffbe6"/>
          <path d="M282 279Q300 270 320 279Q323 289 301 298Q280 288 282 279Z" fill="#371c1b"/>
          <path d="M281 309Q298 317 301 298Q307 317 321 307" stroke="#63251e" stroke-width="4"/>
          <path d="M180 286l-9 12m26-10-8 12m228-16-8 13m26-10-7 12" stroke="#fa8a61" stroke-width="6"/>
          <g transform="rotate(14 316 144)">
            <path d="M205 126Q196 99 245 83Q278 44 339 65Q414 64 439 117L410 134L247 154Z" fill="url(#cafe-green)" stroke="#ffd9a1" stroke-width="5"/>
            <path d="M204 126L348 112L426 130L392 148L270 151L235 166L199 146Z" fill="#104b39" stroke="#ffeaaf" stroke-width="4"/>
            <path d="M243 111L293 88L374 96" stroke="#8fbf6a" stroke-width="5"/>
            <use href="#cafe-leaf" transform="translate(364 112) rotate(39) scale(.85)"/>
            <use href="#cafe-leaf" transform="translate(356 115) rotate(-14) scale(.65)"/>
            <circle cx="352" cy="115" r="11" fill="#ff7437"/><circle cx="375" cy="117" r="10" fill="#ffb539"/>
          </g>
        </g>
      </g>
      <g transform="rotate(-5 294 453)">
        <path d="M158 449C79 433 110 525 181 502" stroke="#fff0cc" stroke-width="19"/>
        <path d="M146 423Q149 536 222 530L262 524Q330 507 326 423Z" fill="url(#cafe-kraft)" stroke="#8a4830" stroke-width="4"/>
        <ellipse cx="236" cy="423" rx="89" ry="20" fill="#58231e" stroke="#ffe8b6" stroke-width="7"/>
        <path d="M185 423Q209 404 237 421Q268 406 287 418Q245 431 236 433Z" fill="#f5c78b"/>
        <path d="M201 465L218 447L236 465V493H201Z" fill="#be4725"/><path d="M247 470L267 448L282 470L270 468L286 487H247L259 469Z" fill="#247345"/>
        <path v-for="i in 3" :key="i" class="steam" :style="{animationDelay:-i*.91+'s'}" :d="'M'+(143+i*37)+' 407q22-17 0-32t1-39'" stroke="#fff2c4" stroke-width="6"/>
        <ellipse cx="236" cy="529" rx="118" ry="10" fill="#fff3c6"/>
      </g>
      <path d="M448 349Q505 421 421 479L357 493L327 449L392 381" fill="url(#cafe-bean)" stroke="#ffe3ad" stroke-width="5"/>
      <path d="M359 425L381 457M372 413L395 447M124 299l26-17" stroke="#b06739" stroke-width="5"/>
      <path d="M272 492Q253 448 294 433C303 412 337 412 342 435Q376 438 377 466Q343 518 272 492" fill="url(#cafe-bean)" stroke="#f0b877" stroke-width="4"/>
      <path d="M292 436L310 452M275 455L293 470" stroke="#c6783a" stroke-width="5"/>
    </g>
  </svg>
</template>
<style scoped>
.steam { animation:cafe-brew 2.95s ease-out infinite; }
@keyframes cafe-brew { 0%,100% { opacity:0; } 0% { transform:translateY(16px); } 45% { opacity:.8; } 100% { transform:translate(16px,-48px); } }
</style>
