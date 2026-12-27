<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <radialGradient id="koi-space"><stop stop-color="#0b0528"/><stop offset=".72" stop-color="#160d42" stop-opacity=".91"/><stop offset="1" stop-color="#150d36" stop-opacity="0"/></radialGradient>
      <linearGradient id="koi-glass" x2=".72" y2="1"><stop stop-color="#5147b8"/><stop offset=".49" stop-color="#151443"/><stop offset="1" stop-color="#050528"/></linearGradient>
      <linearGradient id="koi-flare"><stop stop-color="#4afff3"/><stop offset=".5" stop-color="white"/><stop offset="1" stop-color="#ff52c1"/></linearGradient>
      <g id="koi-fish">
        <g class="flutter" style="--duration:1.7s;transform-origin:3% 70%">
          <path d="M405 151Q459 105 554 109L510 130L570 129Q511 143 493 171Q546 156 588 206L559 198L567 221Q484 217 437 175Z" fill="url(#koi-glass)" stroke="currentColor" stroke-width="4"/>
          <path d="M414 148Q464 118 512 118L465 137L520 134L447 161ZM454 166Q500 177 546 200L496 193L528 210Q469 197 454 166" fill="currentColor"/>
          <path d="M448 171L522 180L568 202M453 142L500 128" stroke="#fff" stroke-width="2"/>
        </g>
        <path d="M181 181Q173 112 208 82L218 99L253 62L262 83L327 48L313 77Q372 54 404 78L376 86L405 106L301 128Z" fill="url(#koi-glass)" stroke="currentColor" stroke-width="3"/>
        <path d="M202 139L211 100L216 133L245 90L238 119L303 75L289 100L356 77L345 107Z" fill="currentColor"/>
        <path d="M202 236Q263 163 350 177C475 211 424 141 496 159Q478 125 415 140C386 136 366 90 313 94Q201 90 149 174Q91 250 128 302Q150 331 203 292Z" fill="url(#koi-glass)" stroke="currentColor" stroke-width="5"/>
        <path d="M135 232Q130 163 225 118L277 105L220 149L289 121L227 166L155 244L116 270Z" fill="currentColor" opacity=".93"/>
        <path d="M298 96L276 134L314 167L349 176L324 139L339 100L371 109L353 135L382 179L404 177L391 146L410 137L432 142L426 159L444 166" stroke="currentColor" stroke-width="5"/>
        <path d="M298 128L308 114L316 126L308 146ZM359 138L373 131L386 142L377 161Z" fill="#fbf7ff"/>
        <path d="M212 188Q275 167 323 209L301 209L326 234L289 225L297 248Q246 238 222 265Z" fill="url(#koi-glass)" stroke="currentColor" stroke-width="3"/>
        <path d="M226 196L292 210L242 210L281 229L251 224L259 241" stroke="currentColor" stroke-width="5"/>
        <path d="M127 194Q161 167 201 178L239 224Q256 291 174 347Q133 362 110 305Q96 245 127 194Z" fill="url(#koi-glass)" stroke="currentColor" stroke-width="5"/>
        <path d="M113 245L126 204L162 185L189 193L154 212L132 269L112 285L112 304L153 318L197 292L201 312L167 345L135 337L109 300Z" fill="currentColor"/>
        <path d="M161 237L192 192L216 225L200 245L190 224L164 261Z" fill="currentColor"/>
        <path d="M139 195L115 176L101 137L109 205L128 221M213 217L258 238L268 306L237 263L219 257" fill="url(#koi-glass)" stroke="currentColor" stroke-width="4"/>
        <circle cx="198" cy="270" r="15" fill="currentColor" stroke="#fff" stroke-width="3"/>
        <circle cx="195" cy="274" r="9" fill="#130b3c"/><circle cx="200" cy="268" r="4" fill="white"/>
        <path d="M118 321Q46 307 71 240Q80 219 61 189M167 335C180 374 121 413 87 377Q76 368 88 362" stroke="currentColor" stroke-width="3.5"/>
        <path d="M127 316L150 324L177 311M144 282L162 272M193 172L232 137L292 110" stroke="#fff" stroke-width="3"/>
      </g>
    </defs>
    <circle cx="320" cy="320" r="307" fill="url(#koi-space)"/>
    <g class="spin" style="--duration:66s" stroke="url(#koi-flare)">
      <circle cx="320" cy="320" r="230" stroke-dasharray="85 16 4 8" stroke-width="2"/>
      <circle cx="320" cy="320" r="237" stroke-dasharray="1 8" stroke-width="5"/>
      <circle cx="320" cy="320" r="178" stroke-dasharray="280 86" stroke-width="1.6"/>
      <path v-for="i in 8" :key="i" :transform="'rotate('+45*i+' 320 320)'" d="M302 62H338L320 77Z" fill="#2e0f60" stroke-width="3"/>
    </g>
    <g class="swim" data-cue="turn">
      <use class="blue-koi" href="#koi-fish" color="#37fcff"/>
      <use class="pink-koi" href="#koi-fish" transform="rotate(180 320 320)" color="#ff55ab"/>
    </g>
    <g transform="translate(320 320)">
      <circle r="60" fill="#120638" stroke="url(#koi-flare)" stroke-width="3"/>
      <path d="M-48-17H48M-48 17H48" stroke="#987bff" stroke-width="4"/>
      <path d="M-12-48L-2-38L-12-28M0-48L10-38L0-28" stroke="#44faff" stroke-width="4"/>
      <path d="M12 48L2 38L12 28M0 48L-10 38L0 28" stroke="#ff56b6" stroke-width="4"/>
      <g v-for="i in 2" :key="i" :transform="'rotate('+(i-1)*180+')'" :color="i===1?'#46fcff':'#ff57ba'">
        <g class="count">
          <ellipse v-for="j in 3" :key="j" :cx="-55+j*17" cy="-17" rx="6" ry="11" fill="currentColor" stroke="#ffdfff" stroke-width="1.4"/>
        </g>
      </g>
    </g>
  </svg>
</template>
<style scoped>
.swim { transform-origin:320px 320px; animation:koi-orbit 32s linear infinite; }
.blue-koi { filter:drop-shadow(0 0 5px #00cfff); }
.pink-koi { filter:drop-shadow(0 0 5px #ff0084); }
.count { animation:koi-count 3.4s ease-in-out infinite alternate; }
@keyframes koi-orbit { to { transform:rotate(-360deg); } }
@keyframes koi-count { 0%,20% { transform:none; } 75%,100% { transform:translateX(42px); } }
</style>
