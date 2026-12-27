<template>
  <svg viewBox="0 0 640 640" fill="none">
    <defs>
      <linearGradient id="bot-cu" x2=".35" y2="1"><stop stop-color="#ffd996"/><stop offset=".18" stop-color="#bc6d2e"/><stop offset=".33" stop-color="#fee7ac"/><stop offset=".53" stop-color="#b16736"/><stop offset=".87" stop-color="#522626"/><stop offset="1" stop-color="#e18042"/></linearGradient>
      <linearGradient id="bot-teal" x2=".22" y2="1"><stop stop-color="#76bfa6"/><stop offset=".23" stop-color="#265554"/><stop offset=".81" stop-color="#0c2029"/><stop offset="1" stop-color="#42706a"/></linearGradient>
      <radialGradient id="bot-tube"><stop stop-color="#fffed6"/><stop offset=".25" stop-color="#ffdc56"/><stop offset=".6" stop-color="#ff6008"/><stop offset="1" stop-color="#7b2108"/></radialGradient>
      <radialGradient id="bot-screen"><stop stop-color="#24675f"/><stop offset=".7" stop-color="#063435"/><stop offset="1" stop-color="#020d19"/></radialGradient>
      <pattern id="bot-grid" patternUnits="userSpaceOnUse" width="8" height="6"><path d="M0 0H8M0 0V6" stroke="#51fdd8" opacity=".23"/></pattern>
      <g id="bot-screw"><circle r="8" fill="url(#bot-cu)" stroke="#291618" stroke-width="2"/><path d="M-4 4L4-4" stroke="#290e13" stroke-width="2.5"/></g>
      <g id="bot-bulb">
        <rect x="-24" y="-74" width="48" height="89" rx="24" fill="#132d30" stroke="#c9925a" stroke-width="4"/>
        <ellipse class="glow" cy="-29" rx="19" ry="38" fill="url(#bot-tube)"/>
        <path d="M-6 0L-13-39L-5-33L0-47L6-32L12-40L7 0" stroke="#fff2ad" stroke-width="2"/>
        <path d="M-18-35Q-19-69 8-64" stroke="#fffcdb" stroke-width="4"/>
        <rect x="-28" y="-9" width="56" height="29" rx="7" fill="url(#bot-cu)" stroke="#251b16" stroke-width="3"/>
      </g>
    </defs>
    <g class="drift" style="--duration:4.8s">
      <ellipse cx="328" cy="554" rx="180" ry="30" fill="#ff8f2038"/>
      <g v-for="i in [234,391]" :key="i">
        <path :d="'M'+i+' 469v50'" stroke="#162831" stroke-width="63"/>
        <path :d="'M'+i+' 473v50'" stroke="url(#bot-cu)" stroke-width="52" stroke-dasharray="9 4" stroke-linecap="butt"/>
        <rect :x="i-59" y="502" rx="24" width="112" height="57" fill="url(#bot-teal)" stroke="#ffc57c" stroke-width="3"/>
        <rect :x="i-59" y="540" rx="5" width="112" height="16" fill="url(#bot-cu)"/>
      </g>
      <path d="M425 395C487 415 531 519 552 348" stroke="#231c21" stroke-width="58"/>
      <path d="M425 395C487 415 531 519 552 348" stroke="url(#bot-cu)" stroke-width="53" stroke-dasharray="8 4" stroke-linecap="butt"/>
      <g class="sway" data-cue="wave" style="transform-origin:50% 92%;--duration:1.65s">
        <rect x="516" y="313" width="76" height="68" rx="21" fill="url(#bot-teal)" stroke="url(#bot-cu)" stroke-width="7"/>
        <path d="M531 326L516 299L533 270M574 326L594 296L576 267" stroke="#38202a" stroke-width="29"/>
        <path d="M531 326L516 299L533 270M574 326L594 296L576 267" stroke="url(#bot-cu)" stroke-width="20"/>
        <circle cx="553" cy="338" r="15" fill="url(#bot-tube)"/>
      </g>
      <rect x="183" y="310" width="271" height="184" rx="55" fill="url(#bot-cu)" stroke="#26181c" stroke-width="5"/>
      <rect x="195" y="320" width="246" height="160" rx="44" fill="url(#bot-teal)" stroke="#ffd399" stroke-width="3"/>
      <rect x="217" y="371" width="189" height="54" rx="10" fill="#03191c" stroke="url(#bot-cu)" stroke-width="6"/>
      <path d="M226 409H393M226 382H393" stroke="#ffce6e" stroke-width="2" stroke-dasharray="2 6"/>
      <path d="M227 397H392" stroke="#fce5c0" stroke-width="2"/>
      <path class="tuner" d="M293 379V415" stroke="#ff6032" stroke-width="5"/>
      <circle v-for="i in 3" :key="i" :cx="213+i*47" cy="453" r="15" fill="url(#bot-cu)" stroke="#16161b" stroke-width="3"/>
      <circle class="glow" cx="386" cy="453" r="8" fill="#afff90"/>
      <g class="lift" style="--duration:3.1s">
        <g transform="rotate(-6 326 242)">
          <path d="M402 150L476 84" stroke="#372029" stroke-width="12"/><path d="M402 150L476 84" stroke="url(#bot-cu)" stroke-width="7"/>
          <circle cx="476" cy="84" r="16" fill="url(#bot-tube)" stroke="#f6b260" stroke-width="3"/>
          <path class="glow" d="M506 76q5 9-1 21m15-27q9 18-3 35" stroke="#ffd282" stroke-width="4"/>
          <use v-for="i in 3" :key="i" href="#bot-bulb" :x="170+i*65" :y="133-(i%2)*5"/>
          <rect x="114" y="170" width="400" height="125" rx="41" fill="url(#bot-teal)" stroke="#502a22" stroke-width="7"/>
          <rect x="135" y="119" width="361" height="226" rx="66" fill="url(#bot-cu)" stroke="#311c1d" stroke-width="5"/>
          <rect x="143" y="126" width="339" height="208" rx="58" fill="url(#bot-teal)" stroke="#e7b571" stroke-width="4"/>
          <rect x="154" y="146" width="277" height="172" rx="54" fill="url(#bot-screen)" stroke="url(#bot-cu)" stroke-width="8"/>
          <rect x="162" y="154" width="261" height="155" rx="48" fill="url(#bot-grid)"/>
          <path d="M169 234Q155 146 238 157H366Q194 179 169 234Z" fill="#b8fffa" opacity=".16"/>
          <path d="M173 190Q185 160 220 162" stroke="#d9ffeb" stroke-width="5"/>
          <g class="blink">
            <g class="look" fill="#acffe2">
              <rect x="219" y="198" width="29" height="52" rx="14"/>
              <rect x="334" y="198" width="29" height="52" rx="14"/>
            </g>
          </g>
          <path d="M268 257Q291 282 315 257" stroke="#8affcb" stroke-width="9"/>
          <path d="M200 258h33m114 0h33" stroke="#ffc587" stroke-width="10" stroke-dasharray="2 9" stroke-linecap="butt"/>
          <use v-for="(xy,i) in [[171,151],[171,305],[428,150],[428,308],[453,173],[453,286]]" :key="i" href="#bot-screw" :x="xy[0]" :y="xy[1]"/>
          <rect x="467" y="172" width="55" height="112" rx="19" fill="url(#bot-cu)" stroke="#482218" stroke-width="4"/>
          <rect x="475" y="183" width="36" height="92" rx="13" fill="#461d12"/>
          <path v-for="i in 7" :key="i" :d="'M478 '+(184+i*11)+'h28'" stroke="#f7a449" stroke-width="4"/>
        </g>
      </g>
      <path d="M191 403Q103 495 102 374" stroke="#13131d" stroke-width="51"/>
      <path d="M191 403Q103 495 102 374" stroke="url(#bot-cu)" stroke-width="47" stroke-dasharray="7 5" stroke-linecap="butt"/>
      <g transform="rotate(-10 96 371)">
        <path d="M98 415C121 495 4 484 69 569Q96 603 222 578Q278 562 331 581" stroke="#f2720c" stroke-width="12"/>
        <rect x="78" y="303" width="41" height="127" rx="9" fill="url(#bot-cu)" stroke="#321b1d" stroke-width="5"/>
        <rect x="53" y="223" width="90" height="116" rx="38" fill="url(#bot-teal)" stroke="url(#bot-cu)" stroke-width="8"/>
        <path v-for="i in 6" :key="i" :d="'M68 '+(241+i*11)+'h60'" stroke="#bd9267" stroke-width="5"/>
        <path d="M95 231v102m-56-64v35q0 48 60 48t59-48v-35" stroke="url(#bot-cu)" stroke-width="11"/>
        <rect x="66" y="373" width="76" height="48" rx="18" fill="url(#bot-teal)" stroke="url(#bot-cu)" stroke-width="6"/>
        <path d="M75 378V415M93 376V414M110 378V413" stroke="#b4916c" stroke-width="6"/>
      </g>
    </g>
  </svg>
</template>
<style scoped>
.tuner { animation:bot-tune 4.2s ease-in-out infinite alternate; }
@keyframes bot-tune { 0%,21% { transform:translateX(-26px); } 50%,66% { transform:translateX(12px); } 90%,100% { transform:translateX(70px); } }
</style>
