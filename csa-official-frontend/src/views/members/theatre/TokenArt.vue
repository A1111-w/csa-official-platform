<script setup lang="ts">
import type { Token } from './cast'
defineProps<{ icon:Token }>()
</script>

<template>
  <svg class="curio" viewBox="0 0 80 80" fill="none" stroke="#ffedb5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g v-if="icon==='lantern'">
      <path d="M39 11V4M32 71l2-13h11l3 15-7-4-4 6Z" fill="#ff5130" stroke="#e89241"/>
      <path d="M23 17Q8 32 20 52Q40 68 60 52Q72 33 56 17Z" fill="#d13716"/>
      <ellipse cx="40" cy="35" rx="17" ry="22" fill="#ff8029"/><ellipse cx="40" cy="35" rx="8" ry="21" fill="#ffdd6b"/>
      <path d="M24 15h32M27 56h26" stroke="#c57e2a" stroke-width="7"/><path d="M23 13h34M26 54h28M17 39q23 7 46 0"/>
      <path d="m40 25 4 10-4 7-4-6z" fill="white"/>
    </g>
    <g v-else-if="icon==='map'" transform="rotate(-14 40 40)">
      <path d="M8 20 30 11 49 20 71 12 70 60 49 68 30 59 9 67Z" fill="#e3ae65"/>
      <path d="M30 11 49 20V68L30 59Z" fill="#ffecbb"/><path d="M12 47 22 24 27 33 36 28 47 49 55 40 66 47" fill="#347676" stroke="#347676"/>
      <path d="M19 54C31 31 58 64 60 23" stroke="#953724" stroke-width="3" stroke-dasharray="3 5"/><circle cx="60" cy="25" r="5" fill="#ca3923"/>
    </g>
    <g v-else-if="icon==='jade'" transform="rotate(18 40 40)">
      <path d="M40 49V72m-5-4 2-15m7 17-1-17M40 8V22" stroke="#ff713d" stroke-width="4"/>
      <circle cx="40" cy="34" r="19" stroke="#2bc89a" stroke-width="14"/><circle cx="40" cy="34" r="27" stroke="#bdfbcb"/><circle cx="40" cy="34" r="12" stroke="#9cfee1"/>
      <path d="M18 34Q19 18 36 12M48 56Q62 50 62 38" stroke="white" stroke-width="3"/><path d="m40 28 5 5-5 8-5-8Z" fill="#f6cd6e"/>
    </g>
    <g v-else-if="icon==='bloom'" stroke="#fffbf1">
      <path v-for="i in 5" :key="i" :transform="'rotate('+i*72+' 40 40)'" d="M40 45Q15 29 30 9L40 13 49 9Q64 30 40 45" fill="#ff72a9"/>
      <circle cx="40" cy="40" r="12" fill="#ffb745"/><path d="m36 36 1 1m7 0 1-1m-9 7q4 4 8 0"/>
    </g>
    <g v-else-if="icon==='paw'" fill="#ffc3dd" stroke="#fff" stroke-width="3" transform="rotate(-19 40 40)">
      <ellipse cx="15" cy="33" rx="7" ry="10"/><ellipse cx="31" cy="20" rx="7" ry="11"/>
      <ellipse cx="49" cy="20" rx="7" ry="11"/><ellipse cx="65" cy="33" rx="7" ry="10"/>
      <path d="M22 46Q40 21 57 46C78 65 55 72 40 64C16 73 8 59 22 46Z" fill="#ff80ae"/>
    </g>
    <g v-else-if="icon==='phone'" transform="rotate(14 40 40)" stroke="white">
      <rect x="20" y="7" width="40" height="66" rx="9" fill="#5a4aa0"/><rect x="24" y="12" width="32" height="55" rx="6" fill="#ffb7da"/>
      <path d="M34 14h12" stroke="#433769" stroke-width="4"/><path d="M40 53 28 39Q26 24 40 31Q56 24 52 39Z" fill="#ff497d"/>
    </g>
    <g v-else-if="icon==='compass'||icon==='watch'||icon==='moon'">
      <path d="M35 10V5h10v5" stroke-width="4"/><circle cx="40" cy="43" r="30" fill="#c67d3b"/><circle cx="40" cy="43" r="26" fill="#163c54"/>
      <path v-for="i in 12" :key="i" :transform="'rotate('+i*30+' 40 43)'" d="M40 18v3"/>
      <path v-if="icon==='compass'" d="m25 63 9-25 21-15-9 25Z" fill="#ea4329"/><path v-if="icon==='compass'" d="m25 63 9-25 12 10Z" fill="#d4f9ff"/>
      <path v-else-if="icon==='watch'" d="M40 27V43L53 50" stroke-width="4"/>
      <path v-else d="M39 27A17 17 0 1 0 56 49Q34 51 39 27Z" fill="#ffd85d"/>
    </g>
    <g v-else-if="icon==='mountain'">
      <path d="M6 64 30 25Q32 19 36 25L45 40 55 32 74 64Z" fill="#59a4d4" stroke="#c8eeff"/>
      <path d="M20 41 32 22 44 41 32 36 26 44Z" fill="#fff"/><path d="M32 24V5l22 6-22 6" fill="#ff7130" stroke="#ffae67"/>
    </g>
    <g v-else-if="icon==='mug'">
      <path d="M52 31q30-4 15 17l-12 5" stroke-width="5"/><path d="M9 25H59L53 55Q38 67 17 55Z" fill="#ee652e"/>
      <ellipse cx="34" cy="25" rx="25" ry="8" fill="#67301f"/><path d="M21 66H59M25 24q9-5 17 0M32 13Q20 8 32 3M44 15Q34 7 47 6"/>
      <path d="M34 56Q13 40 34 43Q54 40 34 56" fill="white" stroke="#fff"/>
    </g>
    <g v-else-if="icon==='tape'||icon==='radio'||icon==='chip'" transform="rotate(-8 40 40)">
      <path v-if="icon==='chip'" d="M5 24h70M5 40h70M5 56h70M17 8v64M33 8v64M49 8v64M65 8v64" stroke="#72dcff" stroke-width="5"/>
      <rect x="7" y="16" width="66" height="48" rx="7" fill="#27344e"/>
      <g v-if="icon==='tape'">
        <rect x="12" y="22" width="56" height="26" rx="3" fill="#ff7649"/><circle v-for="x in [26,54]" :key="x" :cx="x" cy="36" r="8" fill="#13273b"/>
        <path d="M20 62 26 54H54L60 62Z" fill="#648c99"/>
      </g>
      <g v-else-if="icon==='radio'">
        <circle cx="29" cy="41" r="15" fill="#178f94"/><path d="M23 32v17m6-21v25m6-20v16M46 15 66 2M52 32h14"/>
        <circle cx="59" cy="47" r="6" fill="#ffc767"/>
      </g>
      <path v-else d="M34 27 22 40 34 53M48 27 60 40 48 53" stroke-width="4" stroke="#fa86dc"/>
    </g>
    <path v-else-if="icon==='bolt'" d="M41 7 12 47 35 45 23 73 67 29 45 31 62 6Z" fill="#ffad19" stroke-width="3"/>
    <g v-else-if="icon==='crane'" stroke="#fff6df">
      <path d="M9 12 33 39 61 6 50 40 73 27 58 55 42 64 25 52 18 34 4 37 16 25 25 44Z" fill="#ff9262"/>
      <path d="M22 42 61 6 39 63Z" fill="#fff0cf"/><path d="M39 63 73 27 58 55Z" fill="#ffdb81"/>
    </g>
    <g v-else-if="icon==='letter'||icon==='ticket'" transform="rotate(-15 40 40)">
      <rect x="7" y="17" width="66" height="46" rx="3" fill="#ffcf82"/>
      <path v-if="icon==='letter'" d="M8 17 40 45 72 17Z" fill="#ffebbc"/><path v-else d="M22 21v39M29 28H63M29 38H49M29 48H56" stroke="#ba6929" stroke-dasharray="4 3"/>
      <circle cx="40" cy="43" r="9" fill="#c54b2e"/>
    </g>
    <g v-else-if="icon==='pencil'||icon==='lens'" transform="rotate(38 40 40)">
      <path v-if="icon==='pencil'" d="M30 8H50V54L40 74 30 54Z" fill="#ffa646"/>
      <path v-else d="M22 8H58L52 38H47V58H44V71H36V58H33V38H28Z" fill="#42758e"/>
      <path d="M29 14h22M30 22H50M32 52h16M37 28V48" stroke-width="4"/>
    </g>
    <path v-else-if="icon==='star'" d="M39 4 50 27 75 31 57 49 61 74 39 61 16 74 21 49 4 31 29 27Z" fill="#ffc242" stroke="#fff" stroke-width="3"/>
    <g v-else-if="icon==='rain'" stroke="#dcfffe">
      <path d="M40 10v52q-6 16-13 0" stroke-width="4"/><path d="M6 42Q40-11 74 42Q62 37 55 42Q40 36 25 42Q19 38 6 42Z" fill="#ed372a"/>
      <path d="M25 42Q40-10 55 42" fill="#f58443"/><path d="M12 49l-3 6m56-3-3 6"/>
    </g>
    <g v-else-if="icon==='leaf'||icon==='beans'">
      <path d="M13 57Q-3 13 68 8Q74 62 23 64Z" :fill="icon==='leaf'?'#65c05a':'#905138'"/>
      <path d="M8 71 22 56Q27 37 46 36L64 12" stroke-width="4"/>
    </g>
    <g v-else-if="icon==='key'||icon==='note'" stroke="#fff" stroke-width="3">
      <g v-if="icon==='key'" transform="rotate(-10 40 40)">
        <path d="M16 19L5 54Q1 68 14 68H66Q79 68 75 54L64 19Z" fill="#3360c9"/>
        <rect x="13" y="10" width="54" height="43" rx="9" fill="#78bcff"/>
        <path d="M23 31H49L40 22M49 31L40 40M56 21V41" stroke-width="4"/>
      </g>
      <path v-else d="M36 23 59 17V46Q50 63 41 50Q40 42 54 41V30L35 35V55Q26 70 16 57Q16 47 30 48V24Z" fill="#ff9c45"/>
    </g>
    <g v-else-if="icon==='sand'" transform="rotate(14 40 40)">
      <path d="M15 9Q18 31 38 40Q18 49 15 71H65Q62 49 42 40Q62 31 65 9Z" fill="#aa405d"/>
      <path d="M25 22H55L40 37ZM40 44V51M23 66H57L40 56Z" fill="#ffca57"/><path d="M13 9h54M13 71h54" stroke-width="5"/>
    </g>
    <g v-else>
      <rect x="6" y="12" width="68" height="56" rx="7" fill="#4a1655"/><path d="M6 29H74M6 51H74"/>
      <g v-for="i in 3" :key="i"><ellipse :cx="7+i*13" cy="29" rx="6" ry="11" fill="#fa6d9d"/><ellipse :cx="73-i*13" cy="51" rx="6" ry="11" fill="#49bef4"/></g>
    </g>
    <path d="M9 4Q10 13 17 13Q9 14 9 22Q8 14 1 13Q8 12 9 4" stroke="none" fill="#fff"/>
  </svg>
</template>
