<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="summit-ice" x2=".32" y2="1"><stop stop-color="#fffde4"/><stop offset=".54" stop-color="#f9ffff"/><stop offset="1" stop-color="#9bb9d1"/></linearGradient>
      <linearGradient id="summit-pack" x2=".42" y2="1"><stop stop-color="#567894"/><stop offset=".52" stop-color="#133251"/><stop offset="1" stop-color="#061a30"/></linearGradient>
      <linearGradient id="summit-flare" x1=".1" x2=".88" y2=".62"><stop stop-color="#ffcf5c"/><stop offset=".25" stop-color="#ff8b20"/><stop offset=".68" stop-color="#ef4206"/><stop offset="1" stop-color="#9e2108"/></linearGradient>
      <linearGradient id="summit-sky" x2=".13" y2="1"><stop stop-color="#10294f"/><stop offset=".38" stop-color="#2b8dc8"/><stop offset=".71" stop-color="#83f3ff"/><stop offset="1" stop-color="#1c5b99"/></linearGradient>
      <linearGradient id="summit-chrome" x2=".7" y2=".9"><stop stop-color="#fff"/><stop offset=".22" stop-color="#7e9aab"/><stop offset=".5" stop-color="#d6e2ee"/><stop offset=".75" stop-color="#29425a"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#6896b0"/></linearGradient>
      <path id="snow-line" d="M133 211Q115 135 179 136Q284 117 398 138Q431 147 407 214Q382 259 314 232Q266 201 237 230Q159 272 133 211Z"/>
      <clipPath id="snow-reflection"><use href="#snow-line"/></clipPath>
    </defs>
    <g class="drift" stroke="#18324b" stroke-width="5">
      <g transform="rotate(-12 457 353)">
        <rect x="367" y="240" width="177" height="285" rx="54" fill="url(#summit-pack)"/>
        <path d="M462 312Q513 319 541 296M467 404L543 390M487 435L545 423" stroke="#6986a5"/>
        <rect x="343" y="235" width="224" height="83" rx="41" fill="url(#summit-flare)"/>
        <circle cx="527" cy="276" r="39" fill="#ef581d"/><path d="M529 275q-7-5-7 4c0 15 23 9 20-10s-51-21-36 25" stroke="#842a17"/>
        <path d="M449 236V317M486 236V317" stroke-width="18"/>
        <path d="M450 236V317M486 236V317" stroke="#507282" stroke-width="6"/>
        <rect x="496" y="347" width="67" height="128" rx="20" fill="#3e647c"/>
        <path d="M497 372L525 389L561 371M527 385V418" stroke-width="6"/>
      </g>
      <path d="M181 296Q145 331 147 417L167 480L138 538Q259 601 468 540L433 407Q481 341 428 291" fill="url(#summit-flare)"/>
      <path d="M185 418Q280 451 418 410M157 473Q275 507 417 465M157 521Q284 559 455 502" stroke="#8a290f" opacity=".69"/>
      <path d="M211 348Q170 433 191 548M347 331Q341 444 393 542" stroke="url(#summit-pack)" stroke-width="31"/>
      <path d="M236 339L248 569M191 466H358M166 531Q265 572 409 526" stroke="#173046" stroke-width="14"/>
      <path d="M236 366L248 568" stroke="url(#summit-chrome)" stroke-width="4" stroke-dasharray="5 4"/>
      <rect x="246" y="454" width="41" height="23" rx="4" fill="url(#summit-chrome)"/>
      <path d="M150 314Q201 368 245 367L256 429Q99 376 150 314M420 299Q435 387 265 443L250 377" fill="url(#summit-pack)"/>
      <path d="M274 404L284 390L294 394C308 399 294 418 279 425L268 417Z" stroke="#ffbf40" stroke-width="5"/>
      <g class="lift" style="transform-origin:center 75%">
        <g transform="rotate(-7 285 212)">
          <g v-for="i in [154,409]" :key="i">
            <circle :cx="i" cy="120" r="54" fill="url(#summit-ice)"/>
            <circle :cx="i" cy="120" r="32" fill="#7898b2"/>
            <circle :cx="i" cy="124" r="23" fill="#455b78" stroke="none"/>
          </g>
          <path d="M128 205Q139 100 246 92Q315 75 385 124Q445 158 441 239L457 264L444 260C432 348 325 377 237 358Q133 344 120 268L109 275Z" fill="url(#summit-ice)"/>
          <path d="M164 138Q203 70 289 74Q371 70 401 146" fill="url(#summit-flare)"/>
          <path d="M211 130Q227 96 245 86M259 120L276 80M311 81L321 125M343 88L361 131" stroke="#af4116"/>
          <path d="M120 196L442 199" stroke-width="35"/><path d="M121 192L441 195" stroke="#ff6b00" stroke-width="13"/>
          <use href="#snow-line" fill="url(#summit-sky)" stroke-width="16"/>
          <g clip-path="url(#snow-reflection)" stroke="none">
            <path d="M102 211L160 188L179 197L208 168L243 206L278 175L299 187L342 150L370 185L382 176L432 221L380 282L143 263Z" fill="#fff8d9"/>
            <path d="M102 237L160 200L180 214L208 168L203 194L245 227L308 205L342 150L336 180L361 210L382 176L410 216L369 262H106Z" fill="#518cbb"/>
            <path d="M170 231L209 203L247 229L283 214L314 218L342 193L352 217L398 207L390 262H177Z" fill="#265c94"/>
            <path d="M145 233L232 126H253L172 241ZM183 245L275 124H291L200 245ZM351 246L420 140H428L389 245Z" fill="white" opacity=".42"/>
            <circle cx="304" cy="155" r="14" fill="#fff6ab"/>
          </g>
          <use href="#snow-line" stroke="url(#summit-chrome)" stroke-width="6"/>
          <g class="blink" stroke="none" fill="#122739">
            <g class="look"><ellipse cx="192" cy="268" rx="11" ry="17"/><ellipse cx="332" cy="268" rx="11" ry="17"/>
              <circle cx="196" cy="262" r="4" fill="white"/><circle cx="336" cy="262" r="4" fill="white"/></g>
          </g>
          <ellipse cx="170" cy="290" rx="20" ry="9" fill="#eea78f" stroke="none"/>
          <ellipse cx="355" cy="290" rx="22" ry="9" fill="#eea78f" stroke="none"/>
          <ellipse cx="252" cy="310" rx="64" ry="43" fill="#fffdea" stroke="none"/>
          <path d="M222 292C217 271 286 272 280 292Q251 325 222 292" fill="#15243c"/>
          <path d="M232 287L244 285" stroke="white" stroke-width="4"/><path d="M251 305Q251 332 230 320M251 309Q256 336 280 313" stroke-width="4"/>
        </g>
      </g>
      <g class="lift" data-cue="swing" style="--duration:2.8s;transform-origin:68% 94%">
        <path d="M145 568L78 193" stroke-width="14"/><path d="M145 568L78 193" stroke="url(#summit-chrome)" stroke-width="8"/>
        <path d="M117 548L161 540M102 321L118 408" stroke-width="18"/>
        <path class="flutter" style="transform-origin:95% 45%" d="M77 191L6 233L89 257Z" fill="url(#summit-flare)" stroke="#fff2c7" stroke-width="3"/>
        <circle cx="76" cy="187" r="8" fill="#ffe06b"/>
        <path d="M186 395Q139 381 121 420Q132 489 198 468L186 428" fill="url(#summit-flare)"/>
        <path d="M149 445Q85 459 78 422Q67 385 86 373Q106 344 126 371Q154 369 161 397Z" fill="url(#summit-pack)"/>
        <path d="M88 375L123 386L128 399L86 393M81 414L109 420" stroke="#648693" stroke-width="6"/>
      </g>
      <path d="M418 375Q529 344 509 449Q499 502 408 515L371 458Q406 431 398 400" fill="url(#summit-flare)"/>
      <path d="M470 383Q493 405 483 425M443 439Q464 466 456 491" stroke="#ffbd6a"/>
      <path d="M421 498Q390 557 338 517Q312 509 315 473Q338 425 377 454Q411 445 421 498" fill="url(#summit-pack)"/>
      <circle cx="371" cy="463" r="38" fill="#172d44" stroke="url(#summit-chrome)" stroke-width="7"/>
      <circle cx="371" cy="463" r="27" stroke="#e7d9ad" stroke-width="5" stroke-dasharray="2 7"/>
      <path d="M386 436L363 460L355 492L380 467Z" fill="#fffbe4" stroke="#ffa73c" stroke-width="2"/><path d="M386 436L363 460L380 467Z" fill="#f3551a" stroke="none"/>
    </g>
  </svg>
</template>
