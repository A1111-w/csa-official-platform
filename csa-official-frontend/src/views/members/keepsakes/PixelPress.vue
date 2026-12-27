<script>
// This studio retains the association’s original Vue render function.
import {
  openBlock,
  renderList,
  createElementVNode,
  createElementBlock,
  computed,
  defineComponent,
  createCommentVNode,
  Fragment,
} from 'vue'
import { ref, toDisplayString, unref, normalizeStyle, isRef } from 'vue'
import { interpolate } from './rules'
import { useDownload, saveCanvas, surface } from './souvenir'
import { useKeepsake } from './context'
var attrs_arcade_y = {
    class: 'arcade',
  },
  attrs_cartridge_b = {
    class: 'cartridge',
  },
  setting_x = {
    viewBox: '0 0 8 8',
    'shape-rendering': 'crispEdges',
    'aria-hidden': 'true',
  },
  fields_S = ['x', 'y', 'fill'],
  attrs_monitor_C = {
    class: 'monitor',
  },
  fields_w = ['aria-label', 'title', 'aria-description', 'tabindex', 'onKeydown', 'onFocus', 'onClick'],
  attrs_palette_T = {
    class: 'palette',
  },
  attrs_swatches_E = {
    class: 'swatches',
  },
  fields_D = ['title', 'aria-label', 'aria-pressed', 'onClick'],
  setting_ee = {
    key: 0,
    width: '24',
    height: '24',
    viewBox: '0 0 24 24',
    stroke: 'white',
    fill: 'none',
    'stroke-width': '2',
    'aria-hidden': 'true',
  },
  attrs_settings_te = {
    class: 'settings',
  },
  fields_ne = ['aria-pressed'],
  fields_O = ['disabled'],
  fields_k = ['disabled'],
  fields_A = ['disabled'],
  setting_j = {
    role: 'status',
  },
  setting_M = '0000000000033000103113001111171011111110101311000003300000000000',
  PixelPress = defineComponent({
    __name: 'PixelPress',
    setup() {
      let { collect } = useKeepsake(),
        { notice, saving, download } = useDownload(),
        I = [
          ['橡皮', 'transparent'],
          ['冰蓝', '#63edff'],
          ['樱桃', '#ff74b7'],
          ['蛋黄', '#ffe37c'],
          ['雪白', '#fff8f4'],
          ['薄荷', '#62efb1'],
          ['葡萄', '#a58aff'],
          ['墨黑', '#14102e'],
        ],
        L = Array.from(
          {
            length: 8,
          },
          (e, t) =>
            Array.from(
              {
                length: 8,
              },
              (e, n) => t * 8 + n,
            ),
        ),
        R = [...setting_M].map(Number),
        z = ref([...R]),
        B = ref(2),
        V = ref(false),
        H = ref([]),
        U = ref(),
        W = ref(0)
      function G(e, t) {
        let n = {
          ArrowUp: t >= 8 ? t - 8 : t,
          ArrowDown: t < 56 ? t + 8 : t,
          ArrowLeft: t % 8 ? t - 1 : t,
          ArrowRight: t % 8 == 7 ? t : t + 1,
          Home: e.ctrlKey ? 0 : t - (t % 8),
          End: e.ctrlKey ? 63 : t - (t % 8) + 7,
        }
        if (!Object.hasOwn(n, e.key)) return
        e.preventDefault()
        W.value = n[e.key]
        let r = U.value?.querySelectorAll('button')[W.value]
        if (r instanceof HTMLButtonElement) {
          r.focus()
        }
      }
      let K = computed(() => z.value.some(Boolean)),
        q,
        J = false,
        Y = -1
      function X() {
        if (H.value.length === 32) {
          H.value.shift()
        }
        H.value.push([...z.value])
        notice.value = ''
      }
      function Z(e) {
        let t = interpolate(Y < 0 ? e : Y, e)
        for (let e of t) {
          let t = V.value ? [e, e + 7 - (e % 8) * 2] : [e]
          for (let e of t) {
            if (z.value[e] !== B.value) {
              if (!J) {
                X()
              }
              J = true
              z.value[e] = B.value
            }
          }
        }
        if (J) {
          collect()
        }
        Y = e
      }
      function Q(e) {
        if (!U.value || q !== e.pointerId) return
        let t = U.value.getBoundingClientRect(),
          n = Math.floor((8 * (e.clientX - t.left)) / t.width),
          r = Math.floor((8 * (e.clientY - t.top)) / t.height)
        if (n < 0 || r < 0 || n > 7 || r > 7) {
          Y = -1
        } else {
          Z(n + r * 8)
        }
      }
      function re(e) {
        if (e.isPrimary && e.button === 0) {
          q = e.pointerId
          J = false
          Y = -1
          U.value?.setPointerCapture(q)
          Q(e)
        }
      }
      function ie(e, t) {
        if (!t.detail) {
          Y = -1
          J = false
          Z(e)
        }
      }
      function $(e) {
        if (!z.value.every((t, n) => t === e[n])) {
          X()
          z.value = e
        }
      }
      function ae() {
        download(async () => {
          let e = surface(512, 512)
          z.value.forEach((t, n) => {
            if (t) {
              e.fillStyle = I[t][1]
              e.fillRect((n % 8) * 64, Math.floor(n / 8) * 64, 64, 64)
            }
          })
          await saveCanvas(e, '思源的像素小铺')
        })
      }
      return (ctx, cache) => (
        openBlock(),
        createElementBlock('div', attrs_arcade_y, [
          createElementVNode('header', null, [
            (cache[6] ||= createElementVNode('span', null, 'SIYUAN \xA0 / \xA0 SPRITE 08', -1)),
            (cache[7] ||= createElementVNode('h2', null, '像素小铺', -1)),
            (cache[8] ||= createElementVNode(
              'p',
              null,
              '拿两颗珠子当眼睛，我能给一切东西加张脸。给这条鱼改个皮肤？画成别的也行，反正它游不出去。',
              -1,
            )),
            createElementVNode('div', attrs_cartridge_b, [
              (openBlock(),
              createElementBlock('svg', setting_x, [
                (openBlock(true),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(
                    z.value,
                    (t, n) => (
                      openBlock(),
                      createElementBlock(
                        'rect',
                        {
                          key: n,
                          x: n % 8,
                          y: Math.floor(n / 8),
                          width: '1',
                          height: '1',
                          fill: I[t][1],
                        },
                        null,
                        8,
                        fields_S,
                      )
                    ),
                  ),
                  128,
                )),
              ])),
              (cache[5] ||= createElementVNode(
                'div',
                null,
                [
                  createElementVNode('b', null, '小图预览'),
                  createElementVNode('span', null, '8 × 8 \xA0 / \xA0 透明底'),
                ],
                -1,
              )),
            ]),
          ]),
          createElementVNode('div', attrs_monitor_C, [
            createElementVNode(
              'div',
              {
                ref_key: 'board',
                ref: U,
                class: 'bitmap',
                role: 'grid',
                'aria-label': '八行八列像素画布',
                'aria-describedby': 'paint-help',
                onPointerdown: re,
                onPointermove: Q,
                onLostpointercapture: (cache[0] ||= () =>
                  isRef(q) ? (q.value = undefined) : (q = undefined)),
              },
              [
                (openBlock(true),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(
                    unref(L),
                    (i, a) => (
                      openBlock(),
                      createElementBlock(
                        'div',
                        {
                          key: a,
                          class: 'pixel-row',
                          role: 'row',
                        },
                        [
                          (openBlock(true),
                          createElementBlock(
                            Fragment,
                            null,
                            renderList(
                              i,
                              t => (
                                openBlock(),
                                createElementBlock(
                                  'div',
                                  {
                                    key: t,
                                    role: 'gridcell',
                                  },
                                  [
                                    createElementVNode(
                                      'button',
                                      {
                                        type: 'button',
                                        style: normalizeStyle({
                                          backgroundColor: I[z.value[t]][1],
                                        }),
                                        'aria-label': '像素 ' + (a + 1) + ' 行 ' + ((t % 8) + 1) + ' 列',
                                        title: z.value[t] ? I[z.value[t]][0] : '透明',
                                        'aria-description': z.value[t] ? I[z.value[t]][0] : '透明',
                                        tabindex: W.value === t ? 0 : -1,
                                        onKeydown: e => G(e, t),
                                        onFocus: () => (W.value = t),
                                        onClick: e => ie(t, e),
                                      },
                                      null,
                                      44,
                                      fields_w,
                                    ),
                                  ],
                                )
                              ),
                            ),
                            128,
                          )),
                        ],
                      )
                    ),
                  ),
                  128,
                )),
              ],
              544,
            ),
          ]),
          createElementVNode('div', attrs_palette_T, [
            createElementVNode('strong', null, '画笔 / ' + toDisplayString(I[B.value][0]), 1),
            createElementVNode('div', attrs_swatches_E, [
              (openBlock(),
              createElementBlock(
                Fragment,
                null,
                renderList(I, ([t, i], s) =>
                  createElementVNode(
                    'button',
                    {
                      key: t,
                      type: 'button',
                      style: normalizeStyle({
                        backgroundColor: i,
                      }),
                      title: t,
                      'aria-label': t,
                      'aria-pressed': B.value === s,
                      onClick: () => (B.value = s),
                    },
                    [
                      s
                        ? createCommentVNode('', true)
                        : (openBlock(),
                          createElementBlock('svg', setting_ee, [
                            ...(cache[9] ||= [
                              createElementVNode(
                                'path',
                                {
                                  d: 'm3 14 12-12 7 7-11 12H9Zm5-5 8 7m-5 5h11',
                                },
                                null,
                                -1,
                              ),
                            ]),
                          ])),
                    ],
                    12,
                    fields_D,
                  ),
                ),
                64,
              )),
            ]),
            createElementVNode('div', attrs_settings_te, [
              createElementVNode(
                'button',
                {
                  type: 'button',
                  'aria-pressed': V.value,
                  onClick: (cache[1] ||= () => (V.value = !V.value)),
                },
                '左右镜像 ' + toDisplayString(V.value ? '开' : '关'),
                9,
                fields_ne,
              ),
              createElementVNode(
                'button',
                {
                  type: 'button',
                  disabled: !H.value.length,
                  onClick: (cache[2] ||= () => {
                    z.value = H.value.pop()
                    notice.value = ''
                  }),
                },
                '撤销上笔',
                8,
                fields_O,
              ),
              createElementVNode(
                'button',
                {
                  type: 'button',
                  onClick: (cache[3] ||= () => $([...unref(R)])),
                },
                '还原小鱼',
              ),
              createElementVNode(
                'button',
                {
                  type: 'button',
                  disabled: !K.value,
                  onClick: (cache[4] ||= () => $(Array(64).fill(0))),
                },
                '清屏',
                8,
                fields_k,
              ),
            ]),
            createElementVNode(
              'button',
              {
                type: 'button',
                class: 'save',
                disabled: !K.value || unref(saving),
                onClick: ae,
              },
              '保存 PNG ↓',
              8,
              fields_A,
            ),
            createElementVNode(
              'p',
              setting_j,
              toDisplayString(unref(notice) || '选色后点按或连着涂，松手算一笔。'),
              1,
            ),
            (cache[10] ||= createElementVNode(
              'p',
              {
                id: 'paint-help',
              },
              '也能用方向键移动，空格上色。',
              -1,
            )),
          ]),
        ])
      )
    },
  })
