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
} from 'vue'
import { ref, normalizeClass, toDisplayString } from 'vue'
import { useKeepsake } from './context'
var attrs_thumb_p = {
    class: 'thumb',
  },
  attrs_device_m = {
    class: 'device',
  },
  attrs_app_h = {
    class: 'app',
  },
  fields_g = ['aria-label', 'aria-pressed', 'onClick'],
  attrs_test__ = {
    class: 'test',
  },
  attrs_hands_v = {
    class: 'hands',
  },
  fields_y = ['aria-pressed', 'onClick'],
  attrs_bubble_b = {
    class: 'bubble',
    role: 'status',
  },
  attrs_tea_x = {
    class: 'tea',
    viewBox: '0 0 185 270',
    'aria-hidden': 'true',
  },
  setting_S = {
    fill: '#58244a',
  },
  fields_C = ['cx', 'cy'],
  ThumbLab = defineComponent({
    __name: 'ThumbLab',
    setup() {
      let { collect } = useKeepsake(),
        w = ref(false),
        T = ref(1),
        E = ref(false),
        D = [
          '左上角',
          '上方中间',
          '右上角',
          '左侧中间',
          '正中间',
          '右侧中间',
          '左下角',
          '底部中间',
          '右下角',
        ]
      function O(e) {
        let t = (e % 3) - (w.value ? 0 : 2),
          n = Math.floor(e / 3) - 2
        return Math.hypot(t * 0.8, n * 1.22)
      }
      let k = [
          ['顺手！', '这儿就挺好，拇指随便一搭就点到了。另一只手还能插吸管。'],
          ['勉强够到', '我得把手机往掌心里挪一挪。排队买奶茶的时候，这一步最容易把手机滑出去。'],
          ['救命，够不着', '这得把手掌摊开了。你等等，我找个地方把奶茶放下。'],
        ],
        A = computed(() => k[O(T.value) < 1 ? 0 : O(T.value) < 1.7 ? 1 : 2])
      function j(e) {
        E.value = true
        T.value = e
        if (O(e) < 1) {
          collect()
        }
      }
      return (ctx, cache) => (
        openBlock(),
        createElementBlock('div', attrs_thumb_p, [
          createElementVNode('div', attrs_device_m, [
            (cache[1] ||= createElementVNode(
              'div',
              {
                class: 'speaker',
              },
              [
                createElementVNode('span', null, '16:20'),
                createElementVNode('i'),
                createElementVNode('span', null, '▰'),
              ],
              -1,
            )),
            createElementVNode('div', attrs_app_h, [
              (cache[0] ||= createElementVNode(
                'div',
                {
                  class: 'sky',
                },
                [
                  createElementVNode(
                    'svg',
                    {
                      viewBox: '0 0 240 68',
                      'aria-hidden': 'true',
                    },
                    [
                      createElementVNode(
                        'circle',
                        {
                          cx: '177',
                          cy: '30',
                          r: '23',
                          fill: '#fff4b2',
                        },
                        null,
                      ),
                      createElementVNode(
                        'path',
                        {
                          fill: '#c6a7eb',
                          d: 'm0 57q60-63 129-15t111-19v45H0Z',
                        },
                        null,
                      ),
                      createElementVNode(
                        'path',
                        {
                          fill: '#9973ce',
                          d: 'M0 36q67 36 128 13t112 8v11H0Z',
                        },
                        null,
                      ),
                      createElementVNode(
                        'path',
                        {
                          stroke: '#6d449b',
                          fill: 'none',
                          'stroke-width': '2',
                          d: 'M31 21q7-2 11 4t11-6m9-9q5-2 8 3 2-5 8-4',
                        },
                        null,
                      ),
                    ],
                  ),
                  createElementVNode('b', null, '周五 · 一起拍晚霞'),
                ],
              )),
              createElementVNode(
                'div',
                {
                  class: normalizeClass([
                    'targets',
                    {
                      left: w.value,
                    },
                  ]),
                },
                [
                  (openBlock(),
                  createElementBlock(
                    Fragment,
                    null,
                    renderList(D, (e, t) =>
                      createElementVNode(
                        'button',
                        {
                          key: e,
                          type: 'button',
                          'aria-label': e,
                          'aria-pressed': T.value === t,
                          class: normalizeClass({
                            near: O(t) < 1,
                          }),
                          onClick: () => j(t),
                        },
                        toDisplayString(T.value === t ? '报名' : '＋'),
                        11,
                        fields_g,
                      ),
                    ),
                    64,
                  )),
                ],
                2,
              ),
            ]),
            (cache[2] ||= createElementVNode(
              'div',
              {
                class: 'gesture',
              },
              null,
              -1,
            )),
          ]),
          createElementVNode('div', attrs_test__, [
            (cache[4] ||= createElementVNode(
              'span',
              {
                class: 'tape',
              },
              '映雪的界面手记 \xA0 03',
              -1,
            )),
            (cache[5] ||= createElementVNode('h2', null, '拇指实验室', -1)),
            (cache[6] ||= createElementVNode(
              'p',
              null,
              '去冰、半糖、加珍珠。好了，左手已经拎上了。要是这时候收到一条活动推送，右手能搞定报名吗？',
              -1,
            )),
            createElementVNode('div', attrs_hands_v, [
              (cache[3] ||= createElementVNode('span', null, '用哪只手拿手机？', -1)),
              createElementVNode('div', null, [
                (openBlock(),
                createElementBlock(
                  Fragment,
                  null,
                  renderList(['左手', '右手'], (e, t) =>
                    createElementVNode(
                      'button',
                      {
                        key: e,
                        type: 'button',
                        'aria-pressed': w.value === (t === 0),
                        onClick: () => {
                          w.value = t === 0
                          if (E.value) {
                            j(T.value)
                          }
                        },
                      },
                      toDisplayString(e),
                      9,
                      fields_y,
                    ),
                  ),
                  64,
                )),
              ]),
            ]),
            (cache[7] ||= createElementVNode(
              'p',
              {
                class: 'detail',
              },
              '点手机上的十字，把按钮挪到彩色弧线里。这里只试手感，不会提交报名。',
              -1,
            )),
            createElementVNode('div', attrs_bubble_b, [
              createElementVNode('strong', null, toDisplayString(A.value[0]), 1),
              createElementVNode('p', null, toDisplayString(A.value[1]), 1),
            ]),
          ]),
          (openBlock(),
          createElementBlock('svg', attrs_tea_x, [
            (cache[10] ||= createElementVNode(
              'g',
              {
                stroke: '#58244a',
                'stroke-width': '5.5',
                'stroke-linejoin': 'round',
              },
              [
                createElementVNode(
                  'path',
                  {
                    d: 'm76 86 35-73 16 6-30 68',
                    fill: '#eb6188',
                  },
                  null,
                ),
                createElementVNode(
                  'path',
                  {
                    d: 'm27 86 17 151q52 23 100 0l16-151',
                    fill: '#f2bd86',
                  },
                  null,
                ),
                createElementVNode(
                  'path',
                  {
                    d: 'M20 85q4-34 73-34t72 34z',
                    fill: '#fff5e1',
                  },
                  null,
                ),
                createElementVNode(
                  'path',
                  {
                    d: 'M20 79h145q9 0 6 17H14q-3-17 6-17Z',
                    fill: '#fcc7d4',
                  },
                  null,
                ),
                createElementVNode(
                  'path',
                  {
                    d: 'M43 108 53 191',
                    stroke: '#fff4ce',
                    'stroke-linecap': 'round',
                  },
                  null,
                ),
                createElementVNode(
                  'circle',
                  {
                    cx: '95',
                    cy: '149',
                    r: '31',
                    fill: '#fff9e2',
                  },
                  null,
                ),
                createElementVNode(
                  'path',
                  {
                    d: 'm79 155 5-11-3-13 11 5h10l8-5v23q-10 14-31 1Z',
                    fill: '#f9b8cf',
                    'stroke-width': '3',
                  },
                  null,
                ),
              ],
            )),
            createElementVNode('g', setting_S, [
              (openBlock(),
              createElementBlock(
                Fragment,
                null,
                renderList([59, 80, 101, 126, 69, 91, 117, 132], (e, t) =>
                  createElementVNode(
                    'circle',
                    {
                      key: t,
                      cx: e,
                      cy: (t < 4 ? 229 : 208) + Math.sin(t * 2) * 4,
                      r: '9',
                    },
                    null,
                    8,
                    fields_C,
                  ),
                ),
                64,
              )),
              (cache[8] ||= createElementVNode(
                'circle',
                {
                  cx: '90',
                  cy: '148',
                  r: '2.6',
                },
                null,
                -1,
              )),
              (cache[9] ||= createElementVNode(
                'circle',
                {
                  cx: '102',
                  cy: '148',
                  r: '2.6',
                },
                null,
                -1,
              )),
            ]),
          ])),
        ])
      )
    },
  })
