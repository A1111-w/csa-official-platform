<script>
// This studio retains the association’s original Vue render function.
import {
  openBlock,
  withDirectives,
  watch,
  renderList,
  onBeforeUnmount,
  createElementVNode,
  createElementBlock,
  createTextVNode,
  computed,
  defineComponent,
  createCommentVNode,
  Fragment,
} from 'vue'
import { ref, normalizeClass, toDisplayString, unref } from 'vue'
import { vModelText } from 'vue'
import { audioBus, useKeepsake } from './context'
import { useDownload, saveFile } from './souvenir'
var setting_v = 22050
function y(e, t) {
  let n = Math.round((240 * setting_v) / t),
    r = new Float32Array(n),
    i = 2703,
    a = 0
  for (let t = 0; t < 8; t++) {
    let o = Math.round((t * n) / 8),
      s = e.map(e => !!(e & (1 << t)))
    if (s.some(Boolean))
      for (let e = 0; e < setting_v * 0.32; e++) {
        let t = e / setting_v
        i = (1664525 * i + 1013904223) >>> 0
        let c = i / 2147483648 - 1,
          l = 0
        if (s[0]) {
          l += 0.67 * Math.sin(2 * Math.PI * (48 * t + 2.35 * (1 - Math.exp(-42 * t)))) * Math.exp(-16 * t)
        }
        if (s[1]) {
          l += (0.35 * c + 0.2 * Math.sin(2 * Math.PI * 185 * t)) * Math.exp(-24 * t)
        }
        if (s[2]) {
          l += 0.14 * (c - a) * Math.exp(-54 * t)
        }
        a = c
        let u = (o + e) % n
        r[u] += l * Math.min(1, t * 1300) * Math.min(1, (0.32 - t) * 120)
      }
  }
  return r.map(e => Math.tanh(e))
}
function b(e) {
  let t = new DataView(new ArrayBuffer(44 + e.length * 2)),
    n = (e, n) => Array.from(n).forEach((n, r) => t.setUint8(e + r, n.charCodeAt(0)))
  return (
    n(0, 'RIFF'),
    t.setUint32(4, t.byteLength - 8, true),
    n(8, 'WAVEfmt '),
    t.setUint32(16, 16, true),
    t.setUint16(20, 1, true),
    t.setUint16(22, 1, true),
    t.setUint32(24, setting_v, true),
    t.setUint32(28, setting_v * 2, true),
    t.setUint16(32, 2, true),
    t.setUint16(34, 16, true),
    n(36, 'data'),
    t.setUint32(40, e.length * 2, true),
    e.forEach((e, n) => t.setInt16(44 + 2 * n, Math.round(e * 32767), true)),
    new Blob([t.buffer], {
      type: 'audio/wav',
    })
  )
}
var attrs_studio_x = {
    class: 'studio',
  },
  attrs_machine_S = {
    class: 'machine',
  },
  attrs_bank_ie = {
    class: 'bank',
  },
  fields_ae = ['onClick'],
  fields_oe = ['disabled'],
  attrs_pads_se = {
    class: 'pads',
  },
  fields_ce = ['data-row', 'aria-label', 'aria-pressed', 'onClick'],
  attrs_transport_le = {
    class: 'transport',
  },
  fields_ue = ['disabled'],
  setting_de = {
    key: 0,
    'aria-hidden': 'true',
  },
  setting_fe = {
    key: 1,
    width: '16',
    height: '16',
    viewBox: '0 0 16 16',
    'aria-hidden': 'true',
  },
  fields_pe = ['disabled'],
  attrs_measure_me = {
    key: 0,
    class: 'measure',
    role: 'status',
  },
  setting_he = {
    role: 'status',
  },
  BeatDeck = defineComponent({
    __name: 'BeatDeck',
    setup() {
      let { collect, still, away } = useKeepsake(),
        { download, notice } = useDownload(),
        D = [
          {
            title: '踩着影子走',
            tracks: [17, 68, 170],
            speed: 92,
          },
          {
            title: '赶末班车',
            tracks: [41, 68, 255],
            speed: 128,
          },
          {
            title: '偷半拍的猫',
            tracks: [73, 132, 106],
            speed: 78,
          },
        ],
        O = ['底鼓', '军鼓', '踩镲'],
        k = ref(D[0].speed),
        A = ref([...D[0].tracks]),
        j = computed(() => A.value.every(e => !e)),
        M = ref(false),
        N = ref(false),
        P = ref(-1),
        F = ref(-1),
        I = computed(() => (F.value >= 0 ? F.value : P.value)),
        L = computed(() => O.filter((e, t) => A.value[t] & (1 << F.value)))
      function R() {
        Y()
        F.value = (F.value + 1) % 8
        notice.value = z.value = ''
      }
      let z = ref(''),
        B,
        V,
        H,
        U = 0,
        W = 0,
        G = 0,
        K,
        q = '',
        J = 0
      function ge() {
        K &&= (K.pause(), K.removeAttribute('src'), K.load(), undefined)
        if (q) {
          URL.revokeObjectURL(q)
        }
        q = ''
      }
      function Y() {
        audioBus.release(Y)
        G++
        clearTimeout(J)
        ge()
        N.value = M.value = false
        cancelAnimationFrame(W)
        P.value = -1
        V &&= (V.stop(), V.disconnect(), undefined)
        if (B) {
          B.close()
          B = undefined
          H = undefined
        }
      }
      function X() {
        if (!M.value || still.value) return
        let e = K?.currentTime ?? (B ? B.currentTime - U : 0)
        P.value = Math.floor((e * k.value) / 30) % 8
        W = requestAnimationFrame(X)
      }
      function Z() {
        if (((notice.value = ''), j.value)) {
          Y()
          return
        }
        if (K) {
          Y()
          $()
          return
        }
        if (!B || !H || !M.value) return
        let e = V?.buffer ? ((B.currentTime - U) / V.buffer.duration) % 1 : 0,
          t = y(A.value, k.value),
          n = B.createBuffer(1, t.length, setting_v)
        n.getChannelData(0).set(t)
        let r = B.createBufferSource()
        r.buffer = n
        r.loop = true
        r.connect(H)
        let i = e * n.duration
        U = B.currentTime - i
        r.start(0, i)
        V?.stop()
        V?.disconnect()
        V = r
      }
      function Q(e) {
        if (e === G) {
          Y()
          F.value = 0
          z.value = '浏览器无法播放声音。可逐拍读谱，或下载 WAV 再听。'
        }
      }
      async function $() {
        audioBus.claim(Y)
        F.value = -1
        let e = ++G
        N.value = true
        z.value = ''
        J = window.setTimeout(() => Q(e), 5e3)
        try {
          if (
            (typeof AudioContext > 'u'
              ? ((q = URL.createObjectURL(b(y(A.value, k.value)))),
                (K = new Audio(q)),
                (K.loop = true),
                (K.volume = 0.44),
                await K.play())
              : (B ||
                  ((B = new AudioContext()),
                  (H = B.createGain()),
                  (H.gain.value = 0.44),
                  H.connect(B.destination)),
                await B.resume()),
            e !== G)
          )
            return
          if (away.value) {
            Y()
            return
          }
          clearTimeout(J)
          M.value = true
          if (!K) {
            Z()
          }
          X()
          collect()
        } catch {
          Q(e)
        } finally {
          if (e === G) {
            N.value = false
          }
        }
      }
      function _e(e) {
        A.value = [...D[e].tracks]
        k.value = D[e].speed
        collect()
      }
      function ve(e, t) {
        A.value[e] ^= 1 << t
        if (F.value >= 0) {
          F.value = t
        }
        collect()
      }
      function ye() {
        download(() => {
          z.value = ''
          saveFile(b(y(A.value, k.value)), '嘉禾的鼓机-' + k.value + 'BPM.wav')
          collect()
        })
      }
      return (
        watch([A, k], Z, {
          deep: true,
        }),
        watch(away, e => {
          if (e) {
            Y()
          }
        }),
        watch(still, e => {
          if (e) {
            Y()
          }
        }),
        onBeforeUnmount(Y),
        (n, i) => (
          openBlock(),
          createElementBlock('div', attrs_studio_x, [
            createElementVNode('header', null, [
              (i[5] ||= createElementVNode(
                'div',
                null,
                [
                  createElementVNode(
                    'span',
                    {
                      class: 'mono',
                    },
                    'JIAHE \xA0 ✳ \xA0 08 STEP',
                  ),
                  createElementVNode('h2', null, '八拍鼓机'),
                ],
                -1,
              )),
              (i[6] ||= createElementVNode(
                'p',
                null,
                '我写代码时会拿空格键打节奏。直到有回交上去一个全是空格的改动。好，今天换个地方敲。',
                -1,
              )),
              createElementVNode(
                'div',
                {
                  class: normalizeClass([
                    'vinyl',
                    {
                      spinning: M.value,
                    },
                  ]),
                  'aria-hidden': 'true',
                },
                [...(i[4] ||= [createElementVNode('i', null, null, -1)])],
                2,
              ),
            ]),
            createElementVNode('div', attrs_machine_S, [
              createElementVNode('div', attrs_bank_ie, [
                (openBlock(),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(D, (e, t) =>
                    createElementVNode(
                      'button',
                      {
                        key: e.title,
                        type: 'button',
                        onClick: () => _e(t),
                      },
                      toDisplayString(e.title),
                      9,
                      fields_ae,
                    ),
                  ),
                  64,
                )),
                createElementVNode(
                  'button',
                  {
                    type: 'button',
                    class: 'erase',
                    disabled: j.value,
                    onClick: (i[0] ||= () => (A.value = [0, 0, 0])),
                  },
                  '清空鼓点',
                  8,
                  fields_oe,
                ),
              ]),
              createElementVNode('div', attrs_pads_se, [
                (i[8] ||= createElementVNode('span', null, null, -1)),
                (openBlock(),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(8, e =>
                    createElementVNode(
                      'b',
                      {
                        key: e,
                        class: normalizeClass({
                          beat: I.value === e - 1,
                        }),
                      },
                      toDisplayString(e),
                      3,
                    ),
                  ),
                  64,
                )),
                (openBlock(),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(
                    O,
                    (t, n) => (
                      openBlock(),
                      createElementBlock(
                        Fragment,
                        {
                          key: t,
                        },
                        [
                          createElementVNode('span', null, toDisplayString(t), 1),
                          (openBlock(),
                          createElementBlock(
                            Fragment,
                            null,
                            renderList(8, e =>
                              createElementVNode(
                                'button',
                                {
                                  key: e,
                                  type: 'button',
                                  'data-row': n,
                                  'aria-label': t + ' 第 ' + e + ' 拍',
                                  'aria-pressed': !!(A.value[n] & (1 << (e - 1))),
                                  class: normalizeClass({
                                    beat: I.value === e - 1,
                                  }),
                                  onClick: () => ve(n, e - 1),
                                },
                                [...(i[7] ||= [createElementVNode('i', null, null, -1)])],
                                10,
                                fields_ce,
                              ),
                            ),
                            64,
                          )),
                        ],
                        64,
                      )
                    ),
                  ),
                  64,
                )),
              ]),
              createElementVNode('div', attrs_transport_le, [
                createElementVNode(
                  'button',
                  {
                    type: 'button',
                    class: 'start',
                    disabled: N.value || j.value,
                    onClick: (i[1] ||= () => (M.value ? Y() : $())),
                  },
                  [
                    M.value
                      ? (openBlock(), createElementBlock('i', setting_de))
                      : (openBlock(),
                        createElementBlock('svg', setting_fe, [
                          ...(i[9] ||= [
                            createElementVNode(
                              'path',
                              {
                                d: 'M3 1 15 8 3 15Z',
                                fill: 'currentColor',
                              },
                              null,
                              -1,
                            ),
                          ]),
                        ])),
                    createTextVNode(' ' + toDisplayString(M.value ? '停止' : '试听'), 1),
                  ],
                  8,
                  fields_ue,
                ),
                createElementVNode('label', null, [
                  createElementVNode('span', null, [
                    createTextVNode(toDisplayString(k.value) + ' ', 1),
                    (i[10] ||= createElementVNode('small', null, 'BPM', -1)),
                  ]),
                  withDirectives(
                    createElementVNode(
                      'input',
                      {
                        'onUpdate:modelValue': (i[2] ||= e => (k.value = e)),
                        'aria-label': '每分钟拍数',
                        type: 'range',
                        min: '60',
                        max: '160',
                        step: '1',
                      },
                      null,
                      512,
                    ),
                    [
                      [
                        vModelText,
                        k.value,
                        undefined,
                        {
                          number: true,
                        },
                      ],
                    ],
                  ),
                ]),
                createElementVNode(
                  'button',
                  {
                    type: 'button',
                    class: 'read',
                    onClick: R,
                  },
                  toDisplayString(F.value < 0 ? '逐拍读谱' : '下一拍'),
                  1,
                ),
                createElementVNode(
                  'button',
                  {
                    type: 'button',
                    class: 'wav',
                    disabled: j.value,
                    onClick: ye,
                  },
                  '下载 WAV ↓',
                  8,
                  fields_pe,
                ),
              ]),
              F.value >= 0
                ? (openBlock(),
                  createElementBlock('div', attrs_measure_me, [
                    createElementVNode('b', null, '第 ' + toDisplayString(F.value + 1) + ' 拍', 1),
                    createElementVNode(
                      'span',
                      null,
                      toDisplayString(L.value.join(' ＋ ') || '休止，这一拍留空。'),
                      1,
                    ),
                    createElementVNode(
                      'button',
                      {
                        type: 'button',
                        onClick: (i[3] ||= () => {
                          F.value = -1
                          z.value = ''
                        }),
                      },
                      '收起读谱',
                    ),
                  ]))
                : createCommentVNode('', true),
            ]),
            createElementVNode(
              'footer',
              setting_he,
              toDisplayString(
                z.value ||
                  unref(notice) ||
                  (j.value
                    ? '还没有声音，先点亮一个方格。'
                    : '每格是一个八分音符。试着关掉几下踩镲，听听留白。'),
              ),
              1,
            ),
          ])
        )
      )
    },
  })
