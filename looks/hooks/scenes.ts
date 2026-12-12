// The three backdrops. Each is one SVG that serves both modes: colours sit in classes, and a
// prefers-color-scheme block swaps them, so the scene follows the app without a redraw.
// Animation delays come from the clock, so a redraw (once per reply) keeps every motion in place.

export type Moment = { t: number; turns: number; tools: number }

const rand = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

const at = (m: Moment, dur: number, offset = 0) =>
  `animation-duration:${dur}s;animation-delay:-${((m.t + offset) % dur).toFixed(1)}s`

const KEYFRAMES =
  '@keyframes spin{to{transform:rotate(360deg)}}' +
  '@keyframes drift{from{transform:translateX(-70px)}to{transform:translateX(70px)}}' +
  '@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}' +
  '@keyframes tw{0%,100%{opacity:.9}50%{opacity:.25}}' +
  '@keyframes xf{0%,35%{opacity:0}50%,85%{opacity:1}100%{opacity:0}}' +
  '.bob{animation:bob 12s ease-in-out infinite}' +
  '.tw{animation:tw 5s ease-in-out infinite}' +
  '.xf{animation:xf 30s ease-in-out infinite}' +
  '.dr{animation:drift 120s ease-in-out infinite alternate}' +
  '.sp{transform-box:fill-box;transform-origin:center;animation:spin 90s linear infinite}' +
  '@media (prefers-reduced-motion:reduce){.bob,.tw,.xf,.dr,.sp,.rot{animation:none}.xf{opacity:0}}'

