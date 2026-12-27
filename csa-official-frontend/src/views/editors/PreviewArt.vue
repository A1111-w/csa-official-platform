<template>
  <svg class="proof-art" viewBox="0 0 260 152" fill="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="slide-wall" x1="80" y1="34" x2="175" y2="140" gradientUnits="userSpaceOnUse">
        <stop stop-color="#497dff"/><stop offset="1" stop-color="#143b81"/>
      </linearGradient>
      <linearGradient id="slide-sky" x1="168" y1="45" x2="168" y2="126" gradientUnits="userSpaceOnUse">
        <stop stop-color="#88dfff"/><stop offset="1" stop-color="#bafefb"/>
      </linearGradient>
      <linearGradient id="slide-peak" x1="105" y1="81" x2="150" y2="126" gradientUnits="userSpaceOnUse">
        <stop stop-color="#5192f3"/><stop offset="1" stop-color="#2751b2"/>
      </linearGradient>
      <clipPath id="slide-edges"><rect x="94" y="49" width="116" height="77" rx="7"/></clipPath>
    </defs>
    <ellipse cx="133" cy="134" rx="91" ry="8" fill="#163473" opacity=".18"/>
    <ellipse cx="132" cy="78" rx="117" ry="41" transform="rotate(-17 132 78)" stroke="#729fe9" opacity=".45" stroke-dasharray="4 6"/>
    <g transform="rotate(-14 106 72)">
      <rect x="49" y="31" width="128" height="90" rx="13" fill="#254493"/>
      <rect x="49" y="28" width="128" height="90" rx="13" fill="url(#slide-wall)" stroke="#80abff" stroke-width="2"/>
      <rect x="59" y="38" width="108" height="71" rx="7" stroke="#98baff" stroke-width="2" opacity=".65"/>
      <circle cx="74" cy="55" r="6" fill="#a7c9ff"/>
    </g>
    <g transform="rotate(7 152 88)">
      <rect x="85" y="44" width="134" height="94" rx="13" fill="#173671" opacity=".45"/>
      <rect x="86" y="41" width="132" height="93" rx="13" fill="#e8f5ff"/>
      <g clip-path="url(#slide-edges)">
        <rect x="94" y="49" width="116" height="77" fill="url(#slide-sky)"/>
        <circle cx="179" cy="70" r="12" fill="#fff5bc"/>
        <path d="M90 111 122 82q6-6 11-1l15 13 18-10 50 26v20H90" fill="#5ad6ca"/>
        <path d="M83 107 115 87q4-3 9 1l32 19 29-18q5-3 10 0l26 20v23H83" fill="url(#slide-peak)"/>
        <path d="M88 119q37-22 67-8t58-9v30H88" fill="#223f92"/>
        <path d="M94 122q31-17 65-4t53 0v13H94" fill="#1b3270"/>
      </g>
    </g>
    <g stroke-linecap="round">
      <path d="M213 25v18m-9-9h18" stroke="#ffd483" stroke-width="3.6"/>
      <path d="M37 71v12m-6-6h12" stroke="#77caff" stroke-width="2.8"/>
      <path d="M174 13v8m-4-4h8" stroke="#63decf" stroke-width="2.4"/>
      <path d="M15 49h17m-11 7h7m204 26h14m-18 6h9" stroke="#83b1ff" stroke-width="2" opacity=".6"/>
    </g>
    <circle cx="60" cy="124" r="4" fill="#71d7cd"/>
    <circle cx="229" cy="58" r="2.6" fill="#71a0ff"/>
    <circle cx="30" cy="97" r="2.2" fill="#ffce82"/>
  </svg>
</template>
