<script setup lang="ts">
defineProps<{ thinking?: boolean; typing?: boolean }>()
</script>

<template>
  <svg class="stack-cat" :class="{ thinking, typing }" viewBox="0 0 82 78" fill="none" aria-hidden="true" focusable="false">
    <ellipse cx="40" cy="73" rx="27" ry="3" fill="#05182b" opacity=".42" />
    <ellipse cx="40" cy="72" rx="25.5" ry="2.3" stroke="#65ffe1" stroke-opacity=".65" stroke-width=".9" />
    <g class="float">
      <g class="cable">
        <path d="M56 63h9q10 0 10-9t-6-8q-4 1-2 6" stroke="#101d34" stroke-width="6" />
        <path d="M56 63h9q10 0 10-9t-6-8q-4 1-2 6" stroke="#51c8be" stroke-width="2.8" />
        <path d="M63 49h8v6h-8z" fill="#ffb361" stroke="#101d34" stroke-width="1.7" />
        <path d="M65 55h4v4h-4z" fill="#fff1d0" stroke="#101d34" stroke-width="1.3" />
      </g>
      <path d="M21 46h39v18H21z" fill="#122940" stroke="#101a31" stroke-width="2" />
      <path d="M27 49h27v10H27z" fill="#329793" />
      <path d="M37 52h7v2h-7z" fill="#ffcc6e" />
      <g class="head">
        <g class="orbit" transform="rotate(-12 40 14)">
          <ellipse cx="40" cy="14" rx="27.5" ry="7" stroke="#4b331f" stroke-width="3.25" />
          <ellipse cx="40" cy="14" rx="27.5" ry="7" stroke="#ffcf79" stroke-width="2" />
          <path d="M13 13Q18 5 50 7.5" stroke="#fff8c4" stroke-width="1.2" />
          <circle cx="59" cy="9" r="3.35" fill="#ffe196" stroke="#714125" stroke-width="1.15" />
          <path d="M57.5 7.8h2v1.8h-2z" fill="white" />
        </g>
        <g class="spark" fill="#ffe5a2">
          <path d="M7 23h2v3h3v2H9v3H7v-3H4v-2h3zM70 16h2v2h2v2h-2v2h-2v-2h-2v-2h2z" />
          <path d="M28 4h2v2h-2zM74 32h2v2h-2z" fill="#9cffe5" />
        </g>
        <path d="M13 27v-4h3V11h3V9h4v2h4v3h4v3h18v-3h4v-3h4V9h4v2h3v12h3v4h2v17h-3v4h-4v3h-6v2H24v-2h-6v-3h-4v-4h-3V27z" fill="#fff1cd" stroke="#101d34" stroke-width="2.7" stroke-linejoin="round" />
        <path d="M17 24V12h2v11Zm44-11h2v11h-2zM13 28h3v-3h4v-3h11v-3h18v2H32v3H21v3h-4v5h-4z" fill="#fffef4" />
        <path d="M20 22v-8h2v2h3v3h3v3zm40 0v-8h-2v2h-3v3h-3v3z" fill="#e47c54" />
        <path d="M22 21v-3h2v3zm36 0v-3h-2v3z" fill="#ffb380" />
        <path d="M12.5 40H16v4h5v3h38v-3h4v-4h4.5v3H65v4h-4v3h-6v1.6H25V50h-6v-3h-4v-4h-2.5z" fill="#80b9b7" />
        <path d="M57 24h5v3h3v14h-2v3h-5z" fill="#bbd8c9" />
        <path d="M9 30h5v11H9v-2H7v-7h2zM66 30h5v2h2v7h-2v2h-5z" fill="#ec9f55" stroke="#0f2238" stroke-width="2" />
        <path d="M8.4 33h2v5h-2zM69.5 33h2v5h-2z" fill="#ffda85" />
        <path d="M20 29v-2h4v-2h32v2h4v2h2v13h-3v3h-4v1H25v-1h-4v-3h-3V29z" fill="#0a2132" stroke="#275364" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M21 30h3v-2h13l-4 3h-7v1h-3v3h-2zM53 43h4v-2h2v-5h1v6h-3v2h-4z" fill="#265362" />
        <g class="look" fill="#9cffe3">
          <g v-if="thinking" class="dots">
            <path d="M29 35h4v4h-4z" />
            <path d="M38 35h4v4h-4z" />
            <path d="M47 35h4v4h-4z" />
          </g>
          <g v-else>
            <g class="eyes">
              <path d="M28 32h5v7h-5zM47 32h5v7h-5z" />
              <path fill="#f5fff4" d="M28 32h3v2h-3zM47 32h3v2h-3z" />
            </g>
            <path class="happy" d="M26 37h2v-2h2v-2h2v2h2v2h2v2h-4v-2h-3v2h-3zm18 0h2v-2h2v-2h2v2h2v2h2v2h-4v-2h-3v2h-3z" />
            <path d="M36 38v2h3v-2h2v2h3v-2" stroke="#97fbe1" stroke-width="1.6" />
            <path d="M23 39h5v2h-5zM52 39h5v2h-5z" fill="#f8a37c" />
          </g>
        </g>
        <path d="m14 40-8 2m9 1-6 4m57-7 8 2m-9 1 6 4" stroke="#172d42" stroke-width="1.75" stroke-linecap="round" />
        <path d="M36 20h8v2h-8z" fill="#31a393" />
      </g>
      <path d="M21 55h38l6 8v4h-3v2H18v-2h-3v-4z" fill="#26716f" stroke="#102335" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M21 56h38l4 7H17z" fill="#a9e4d4" />
      <path d="M24 57h32m-35 3h38" stroke="#285362" stroke-width="2.1" stroke-dasharray="3 1.6" />
      <path d="M17 63.3h46V67H17z" fill="#123948" />
      <path d="M30 62h20v6H30z" fill="#112b41" />
      <g stroke="#baffeb" stroke-width="1.35">
        <path d="M36 63.3h-3.5v4H36m5.6-4h-3.3v2h3.2v2H38m6 0v-4h3.5v4m-3.5-2h3.5" />
      </g>
      <path fill="#ffc67a" d="M55 64h4v1.6h-4z" />
      <g class="paw left">
        <path d="M20 58v-4h3v-2h6v2h2v6h-2v1h-8z" fill="#fff6db" stroke="#17273b" stroke-width="2" stroke-linejoin="round" />
        <path d="M23 58v2m4-2v2" stroke="#d69665" stroke-width="1.3" />
      </g>
      <g class="paw right">
        <path d="M49 59v-5h2v-2h6v2h3v5h-2v2h-7z" fill="#fff6db" stroke="#17273b" stroke-width="2" stroke-linejoin="round" />
        <path d="M52 58v2m4-2v2" stroke="#d69665" stroke-width="1.3" />
      </g>
      <g class="hello">
        <path d="M20 56q-8-2-9-9" stroke="#122437" stroke-width="8" />
        <path d="M20 56q-8-2-9-9" stroke="#65c5af" stroke-width="4" />
        <path d="M4 48v-6h2v-3h3v-2h4v2h3v3h2v7h-3v2H7v-3z" stroke="#122437" stroke-width="2" fill="#fff6d5" stroke-linejoin="round" />
        <path d="M8 45h2v-2h2v2h2v3H8zM7 41h2v2H7zm6 0h2v2h-2z" fill="#f3957d" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.stack-cat { width: 100%; height: 100%; display: block; overflow: visible; pointer-events: none; }