const svg = (light: string, dark: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="100%" height="100%" preserveAspectRatio="xMaxYMid slice">` +
  `<style>${KEYFRAMES}${light}@media (prefers-color-scheme:dark){${dark}}</style>` +
  `<rect class="bg" width="1600" height="1000"/>${body}</svg>`

function strata(m: Moment): string {
  const rings = Math.min(16, 10 + m.turns)
  let paths = ''
  for (let k = 1; k <= rings; k++) {
    const r0 = k * 42
    let d = ''
    for (let a = 0; a <= 360; a += 12) {
      const t = (a * Math.PI) / 180
      const rr = r0 + Math.sin(t * 3 + k) * k * 3 + Math.cos(t * 5 - k) * k * 2
      d += (a ? 'L' : 'M') + (1520 + rr * Math.cos(t)).toFixed(0) + ' ' + (250 + rr * 0.72 * Math.sin(t)).toFixed(0)
    }
    paths += `<path class="${k % 5 ? 'l1' : 'l2'}" d="${d}Z" stroke-width="${k % 5 ? 1.2 : 2.4}"/>`
  }
  const light =
    '.bg{fill:#f3e9d8}.l1,.l2{fill:none;stroke:#b8542a;opacity:.55}.sun{fill:#d9643a}.glow{fill:#e9d3b0;opacity:0}' +
    '.d1{fill:#e7d2b2}.d2{fill:#d9b98c}.cv{fill:#7a4a2c}.cvs{stroke:#7a4a2c}' +
    '.rot{transform-origin:1520px 250px;transform-box:view-box;animation:spin 400s linear infinite}'
  const dark =
    '.bg{fill:#131418}.l1,.l2{stroke:#d29b5c}.l1{opacity:.28}.l2{opacity:.5}.sun{fill:#e9d3b0}.glow{opacity:.08}' +
    '.d1{fill:#1a1b21}.d2{fill:#202128}.cv{fill:#0b0c0f}.cvs{stroke:#0b0c0f}'
  return svg(
    light,
    dark,
    `<g class="rot" style="${at(m, 400)}">${paths}</g>` +
      '<circle class="glow" cx="1520" cy="250" r="70"/><circle class="sun" cx="1520" cy="250" r="44"/>' +
      '<path class="d1" d="M0 860C300 820 600 870 900 840S1400 800 1600 830V1000H0Z"/>' +
      '<path class="d2" d="M0 920C400 890 700 940 1100 910S1500 880 1600 900V1000H0Z"/>' +
      `<g class="dr" style="${at(m, 120)}"><g transform="translate(1380 880)">` +
      '<path class="cv" d="M0 0c8-14 30-14 40 0v-6c-6-14 4-20 10-12l8 6v12z"/>' +
      '<path class="cvs" d="M6 0v20M34 0v20M16 0v18M26 0v18" stroke-width="3"/>' +
      '<path class="cv" d="M70 0c6-10 22-10 28 0v-4c-4-10 3-14 7-8l6 4v8z"/>' +
      '<path class="cvs" d="M74 0v16M94 0v16" stroke-width="3"/></g></g>',
  )
}

function composition(m: Moment): string {
  const light =
    '.bg,.hole{fill:#f4efe4}.k{fill:#161616}.ks{stroke:#161616;fill:none}.red{fill:#d6302a}.moon{fill:#f2c200}' +
    '.blue{fill:#1f4fa3}.gr{fill:#2f8f4e}.ring{fill:#f4efe4;stroke:#161616}.night{display:none}'
  const dark =
    '.bg,.hole{fill:#141414}.k{fill:#ece6da}.ks{stroke:#ece6da}.red{fill:#d6402f}.moon{fill:#d9cfb8}' +
    '.blue{fill:#3a64c8}.gr{fill:#3f8f5a}.ring{fill:#141414;stroke:#ece6da}.night{display:inline}'
  const r = rand(31)
  let stars = ''
  const count = Math.min(70, 26 + m.tools)
  for (let i = 0; i < count; i++) {
    const x = (1180 + r() * 420) | 0
    const y = (r() * 1000) | 0
    const s = 3 + r() * 5
    const style = at(m, 5, r() * 5)
    stars +=
      i % 3
        ? `<circle class="k tw" style="${style}" cx="${x}" cy="${y}" r="${(s / 2).toFixed(1)}"/>`
        : `<path class="ks tw" style="${style}" d="M${x} ${(y - s) | 0}v${(2 * s) | 0}M${(x - s) | 0} ${y}h${(2 * s) | 0}" stroke-width="2"/>`
  }
  const sunY = 190 - Math.min(m.turns, 12) * 5
  return svg(
    light,
    dark,
    `<g class="night">${stars}</g>` +
      '<path class="ks" d="M1600 60C1500 90 1420 40 1360 110S1300 260 1400 300S1560 380 1480 470" stroke-width="3"/><circle class="k" cx="1480" cy="470" r="9"/>' +
      '<path class="ks" d="M1230 990C1280 860 1400 900 1430 820S1520 700 1590 760" stroke-width="2.5"/><circle class="k" cx="1230" cy="990" r="6"/>' +
      '<path class="ks" d="M1330 40q10 20 0 40t0 40" stroke-width="2"/>' +
      `<g class="bob" style="${at(m, 11)}"><circle class="red" cx="1470" cy="${sunY}" r="46"/></g>` +
      `<g class="bob" style="${at(m, 14, 5)}"><path class="moon" d="M1330 520a40 40 0 1 0 0 80a30 30 0 1 1 0 -80z"/></g>` +
      `<g class="bob" style="${at(m, 17, 9)}"><path class="blue" d="M1450 640c0-40 60-60 90-30s20 70-20 80-70-10-70-50z"/><circle class="hole" cx="1500" cy="650" r="9"/></g>` +
      `<g class="sp" style="${at(m, 90)}"><path class="ks" d="M1300 158v44M1278 180h44M1284 164l32 32M1316 164l-32 32" stroke-width="3" stroke-linecap="round"/></g>` +
      '<path class="gr" d="M1520 900a40 40 0 0 1 80 0z"/><circle class="k" cx="1390" cy="380" r="12"/><circle class="ring" cx="1545" cy="300" r="14" stroke-width="3"/>' +
      '<rect class="k" x="1260" y="740" width="20" height="20"/><rect class="k" x="1280" y="760" width="20" height="20"/><rect class="red" x="1280" y="740" width="20" height="20"/>' +
      `<g class="tw" style="${at(m, 6)}"><path class="k" d="M1560 560l8 -18l8 18l-8 18z"/></g>`,
  )
}

const SQUARES_LIGHT = ['#e3b35a', '#e39a8a', '#6aa3a0', '#a9b88a', '#efe2c6', '#c96f4a', '#8a97b8', '#f0c9a0']
const SQUARES_DARK = ['#2b2f5c', '#4a2b45', '#1f4a4a', '#8a6a2a', '#6e3424', '#33384a', '#3d5a3a', '#5a3a6a']

function squares(m: Moment): string {
  const light = '.bg{fill:#f6f1e7}.ik{fill:#2a2622}.iks{stroke:#2a2622;fill:none}.rule{stroke:#2a2622;stroke-opacity:.08}' +
    SQUARES_LIGHT.map((c, i) => `.p${i}{fill:${c}}`).join('')
  const dark = '.bg{fill:#121119}.ik{fill:#e9dfc8}.iks{stroke:#e9dfc8}.rule{stroke:#e9dfc8}' +
    SQUARES_DARK.map((c, i) => `.p${i}{fill:${c}}`).join('')
  const r = rand(21)
  const cols = [1400, 1450, 1500, 1550]
  const fade = [0.45, 0.7, 0.88, 1]
  const base: number[] = []
  const over: number[] = []
  const moving: boolean[] = []
  const glyphs: number[] = []
  for (let i = 0; i < 80; i++) {
    base.push((r() * 8) | 0)
    over.push((r() * 8) | 0)
    moving.push(r() < 0.4)
    glyphs.push(i >= 20 && r() < 0.13 ? (r() * 4) | 0 : -1)
  }
  for (let turn = 1; turn <= m.turns; turn++) {
    const i = (turn * 29) % 80
    base[i] = (base[i]! + 3) % 8
  }
  let tiles = ''
  let marks = ''
  for (let i = 0; i < 80; i++) {
    const ci = Math.floor(i / 20)
    const x = cols[ci]! + 2
    const y = (i % 20) * 50 + 2
    tiles += `<g opacity="${fade[ci]}"><rect class="p${base[i]}" x="${x}" y="${y}" width="46" height="46"/>`
    if (moving[i]) {
      tiles += `<rect class="p${over[i]} xf" style="${at(m, 24 + ((i * 7) % 30), i * 3)}" x="${x}" y="${y}" width="46" height="46"/>`
    }
    tiles += '</g>'
    const cx = x + 23
    const cy = y + 23
    switch (glyphs[i]) {
      case 0:
        marks += `<path class="iks" d="M${cx - 12} ${cy + 8}L${cx + 12} ${cy - 8}M${cx + 4} ${cy - 10}l8 2l-2 8" stroke-width="2"/>`
        break
      case 1:
        marks += `<path class="ik" d="M${cx} ${cy - 12}a12 12 0 1 0 0 24a9 9 0 1 1 0 -24z"/>`
        break
      case 2:
        marks += `<circle class="ik" cx="${cx}" cy="${cy}" r="5"/>`
        break
      case 3:
        marks += `<path class="iks" d="M${cx - 14} ${cy}q10 -10 20 0q-10 10 -20 0zM${cx + 6} ${cy}l8 -6v12z" stroke-width="2"/>`
        break
    }
  }
  return svg(light, dark, `<path class="rule" d="M1400 0V1000"/>${tiles}${marks}`)
}

export const SCENES = { strata, composition, squares } as const