export default BeatDeck
</script>

<style scoped>
.studio {
  color: #122253;
  background:
    repeating-linear-gradient(135deg, #3264be09 0 2px, #0000 2px 7px),
    linear-gradient(125deg, #e0edff, #b4d7fa);
  padding: clamp(2rem, 3.7cqw, 3.5rem) max(6%, 50% - 32rem);
}
header,
.bank,
.transport,
.transport label {
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  display: flex;
}
header {
  justify-content: space-between;
  padding-bottom: 1.3rem;
}
.mono {
  letter-spacing: 0.15em;
  color: #284199;
  font: 800 0.84rem monospace;
}
h2 {
  letter-spacing: -0.025em;
  margin-top: 0.35rem;
  font-weight: 900;
}
header p {
  width: 48%;
  font-weight: 500;
}
.vinyl {
  aspect-ratio: 1;
  background: conic-gradient(#181829, #494565, #151528 25%, #121325 50%, #585575, #111322 75%, #181829);
  border-radius: 50%;
  place-items: center;
  width: 6.5rem;
  display: grid;
  box-shadow: 4px 6px #4269ae44;
}
.vinyl i {
  aspect-ratio: 1;
  background: radial-gradient(#cbe1ff 0 13%, #0000 15%), linear-gradient(#ff7958 45%, #ffd88a 45%);
  border-radius: 50%;
  outline: 0.5rem double #ccccff47;
  width: 45%;
}
.spinning {
  animation: 3s linear infinite lp-dd4e22f5;
}
@keyframes lp-dd4e22f5 {
  to {
    rotate: 360deg;
  }
}
.machine {
  color: #f1f6ff;
  background: #25345d;
  border: 2px solid #152344;
  border-radius: 1.35rem;
  padding: clamp(0.84rem, 2.6cqw, 2.1rem);
  box-shadow:
    inset 0 3px #7586af,
    0 7px #131f3b,
    0 16px 28px #11285044;
}
.bank {
  gap: 0.55rem;
}
.bank button,
.wav,
.read {
  border: 1px solid #8e9bc0;
  border-radius: 0.45rem;
  padding: 0.42rem 0.8rem;
  font-size: 0.9rem;
}
.bank .erase {
  border-color: #0000;
  margin-left: auto;
}
.bank button:hover,
.wav:hover {
  background: #384e80;
}
.pads {
  grid-template-columns: 3.25rem repeat(8, minmax(0, 1fr));
  align-items: center;
  gap: clamp(0.3rem, 0.84cqw, 0.75rem);
  margin: 0.9rem 0 1.65rem;
  display: grid;
}
.pads b {
  text-align: center;
  color: #b9c9ea;
  padding: 0.35rem;
  font: 700 0.93rem monospace;
}
.pads span {
  font-weight: 700;
}
.pads button {
  color: #7087ab;
  background: #101c38;
  border: 1px solid #4f6895;
  border-radius: 0.5rem;
  height: clamp(2.8rem, 4.6cqw, 4rem);
  padding: 0;
  box-shadow: 0 4px #0c142e;
}
.pads button[aria-pressed="true"] {
  color: #572728;
  background: #ff9974;
  border-color: #ffbf9d;
  box-shadow:
    0 4px #b85e55,
    inset 0 2px #ffd29c;
}
.pads [data-row="1"][aria-pressed="true"] {
  color: #123854;
  background: #69e4df;
  border-color: #81faff;
  box-shadow:
    0 4px #2b898f,
    inset 0 2px #aef8f9;
}
.pads [data-row="2"][aria-pressed="true"] {
  color: #593b12;
  background: #ffdb73;
  border-color: #ffe6a9;
  box-shadow:
    0 4px #b48642,
    inset 0 2px #fff1ba;
}
.pads button i {
  aspect-ratio: 1;
  background: currentColor;
  border-radius: 50%;
  width: 0.47rem;
}
.pads button[aria-pressed="true"] i {
  border-radius: 0.2rem;
  width: 1rem;
  height: 3px;
}
.pads .beat {
  outline-offset: 1px;
  color: #fff;
  outline: 2px solid #fff;
}
.transport {
  justify-content: space-between;
}
.start {
  color: #172551;
  background: #e1f0ff;
  border: 0;
  border-radius: 2rem;
  padding-inline: 1.6rem;
  font-weight: 800;
}
.start i {
  background: currentColor;
  width: 0.85rem;
  height: 0.85rem;
}
.measure {
  border-top: 1px solid #bcc9f044;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  margin-top: 1rem;
  padding-top: 0.75rem;
  font-size: 0.9rem;
  display: flex;
}
.measure b {
  color: #ffdb73;
}
.measure button {
  border: 0;
  margin-left: auto;
}
.transport label {
  flex-wrap: nowrap;
  flex: 11rem;
}
.transport label span {
  white-space: nowrap;
  min-width: 5.1rem;
  font: 700 1.2rem monospace;
}
.transport label small {
  color: #bbcdec;
  font-size: 0.8rem;
}
.transport input[type="range"] {
  accent-color: #ffad82;
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: 1;
  min-width: 0;
  padding: 0;
}
footer {
  margin-top: 1.55rem;
  font-size: 0.93rem;
}
@container atelier (width<=46rem) {
  .studio {
    padding-inline: 4%;
  }
  header p {
    order: 3;
    width: 100%;
  }
  .vinyl {
    width: 4.6rem;
  }
  .transport label {
    flex-basis: 100%;
    order: -1;
  }
  .read,
  .wav,
  .start {
    padding: 0.45rem 0.72rem;
    font-size: 0.87rem;
  }
  .transport,
  .bank {
    gap: 0.5rem;
  }
  .bank button {
    flex: auto;
    padding: 0.35rem 0.5rem;
    font-size: 0.8rem;
  }
  .pads {
    grid-template-columns: 2rem repeat(8, minmax(0, 1fr));
    gap: 0.5rem 0.22rem;
  }
  .pads span {
    font-size: 0.78rem;
  }
  .pads button {
    border-radius: 0.28rem;
  }
  .pads b {
    padding: 0.2rem;
    font-size: 0.8rem;
  }
  .pads .beat {
    outline-width: 1px;
  }
}
@container atelier (width<=25rem) {
  .pads {
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
  .pads span {
    grid-column: 1/-1;
  }
  .pads span:first-child {
    display: none;
  }
  .transport {
    gap: 0.3rem;
  }
  .start,
  .read,
  .wav {
    flex: auto;
    padding-inline: 0.38rem;
    font-size: 0.79rem;
  }
}
</style>
