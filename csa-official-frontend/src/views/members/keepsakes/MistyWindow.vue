<script>
// This studio retains the association’s original Vue render function.
import {
  openBlock,
  renderList,
  createElementVNode,
  createElementBlock,
  computed,
  defineComponent,
  Fragment,
  onMounted,
} from 'vue'
import { ref, normalizeClass, toDisplayString, isRef } from 'vue'
import { useKeepsake } from './context'
var attrs_veranda_h = {
    class: 'veranda',
  },
  attrs_tale_g = {
    class: 'tale',
  },
  attrs_cloth__ = {
    class: 'cloth',
  },
  fields_v = ['disabled'],
  attrs_answer_y = {
    role: 'status',
    class: 'answer',
  },
  attrs_sill_b = {
    class: 'sill',
  },
  attrs_pane_x = {
    class: 'pane',
  },
  setting_S = {
    viewBox: '0 0 600 332',
    'aria-hidden': 'true',
  },
  fields_C = ['transform'],
  fields_w = ['y', 'fill'],
  fields_T = ['transform'],
  attrs_shower_E = {
    class: 'shower',
    stroke: '#fff',
    opacity: '.38',
  },
  fields_D = ['d'],
  fields_O = ['transform'],
  MistyWindow = defineComponent({
    __name: 'MistyWindow',
    setup() {
      let { collect } = useKeepsake(),
        k = ref(),
        A = ref(false),
        j = ref(0),
        M = ref(0),
        N = [411, 165, 295],
        P = computed(() => N[M.value]),
        F = new Set(),
        I,
        L,
        R = null
      function z() {
        I = undefined
        L = undefined
        F.clear()
        j.value = 0
        A.value = false
        let e = R
        if (!e) return
        e.globalCompositeOperation = 'source-over'
        e.clearRect(0, 0, 600, 332)
        let t = e.createLinearGradient(0, 0, 60, 332)
        t.addColorStop(0, '#79aeb5e0')
        t.addColorStop(0.62, '#dce5dcec')
        t.addColorStop(1, '#82b0bdf7')
        e.fillStyle = t
        e.fillRect(0, 0, 600, 332)
        for (let t = 0; t < 1400; t++) {
          let n = Math.random() * 600,
            r = Math.random() * 332,
            i = Math.random() ** 4 * 3.6 + 0.3
          e.fillStyle = '#30687925'
          e.beginPath()
          e.ellipse(n, r, i, i * 1.38, 0, 0, 2 * Math.PI)
          e.fill()
          e.fillStyle = '#f5ffe985'
          e.beginPath()
          e.arc(n - i * 0.27, r - i * 0.57, i * 0.49, 0, 2 * Math.PI)
          e.fill()
          if (t % 34 == 0) {
            e.fillRect(n - 1, r - 24, 1, 21)
          }
        }
        e.globalCompositeOperation = 'destination-out'
      }
      onMounted(() => {
        R = k.value?.getContext('2d') ?? null
        z()
      })
      function B() {
        M.value = (M.value + 1) % N.length
        z()
      }
      function V() {
        R?.clearRect(0, 0, 600, 332)
        j.value = 100
        A.value = true
        collect()
      }
      function H(e, t) {
        let n = R
        if (n && !A.value) {
          n.beginPath()
          n.fillStyle = '#000'
          n.arc(e, t, 42, 0, Math.PI * 2)
          n.fill()
          for (let n = 0; n < 30; n++) {
            let r = P.value - 42 + (n % 5) * 21,
              i = 178 + Math.floor(n / 5) * 17
            if (Math.hypot(r - e, i - t) < 42) {
              F.add(n)
            }
          }
          j.value = Math.min(100, Math.floor((F.size * 100) / 22))
          if (F.size >= 22) {
            V()
          }
        }
      }
      function U(e) {
        if (e.pointerId !== L || !k.value || A.value) return
        let t = k.value.getBoundingClientRect(),
          n = ((e.clientX - t.left) * 600) / t.width,
          r = ((e.clientY - t.top) * 332) / t.height,
          i = I ?? {
            x: n,
            y: r,
          },
          a = Math.max(1, Math.ceil(Math.hypot(i.x - n, i.y - r) / 10))
        for (let e = 1; e <= a; e++) H(i.x + ((n - i.x) * e) / a, i.y + ((r - i.y) * e) / a)
        I = {
          x: n,
          y: r,
        }
      }
      function W(e) {
        if (e.isPrimary && e.button === 0 && !A.value) {
          k.value?.setPointerCapture(e.pointerId)
          L = e.pointerId
          I = undefined
          U(e)
        }
      }
      return (ctx, cache) => (
        openBlock(),
        createElementBlock('div', attrs_veranda_h, [
          createElementVNode('div', attrs_tale_g, [
            (cache[1] ||= createElementVNode(
              'div',
              {
                class: 'date',
              },
              '小雨 \xA0 / \xA0 晚课散场',
              -1,
            )),
            (cache[2] ||= createElementVNode('h2', null, '雨窗寻猫', -1)),
            (cache[3] ||= createElementVNode(
              'p',
              null,
              '我一般从南门回去。多绕一站，有家店门口的橘猫会假装没看见我，再悄悄挪过来一厘米。',
              -1,
            )),
            (cache[4] ||= createElementVNode(
              'p',
              null,
              '用手指或鼠标擦一擦起雾的窗。它今天躲哪儿了？',
              -1,
            )),
            createElementVNode('div', attrs_cloth__, [
              createElementVNode(
                'button',
                {
                  type: 'button',
                  onClick: B,
                },
                '再起一层雾',
              ),
              createElementVNode(
                'button',
                {
                  type: 'button',
                  disabled: A.value,
                  onClick: V,
                },
                '用袖子擦一擦',
                8,
                fields_v,
              ),
            ]),
            createElementVNode(
              'div',
              attrs_answer_y,
              toDisplayString(
                A.value
                  ? '找到啦！这次它挪了整整两厘米。'
                  : j.value
                    ? '看见一点了，再往旁边擦擦。'
                    : '提示：窗台上有两只尖耳朵。',
              ),
              1,
            ),
          ]),
          createElementVNode('div', attrs_sill_b, [
            createElementVNode('div', attrs_pane_x, [
              (openBlock(),
              createElementBlock('svg', setting_S, [
                (cache[7] ||= createElementVNode(Fragment, null, [
                  createElementVNode('defs', null, [
                    createElementVNode(
                      'linearGradient',
                      {
                        id: 'wet-air',
                        x2: '0',
                        y2: '1',
                      },
                      [
                        createElementVNode(
                          'stop',
                          {
                            'stop-color': '#175160',
                          },
                          null,
                        ),
                        createElementVNode(
                          'stop',
                          {
                            offset: '.7',
                            'stop-color': '#84bec1',
                          },
                          null,
                        ),
                        createElementVNode(
                          'stop',
                          {
                            offset: '1',
                            'stop-color': '#fde1ae',
                          },
                          null,
                        ),
                      ],
                    ),
                    createElementVNode(
                      'radialGradient',
                      {
                        id: 'wet-lamp',
                      },
                      [
                        createElementVNode(
                          'stop',
                          {
                            'stop-color': '#fff5b3',
                          },
                          null,
                        ),
                        createElementVNode(
                          'stop',
                          {
                            offset: '1',
                            'stop-color': '#faca72',
                            'stop-opacity': '0',
                          },
                          null,
                        ),
                      ],
                    ),
                  ]),
                  createElementVNode(
                    'rect',
                    {
                      width: '600',
                      height: '332',
                      fill: 'url(#wet-air)',
                    },
                    null,
                  ),
                  createElementVNode(
                    'path',
                    {
                      d: 'M0 157Q101 76 184 138T332 104T492 129L600 78V281H0Z',
                      fill: '#286174',
                    },
                    null,
                  ),
                  createElementVNode(
                    'path',
                    {
                      d: 'M0 176h49v-36h73v33h40v-23h43v69h94v-40h82v-38h115v46h50v-68h54v193H0Z',
                      fill: '#183f50',
                    },
                    null,
                  ),
                ])),
                (openBlock(),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(19, i =>
                    createElementVNode(
                      'g',
                      {
                        key: i,
                        transform: 'translate(' + (i * 34 - 25) + ' 197)',
                      },
                      [
                        (openBlock(),
                        createElementBlock(
                          Fragment,
                          null,
                          renderList(3, e =>
                            createElementVNode(
                              'rect',
                              {
                                key: e,
                                y: e * 19,
                                width: '15',
                                height: '10',
                                fill: (i * e) % 5 < 2 ? '#ffca74' : '#47909c',
                              },
                              null,
                              8,
                              fields_w,
                            ),
                          ),
                          64,
                        )),
                      ],
                      8,
                      fields_C,
                    ),
                  ),
                  64,
                )),
                (openBlock(),
                createElementBlock(
                  Fragment,
                  null,
                  renderList([68, 510], e =>
                    createElementVNode(
                      'g',
                      {
                        key: e,
                        transform: 'translate(' + e + ' 0)',
                      },
                      [
                        ...(cache[5] ||= [
                          createElementVNode(
                            'path',
                            {
                              d: 'M0 292V89q0-28 29-22',
                              fill: 'none',
                              stroke: '#173a40',
                              'stroke-width': '6',
                            },
                            null,
                            -1,
                          ),
                          createElementVNode(
                            'path',
                            {
                              d: 'M11 81q11-28 35-11l5 11Z',
                              fill: '#112d34',
                            },
                            null,
                            -1,
                          ),
                          createElementVNode(
                            'circle',
                            {
                              cx: '31',
                              cy: '89',
                              r: '72',
                              fill: 'url(#wet-lamp)',
                              opacity: '.8',
                            },
                            null,
                            -1,
                          ),
                          createElementVNode(
                            'ellipse',
                            {
                              cx: '31',
                              cy: '82',
                              rx: '15',
                              ry: '5',
                              fill: '#fffac4',
                            },
                            null,
                            -1,
                          ),
                        ]),
                      ],
                      8,
                      fields_T,
                    ),
                  ),
                  64,
                )),
                createElementVNode('g', attrs_shower_E, [
                  (openBlock(),
                  createElementBlock(
                    Fragment,
                    null,
                    renderList(89, e =>
                      createElementVNode(
                        'path',
                        {
                          key: e,
                          d: 'M' + (((e * 137) % 645) - 6) + ' ' + (((e * 131) % 371) - 58) + 'l-4 17',
                        },
                        null,
                        8,
                        fields_D,
                      ),
                    ),
                    64,
                  )),
                ]),
                (cache[8] ||= createElementVNode(
                  'path',
                  {
                    d: 'M0 275h600v57H0Z',
                    fill: '#34565a',
                  },
                  null,
                  -1,
                )),
                (cache[9] ||= createElementVNode(
                  'path',
                  {
                    d: 'M0 279h600',
                    stroke: '#e8c593',
                    'stroke-width': '4',
                  },
                  null,
                  -1,
                )),
                (cache[10] ||= createElementVNode(
                  'path',
                  {
                    d: 'M0 297h600v35H0Z',
                    fill: '#102e33',
                  },
                  null,
                  -1,
                )),
                createElementVNode(
                  'g',
                  {
                    transform: 'translate(' + P.value + ' 0)',
                  },
                  [
                    ...(cache[6] ||= [
                      createElementVNode(Fragment, null, [
                        createElementVNode(
                          'ellipse',
                          {
                            cx: '13',
                            cy: '278',
                            rx: '91',
                            ry: '9',
                            fill: '#031c2c88',
                          },
                          null,
                        ),
                        createElementVNode(
                          'g',
                          {
                            stroke: '#552f23',
                            'stroke-width': '3.1',
                            'stroke-linejoin': 'round',
                          },
                          [
                            createElementVNode(
                              'path',
                              {
                                class: 'tail',
                                d: 'M31 267Q96 288 91 245T76 220q-12 6-4 16t-44 11',
                                fill: '#e98942',
                              },
                              null,
                            ),
                            createElementVNode(
                              'path',
                              {
                                d: 'M-38 272q-10-20 1-48h74q11 28 1 48Z',
                                fill: '#ec8d46',
                              },
                              null,
                            ),
                            createElementVNode(
                              'path',
                              {
                                d: 'M-44 224q-20-10-10-38l-1-37 28 17q25-9 52 0l29-17-2 37q16 38-22 44-47 12-74-6Z',
                                fill: '#ffb45c',
                              },
                              null,
                            ),
                            createElementVNode(
                              'path',
                              {
                                d: 'm-49 162 2 19 12-9zm95 0-1 19-12-9Z',
                                fill: '#e67f64',
                                stroke: 'none',
                              },
                              null,
                            ),
                            createElementVNode(
                              'path',
                              {
                                d: 'm-15 164 5 13 4-15 6 20 9-20 1 15 9-12',
                                fill: '#c26432',
                                stroke: 'none',
                              },
                              null,
                            ),
                            createElementVNode(
                              'path',
                              {
                                d: 'M-26 226q25-52 52 0-14 19-26 34Z',
                                fill: '#fff4ce',
                                stroke: 'none',
                              },
                              null,
                            ),
                            createElementVNode(
                              'path',
                              {
                                d: 'M-5 208h10m-5 0q-2 11-9 5m9-5q2 11 9 5M-35 198q7-13 16 0m38 0q9-13 16 0m-36 75q-3-20-24-14t-16 17h36q4 1 4-3Zm3 0q3-20 24-14t16 17H6q-4 1-4-3Z',
                                'stroke-linecap': 'round',
                                fill: '#fff4ce',
                              },
                              null,
                            ),
                            createElementVNode(
                              'path',
                              {
                                d: 'm-38 207-30-6m31 13-29 7m104-14 30-6m-31 13 29 7',
                                fill: 'none',
                                stroke: '#fee5c7',
                                'stroke-width': '1.6',
                              },
                              null,
                            ),
                          ],
                        ),
                      ]),
                    ]),
                  ],
                  8,
                  fields_O,
                ),
              ])),
              createElementVNode(
                'canvas',
                {
                  ref_key: 'glass',
                  ref: k,
                  width: '600',
                  height: '332',
                  'aria-hidden': 'true',
                  class: normalizeClass({
                    clear: A.value,
                  }),
                  onPointerdown: W,
                  onPointermove: U,
                  onLostpointercapture: (cache[0] ||= () =>
                    isRef(L) ? (L.value = undefined) : (L = undefined)),
                },
                null,
                34,
              ),
            ]),
            (cache[11] ||= createElementVNode(
              'div',
              {
                class: 'ledge',
              },
              null,
              -1,
            )),
          ]),
        ])
      )
    },
  })