export default PixelPress
</script>

<style scoped>
.arcade {
  padding: clamp(2.3rem, 5cqw, 5rem) var(--side);
  color: #fff2fc;
  background:
    linear-gradient(135deg, #37276155, #0000), repeating-linear-gradient(#762b9960 0 1px, #0000 1px 3px),
    #180e33;
  grid-template-columns: 1fr 1.25fr 0.96fr;
  align-items: center;
  gap: 5%;
  display: grid;
}
header > span {
  color: #6bf4fb;
  letter-spacing: 0.13em;
  font: 700 0.86rem monospace;
}
h2 {
  letter-spacing: 0.06em;
  text-shadow: 3px 3px #c4378b;
  margin: 0.65rem 0 1.1rem;
  font-weight: 900;
}
.cartridge {
  align-items: center;
  gap: 1rem;
  margin-top: 1.35rem;
  display: flex;
}
.cartridge svg {
  background: #180e33;
  width: 4.6rem;
  padding: 0.5rem;
  box-shadow: 0 0 0 3px #8864b9;
}
.cartridge b,
.cartridge span {
  display: block;
}
.cartridge span {
  color: #e0bfff;
  font: 500 0.82rem/1.9 monospace;
}
.monitor {
  background: #67569c;
  padding: clamp(0.8rem, 1.4cqw, 1.4rem);
  box-shadow:
    0 0 0 4px #100d26,
    inset 4px 5px #ad98d0,
    0 9px 0 4px #352e65,
    9px 13px 0 4px #100928;
}
.bitmap {
  aspect-ratio: 1;
  background: conic-gradient(#211947 25%, #141332 0 50%, #211947 0 75%, #141332 0) 0 0 / 25% 25%;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  grid-template-rows: repeat(8, 1fr);
  grid-template-columns: repeat(8, minmax(0, 1fr));
  width: 100%;
  display: grid;
  box-shadow: 0 0 0 5px #100928;
}
.pixel-row,
.pixel-row > div {
  display: contents;
}
.bitmap button {
  touch-action: none;
  cursor: crosshair;
  border: 1px solid #fff1;
  border-radius: 0;
  width: 100%;
  height: 100%;
  min-height: 0;
  padding: 0;
}
.bitmap button:hover {
  border-color: #fff;
}
.bitmap button:active {
  translate: 0;
}
.bitmap button:focus-visible {
  outline-offset: -4px;
  box-shadow: inset 0 0 0 5px #100928;
}
#paint-help {
  margin-top: 0.1rem;
}
.palette {
  font-size: 0.92rem;
}
.swatches,
.settings {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.68rem;
  margin: 1.1rem 0;
  display: grid;
}
.swatches button {
  border: 0;
  border-radius: 0.22rem;
  height: clamp(2.85rem, 3.6cqw, 3.6rem);
  padding: 0;
  box-shadow: 0 4px #100928;
}
.swatches button:first-child {
  border: 1px solid #b99dda;
}
.swatches [aria-pressed="true"] {
  outline-offset: 2px;
  outline: 3px solid #fff;
}
.settings {
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}
.settings button,
.save {
  background: #433371;
  border: 1px solid #b390ec;
  border-radius: 0;
  padding: 0.5rem 0.2rem;
  font-size: 0.87rem;
  box-shadow: 0 3px #17112f;
}
.settings [aria-pressed="true"] {
  color: #251547;
  background: #64ecef;
}
.save {
  color: #29133d;
  background: #ff94c9;
  border-color: #ffd0ec;
  width: 100%;
  font-size: 1rem;
  box-shadow: 0 4px #ac4286;
}
.palette p {
  color: #dbcff9;
  margin-top: 1rem;
  font-size: 0.85rem;
}
@container atelier (width<=61rem) {
  .arcade {
    grid-template-columns: 1.18fr 1fr;
    gap: 2.2rem 7%;
  }
  header {
    grid-column: 1/-1;
    grid-template-columns: 1fr auto;
    column-gap: 2rem;
    display: grid;
  }
  .cartridge {
    grid-area: 1/2/4;
    margin: 0;
  }
  h2 {
    margin: 0.5rem 0;
  }
}
@container atelier (width<=41rem) {
  .arcade {
    grid-template-columns: 100%;
    gap: 2rem;
  }
  header {
    grid-template-columns: 1fr;
  }
  .cartridge {
    grid-area: 1/2/3;
  }
  header p {
    grid-column: 1/3;
  }
  .cartridge div {
    display: none;
  }
  .cartridge svg {
    width: 3.45rem;
  }
  .palette,
  .monitor {
    width: min(96%, 22rem);
    margin: auto;
  }
  .swatches {
    grid-template-columns: repeat(8, 1fr);
    gap: 0.45rem;
  }
}
@container atelier (width<=25rem) {
  .swatches {
    grid-template-columns: repeat(4, 1fr);
    gap: 0.6rem;
  }
}
</style>