.float { animation: lift 4.4s ease-in-out infinite; }
.head {
  transform-origin: 40px 45px;
  transform: rotate(calc(var(--look-x, 0) * 2deg));
  transition: transform .2s;
}
.look {
  transform: translate(calc(var(--look-x, 0) * 2px), calc(var(--look-y, 0) * 1.15px));
  transition: transform .14s ease-out;
}
.eyes { transform-origin: 40px 36px; animation: blink 5.4s infinite; }
.cable { transform-origin: 60px 61px; animation: tail 3.6s ease-in-out infinite; }
.spark { transform-origin: 40px 21px; animation: spark 2.6s ease-in-out infinite alternate; }
.hello { transform-origin: 19px 56px; animation: wave .45s ease-in-out 4 alternate; }
.hello, .happy,
.stack-tap:is(:hover, :focus-visible) .stack-cat:not(.thinking) :is(.eyes, .left) { display: none; }
.stack-tap:is(:hover, :focus-visible) .stack-cat:not(.thinking) :is(.happy, .hello) { display: inline; }
.dots path { animation: query .9s infinite; }
.dots path:nth-child(2) { animation-delay: .14s; }
.dots path:nth-child(3) { animation-delay: .28s; }
:is(.typing, .thinking) .paw { animation: type .42s ease-in-out infinite alternate; }
:is(.typing, .thinking) .right { animation-delay: -.42s; }
@keyframes lift { 50% { transform: translateY(-2.4px); } }
@keyframes blink {
  0%, 44%, 48%, 100% { transform: scaleY(1); }
  46% { transform: scaleY(.16); }
}
@keyframes tail { 50% { transform: rotate(-13deg); } }
@keyframes spark { from { opacity: .48; } to { opacity: 1; transform: scale(1.06); } }
@keyframes wave { from { transform: rotate(-10deg); } to { transform: rotate(19deg); } }
@keyframes query { 40% { transform: translateY(-3px); } }
@keyframes type { to { transform: translateY(-2px); } }
</style>