export default MistyWindow
</script>

<style scoped>
.veranda {
  padding: clamp(2.3rem, 5cqw, 5rem) var(--side);
  color: #e5f3e9;
  background: radial-gradient(at 69% 60%, #4f7776, #0000 64%), #0c3036;
  grid-template-columns: 0.9fr 1.35fr;
  align-items: center;
  gap: 7%;
  display: grid;
}
.pane {
  border: 10px solid #203e3e;
  border-radius: 10rem 10rem 0.15rem 0.15rem;
  position: relative;
  overflow: hidden;
  box-shadow:
    0 0 0 2px #a4beb0,
    0 0 0 7px #102c34,
    0 0 0 9px #638886,
    0 18px 28px #001f29a8;
}
.pane svg,
.pane canvas {
  width: 100%;
  display: block;
}
.pane canvas {
  touch-action: none;
  cursor: crosshair;
  height: 100%;
  position: absolute;
  inset: 0;
}
.pane canvas.clear {
  pointer-events: none;
}
.ledge {
  background: linear-gradient(#dfbd8a, #9e6d46 38%, #593b2b 46%, #37291f);
  border-radius: 0.36rem;
  width: 108%;
  height: 1.2rem;
  margin-left: -4%;
  position: relative;
  box-shadow: 0 12px 19px #06181b8c;
}
.tail {
  transform-origin: 30px 266px;
  animation: 3s ease-in-out infinite curl-b7d7b8ad;
}
@keyframes curl-b7d7b8ad {
  50% {
    rotate: -10deg;
  }
}
.shower {
  animation: 1.25s linear infinite rainfall-b7d7b8ad;
}
@keyframes rainfall-b7d7b8ad {
  0% {
    opacity: 0;
  }
  30%,
  75% {
    opacity: 0.42;
  }
  to {
    opacity: 0;
    translate: -18px 80px;
  }
}
.date,
.answer {
  color: #ffe4a5;
}
.date {
  letter-spacing: 0.21em;
  font-size: 0.92rem;
}
h2 {
  margin: 0.7rem 0 1rem;
}
p + p {
  margin: 0.78rem 0;
}
.cloth {
  flex-wrap: wrap;
  gap: 0.65rem;
  margin: 1rem 0;
  display: flex;
}
.cloth button {
  border-color: #c2d9cd;
  border-radius: 2rem;
  font-size: 0.9rem;
}
.cloth button:last-child {
  color: #183737;
  background: #f5deac;
  border-color: #f5deac;
}
.answer {
  font: 600 1rem/1.66 var(--serif);
}
@container atelier (width<=48rem) {
  .veranda {
    flex-direction: column;
    align-items: stretch;
    gap: 0.8rem;
    display: flex;
  }
  .tale {
    display: contents;
  }
  .tale :is(.date, h2, p) {
    order: -1;
    margin: 0;
  }
  .sill {
    order: -1;
    width: 96%;
    margin: 0.85rem auto 0.4rem;
  }
  .pane {
    border-width: 5px;
    border-radius: 15cqw 15cqw 0 0;
  }
  .cloth {
    gap: 0.4rem;
    margin: 0;
  }
  .cloth button {
    flex: 1 0 auto;
    padding: 0.5rem 0.55rem;
  }
}
</style>