export default ThumbLab
</script>

<style scoped>
.thumb {
  isolation: isolate;
  color: #391545;
  padding: clamp(2.3rem, 4cqw, 4rem) var(--side);
  background:
    radial-gradient(#b285c454 1px, #0000 1.1px) 0 0/18px 18px,
    linear-gradient(112deg, #f8dff1, #eee4ff 60%, #fae5ee);
  grid-template-columns: 1fr 1.5fr;
  align-items: center;
  gap: 6%;
  display: grid;
  position: relative;
}
.device {
  background: #fffafc;
  border: 6px solid #391640;
  border-radius: 2.4rem;
  width: min(100%, 17rem);
  margin: auto;
  padding: 0.75rem;
  position: relative;
  box-shadow:
    6px 9px #a780c4,
    0 0 0 10px #fff7;
}
.speaker {
  justify-content: space-between;
  align-items: center;
  padding: 0.1rem 0.8rem 0.7rem;
  font: 700 0.8rem monospace;
  display: flex;
}
.speaker i,
.gesture {
  background: #391640;
  border-radius: 1rem;
  width: 3.85rem;
  height: 0.52rem;
  margin: auto;
}
.gesture {
  width: 5.5rem;
  height: 0.3rem;
  margin: 0.7rem auto 0.05rem;
}
.app {
  border-radius: 1rem;
  overflow: hidden;
}
.sky {
  background: #fbd8b3;
  display: grid;
}
.sky svg,
.sky b {
  grid-area: 1/1;
  align-self: end;
}
.sky svg {
  width: 100%;
}
.sky b {
  color: #fff;
  text-shadow: 0 2px 4px #391640;
  padding: 0.55rem;
  font-size: 0.88rem;
}
.targets {
  isolation: isolate;
  background: #efe9fb;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.55rem;
  padding: 0.6rem;
  display: grid;
  position: relative;
  overflow: hidden;
}
.targets:before {
  content: "";
  z-index: -1;
  background: #ffafc9;
  border: 2px dashed #b33b77;
  border-radius: 100% 0 0;
  width: 87%;
  height: 56%;
  position: absolute;
  bottom: -9%;
  right: -15%;
}
.targets.left:before {
  left: -15%;
  transform: scaleX(-1);
}
.targets button {
  color: #75538e;
  background: #fff9;
  border: 1px dashed #74458a78;
  border-radius: 0.85rem;
  height: 4.1rem;
  padding: 0;
  font-weight: 800;
}
.targets .near {
  color: #892659;
}
.targets button[aria-pressed="true"] {
  color: #fff;
  background: #55237e;
  border: 0;
  box-shadow: 0 3px #360a49;
}
.test {
  width: min(100%, 32rem);
}
.tape {
  letter-spacing: 0.1em;
  background: #fff196;
  padding: 0.3rem 1.25rem;
  font-size: 0.85rem;
  font-weight: 700;
  display: inline-block;
  rotate: -3deg;
}
.test h2 {
  margin: 1rem 0 0.7rem;
}
.hands,
.hands div {
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
  display: flex;
}
.hands {
  margin: 1rem 0 0.65rem;
  font-weight: 700;
}
.hands button {
  border-radius: 2rem;
}
.hands button[aria-pressed="true"] {
  color: #fffbe4;
  background: #511955;
  border-color: #511955;
}
.detail {
  font-size: 0.89rem;
}
.bubble {
  background: #fffaf7;
  border-radius: 1.45rem 1.45rem 1.45rem 0.2rem;
  margin-top: 1.1rem;
  padding: 1rem 1.3rem;
  box-shadow: 4px 4px #f292bd;
}
.bubble strong {
  color: #95205e;
  font-size: 1.1rem;
}
.bubble p {
  margin-top: 0.3rem;
  font-size: 0.92rem;
}
.tea {
  width: clamp(6rem, 10cqw, 10rem);
  left: calc(var(--side) + 2%);
  filter: drop-shadow(4px 0 #fff) drop-shadow(-5px 4px #fff);
  pointer-events: none;
  position: absolute;
  bottom: 5%;
  rotate: -16deg;
}
@container atelier (width<=70rem) {
  .tea {
    width: 7%;
    bottom: 2%;
    left: 1.4%;
  }
}
@container atelier (width<=42rem) {
  .thumb {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
    display: flex;
  }
  .test {
    display: contents;
  }
  .tape,
  .test h2,
  .test > p,
  .hands {
    order: -1;
    margin: 0;
  }
  .tape {
    align-self: start;
  }
  .test h2 {
    padding-right: 3rem;
  }
  .hands {
    font-size: 0.9rem;
  }
  .hands button {
    padding: 0.45rem 0.65rem;
  }
  .tea {
    width: 3.65rem;
    top: 1.15rem;
    left: auto;
    right: 6%;
    rotate: 12deg;
  }
  .device {
    width: 14rem;
  }
  .targets button {
    height: 2.95rem;
  }
  .bubble {
    margin-top: 0.5rem;
  }
}
</style>
