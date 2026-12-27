<template>
  <svg class="ops-illustration" viewBox="0 0 490 230" aria-hidden="true" fill="none">
    <defs>
      <linearGradient id="ops-shell" x2="1" y2="1"><stop stop-color="#eff9ff"/><stop offset="1" stop-color="#86ceff"/></linearGradient>
      <linearGradient id="ops-editor" x2=".8" y2="1"><stop stop-color="#153779"/><stop offset="1" stop-color="#1855b5"/></linearGradient>
      <linearGradient id="ops-case" x2=".3" y2="1"><stop stop-color="#effaff"/><stop offset="1" stop-color="#99dafa"/></linearGradient>
      <linearGradient id="ops-cup" x2="1" y2=".25"><stop stop-color="#fff1a4"/><stop offset=".5" stop-color="#ffc459"/><stop offset="1" stop-color="#ffa232"/></linearGradient>
      <linearGradient id="ops-chat" x2="1" y2="1"><stop stop-color="#a3ffeb"/><stop offset="1" stop-color="#46d5c8"/></linearGradient>
      <path id="ops-twinkle" d="M0 -13 3 -3 13 0 3 3 0 13 -3 3 -13 0 -3 -3Z"/>
    </defs>
    <g stroke="#c4eeff" opacity=".23">
      <circle cx="270" cy="114" r="102"/><circle cx="270" cy="114" r="130"/><circle cx="270" cy="114" r="160"/>
      <ellipse cx="271" cy="115" rx="205" ry="57" transform="rotate(-17 271 115)"/>
    </g>
    <path d="M49 181c-38-24-22-65 23-60 65 7 70 83 197 75 76-5 177-62 165-122-5-22-32-21-49 6" stroke="#bce7ff" stroke-width="2.1" stroke-linecap="round" stroke-dasharray="5 8"/>
    <g fill="#e2f7ff"><use href="#ops-twinkle" x="93" y="69"/><use href="#ops-twinkle" transform="translate(392 179) scale(.75)"/><use href="#ops-twinkle" transform="translate(303 32) scale(.56)"/><circle cx="140" cy="156" r="4"/><circle cx="390" cy="41" r="4.3"/><circle cx="222" cy="20" r="2.7"/><circle cx="460" cy="124" r="2.8"/></g>
    <path d="m140 173 101 39q8 4 17 2l116-36q10-4 0-9l-108-35z" fill="#083979" opacity=".34"/>
    <!-- Laptop with a beveled edge and a terminal window. -->
    <g transform="translate(-43 -7)">
    <path d="m203 65 111-30q9-3 12 7l21 96-131 34-21-94q-2-10 8-13Z" fill="#6daef2"/>
    <path d="m208 62 111-30q9-2 12 7l21 96-131 35-21-96q-2-9 8-12Z" fill="url(#ops-shell)"/>
    <path d="m208 71 115-31 19 87-115 32z" fill="url(#ops-editor)"/>
    <path d="m210 81 115-31" stroke="#64aeef" opacity=".6"/>
    <g transform="matrix(1 -.27 .22 1 219 73)">
      <circle r="2.3" fill="#ffb783"/><circle cx="8" r="2.3" fill="#ffdf80"/><circle cx="16" r="2.3" fill="#69e4ca"/>
      <path d="m38 23-17 15 17 15m30-30 17 15-17 15" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="m60 16-14 45" stroke="#71efdb" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M9 69h18m5 0h26m7 0h16" stroke="#629def" stroke-width="3" stroke-linecap="round"/>
    </g>
    </g>
    <path d="M178 163 309 128 368 160v5q0 4-6 5l-115 31q-9 3-16-1l-50-27q-3-2-3-5Z" fill="#629ee4"/>
    <path d="M178 163 309 128 368 160 243 194q-6 1-10-1Z" fill="url(#ops-case)"/>
    <g transform="matrix(1 -.267 .85 .46 178 163)">
      <rect x="8" y="6" width="114" height="35" rx="3" fill="#437ac4"/>
      <g stroke="#cae7ff" stroke-width="1.5">
        <path d="M8 15H122M8 24H122M8 33H122"/>
        <path d="M18 6V41M28 6V41M38 6V41M48 6V33M58 6V33M68 6V33M78 6V33M88 6V41M98 6V41M108 6V41"/>
      </g>
      <rect x="44" y="46" width="43" height="18" rx="2.5" fill="#75b7ed" stroke="#74aee4"/>
    </g>
    <path d="m289 183 29-8" stroke="#548bd0" stroke-width="2.7" stroke-linecap="round"/>
    <!-- Trophy -->
    <g transform="translate(347 68) rotate(9)">
      <ellipse cx="7" cy="92" rx="39" ry="9" fill="#124688" opacity=".32"/>
      <path d="M-17 12h-14q-5 0-5 6 0 23 26 25m40-31h12q6 0 6 6 0 23-26 25" stroke="#ffbc4c" stroke-width="7" stroke-linejoin="round"/>
      <path d="M-3 47h17v23l12 6h-40l11-6Z" fill="#ffc453"/>
      <path d="M-22 6v13c0 22 14 38 28 38s28-16 28-38V6Z" fill="url(#ops-cup)"/>
      <path d="M6 57c14 0 28-16 28-38V6H20q3 40-14 51" fill="#fa9c2c" opacity=".75"/>
      <ellipse cx="6" cy="7" rx="28" ry="5.5" fill="#ffefac"/>
      <ellipse cx="6" cy="7" rx="23" ry="3.7" fill="#ed9829"/>
      <path d="m4 17 3.5 7.5 8.5 1-6.2 6 1.6 8.2L4 35.5l-7.4 4.2 1.5-8.2-6.1-6 8.5-1Z" fill="#fff8d4"/>
      <rect x="-16" y="73" width="44" height="15" rx="4" fill="#183d86"/><rect x="-10" y="76" width="25" height="8" rx="1" fill="#ffcf63"/>
    </g>
    <g transform="translate(117 39) rotate(-10)">
      <path d="M0 19Q0 4 15 4h50q15 0 15 15v29q0 15-15 15H37L15 79V63Q0 63 0 48Z" fill="#1163a6"/>
      <path d="M0 12Q0 -3 15 -3h50q15 0 15 15v28q0 15-15 15H37L15 71V55Q0 55 0 40Z" fill="url(#ops-chat)"/>
      <g fill="#137b7d"><circle cx="23" cy="26" r="4.4"/><circle cx="40" cy="26" r="4.4"/><circle cx="57" cy="26" r="4.4"/></g>
    </g>
  </svg>
</template>
