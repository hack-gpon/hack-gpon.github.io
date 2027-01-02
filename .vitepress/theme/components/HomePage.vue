<script setup lang="ts">
import { useData, withBase, type DefaultTheme } from 'vitepress'
import { computed, ref } from 'vue'
import type { Firmware, OntModule } from '../../pages'
import { matches } from '../lib/ontFinder.js'

/** Top of the home page. The numbers and the brands come from the pages of the site. */
const { theme } = useData()
const devices = (theme.value.modules as OntModule[]).filter((m) => m.kind !== 'hgu' || m.type)
const firmwares = (theme.value.firmwares as Firmware[]).filter((f) => f.badge !== 'stock')
const numbers = [
  { value: devices.length, label: 'ONTs and PON routers', link: '/find-ont/' },
  ...['GPON', 'XGS-PON', 'EPON'].map((pon) => ({ value: devices.filter((d) => matches(d, { type: pon, kind: '', speed: '', uni: '', settings: [], firmware: false, access: false, text: '' })).length, label: pon, link: `/find-ont/?pon=${pon}` })),
  { value: theme.value.ponChipsetCount as number, label: 'PON chipsets', link: '/chipset/' },
  { value: firmwares.length, label: 'community firmwares', link: '/firmware/' }
]

const cards = [
  { title: 'Replace the ONT of your ISP', text: 'What to read on the original one, where to write it on the new one, how to check it.', link: '/clone-ont/', icon: 'M4 8h13l-3-3M20 16H7l3 3' },
  { title: 'Find an ONT', text: 'Search by PON, form, speed and by the values that you can change.', link: '/find-ont/', icon: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M15.5 15.5L20 20' },
  { title: 'Solve a problem', text: 'No signal, no Internet, slow upload: a few questions lead to the solution.', link: '/faq/', icon: 'M12 4L21 20H3zM12 10v4M12 17v.2' },
  { title: 'Change the firmware', text: 'The firmwares made by the community, and the ONTs where they work.', link: '/firmware/', icon: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4' },
  { title: 'Calculate the speed', text: 'How much is left of GPON, XGS-PON and EPON after the headers.', link: '/speed-gpon-eth/', icon: 'M4 18a9 9 0 1 1 16 0M12 14l4-5' },
  { title: 'Open the serial console', text: 'Which adapter you need and how to connect it to a stick.', link: '/ttl-uart-adapter/', icon: 'M3 5h18v14H3zM7 9l3 3l-3 3M12 15h5' }
]
/** Groups of the menu, one panel for each section. */
const sidebar = theme.value.sidebar as DefaultTheme.SidebarItem[]
const panels = ['Guides', 'Tools', 'How it works'].flatMap((name) => {
  const group = sidebar.find((g) => g.text === name)
  const items = group?.items ?? []
  return items[0]?.items ? items : [{ text: name, items }]
})

const groups = computed(() =>
  sidebar
    .filter((g) => ['ONT GPON', 'ONT XGS-PON', 'ONT EPON', 'Router & HGU', 'SFP cage'].includes(g.text ?? ''))
    .map((g) => ({ name: g.text!, items: (g.items ?? []).filter((i) => i.link) }))
)
const group = ref(0)
const sticks = [36, 100, 164]
const ways = sticks.map((y) => `M66 100H142C176 100 168 ${y} 204 ${y}H224`)
</script>

<template>
  <div class="home">
    <section class="intro">
      <div>
        <h1>Hack GPON</h1>
        <p class="tagline">The worldwide wiki on how to access, change and edit ONTs</p>
        <p>Use the ONT that you want on your fibre: a SFP stick in your router in place of the box of the ISP, or the other way round.</p>
        <p class="actions">
          <a class="btn btn-primary" :href="withBase('/quick-start/')">Quick start</a>
          <a class="btn" :href="withBase('/find-ont/')">Find an ONT</a>
        </p>
      </div>
      <svg viewBox="0 0 400 200" role="img" aria-label="The fibre of the operator goes through a splitter to three SFP sticks">
        <path v-for="(d, i) in ways" :key="d" :d="d" :class="`fibre way${i}`" />
        <path d="M66 100H142" class="fibre shared" />
        <path v-for="(d, i) in ways" :key="d" :d="d" :class="`light way${i}`" pathLength="100" />
        <rect x="6" y="70" width="60" height="60" rx="6" class="olt" />
        <text x="36" y="105">OLT</text>
        <path d="M128 100L154 78V122z" class="olt" />
        <!-- the plug and the SFP of the logo -->
        <g v-for="(y, i) in sticks" :key="y" :class="`stick way${i}`" :transform="`translate(222 ${y})`">
          <path class="body" d="M0 -4L20 -6V6L0 4zM20 -8H38V8H20zM38 -18H172V18H38z" />
          <path d="M6 -4.6V1M11 5V-1M16 -5.6V1M26 -8V8M32 -8V8M38 -12H54V12H38M62 -18V18M140 -18V18M140 -11H166V11H140M160 -6V6M160 -6H154M160 -2H154M160 2H154M160 6H154" />
        </g>
      </svg>
    </section>

    <ul class="numbers">
      <li v-for="n in numbers" :key="n.label"><a :href="withBase(n.link)"><b>{{ n.value }}</b> {{ n.label }}</a></li>
    </ul>

    <h2>What do you want to do?</h2>
    <div class="cards">
      <a v-for="c in cards" :key="c.link" :href="withBase(c.link)" class="card">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="c.icon" /></svg>
        <b>{{ c.title }}</b>
        <span>{{ c.text }}</span>
      </a>
    </div>

    <h2>Choose your device</h2>
    <div class="tabs" role="group" aria-label="Type of device">
      <button v-for="(g, i) in groups" :key="g.name" type="button" :aria-pressed="group === i" @click="group = i">{{ g.name }}</button>
    </div>
    <ul v-for="(g, i) in groups" v-show="group === i" :key="g.name" class="brands">
      <li v-for="item in g.items" :key="item.link"><a :href="withBase(item.link!)">{{ item.text }}</a></li>
    </ul>

    <h2>Guides, tools and how it works</h2>
    <div class="panels">
      <section v-for="p in panels" :key="p.text" class="panel">
        <h3>{{ p.text }}</h3>
        <ul><li v-for="item in p.items" :key="item.link"><a :href="withBase(item.link!)">{{ item.text }}</a></li></ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* Violet, blue, green and yellow are the ones of Just the Docs, the first theme of the site */
.home { --violet: #7253ed; --blue: #2c84fa; --green: #11b584; --orange: #f47230; --pink: #ee7fac; --yellow: #e7af06; }
.dark .home { --violet: #9887ef; --pink: #e24d8b; --yellow: #d9a406; }
.home { margin-bottom: 40px; }
.home ul { margin: 0; padding: 0; list-style: none; }
.home li { margin: 0; }
.home h2 { margin: 36px 0 14px; padding: 0; border: 0; font-size: 22px; }
.home a { text-decoration: none; }
.intro { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); align-items: center; gap: 24px; padding: 28px; border-radius: 16px; background: linear-gradient(120deg, color-mix(in srgb, var(--violet) 18%, var(--vp-c-bg)), color-mix(in srgb, var(--blue) 14%, var(--vp-c-bg)) 60%, color-mix(in srgb, var(--green) 16%, var(--vp-c-bg))); }
.intro h1 { margin: 0; font-size: 40px; line-height: 1.15; }
.intro p { margin: 10px 0 0; }
.intro .tagline { font-size: 18px; font-weight: 600; line-height: 1.4; }
.intro .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
.intro svg { width: 100%; }
.intro text { font-size: 14px; font-weight: 600; text-anchor: middle; fill: var(--vp-c-text-1); }
.way0 { --way: var(--blue); }
.way1 { --way: var(--orange); }
.way2 { --way: var(--green); }
.fibre { fill: none; stroke: color-mix(in srgb, var(--way) 45%, var(--vp-c-bg)); stroke-width: 3; }
.shared { stroke: var(--vp-c-text-3); }
.light { fill: none; stroke: var(--way); stroke-width: 5; stroke-linecap: round; stroke-dasharray: 5 95; animation: light 3s linear infinite; }
.light.way1 { animation-delay: -1s; }
.light.way2 { animation-delay: -2s; }
@keyframes light { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
.olt { fill: var(--vp-c-bg); stroke: var(--violet); stroke-width: 2; stroke-linejoin: round; }
.stick path { fill: none; stroke: var(--way); stroke-width: 2; stroke-linejoin: round; }
.stick .body { fill: color-mix(in srgb, var(--way) 20%, var(--vp-c-bg)); }
.home .numbers { display: flex; flex-wrap: wrap; gap: 8px 28px; margin: 16px 0 0; }
.numbers a { font-weight: 400; color: var(--vp-c-text-2); }
.numbers b { font-size: 24px; color: var(--vp-c-text-1); }
.cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr)); gap: 12px; }
.card { display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border: 1px solid color-mix(in srgb, var(--part) 45%, var(--vp-c-bg)); border-top: 4px solid var(--part); border-radius: 12px; background: color-mix(in srgb, var(--part) 9%, var(--vp-c-bg)); color: var(--vp-c-text-1); font-weight: 400; line-height: 1.45; transition: background-color 0.2s; }
.card:hover { background: color-mix(in srgb, var(--part) 20%, var(--vp-c-bg)); color: var(--vp-c-text-1); }
.card svg { width: 28px; height: 28px; fill: none; stroke: var(--part); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.card span { font-size: 14px; color: var(--vp-c-text-2); }
.card:nth-child(6n + 1), .panel:nth-child(6n + 1) { --part: var(--violet); }
.card:nth-child(6n + 2), .panel:nth-child(6n + 2) { --part: var(--blue); }
.card:nth-child(6n + 3), .panel:nth-child(6n + 3) { --part: var(--green); }
.card:nth-child(6n + 4), .panel:nth-child(6n + 4) { --part: var(--orange); }
.card:nth-child(6n + 5), .panel:nth-child(6n + 5) { --part: var(--pink); }
.card:nth-child(6n + 6), .panel:nth-child(6n + 6) { --part: var(--yellow); }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.tabs button { padding: 4px 14px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.tabs button[aria-pressed='true'] { border-color: var(--vp-c-brand-3); background: var(--vp-c-brand-3); color: #fff; font-weight: 600; }
.brands { display: flex; flex-wrap: wrap; gap: 6px; }
.brands a { display: block; padding: 2px 12px; border-radius: 14px; background: var(--vp-c-default-soft); font-size: 14px; font-weight: 500; color: var(--vp-c-text-1); }
.brands a:hover { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.home a:focus-visible, .tabs button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.panels { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr)); gap: 12px; }
.panel { padding: 14px 16px; border-left: 4px solid var(--part); border-radius: 4px 12px 12px 4px; background: color-mix(in srgb, var(--part) 9%, var(--vp-c-bg)); }
.panel h3 { margin: 0 0 6px; font-size: 16px; line-height: 1.4; }
.panel li { line-height: 1.8; }
.panel a { font-size: 15px; font-weight: 400; color: var(--vp-c-text-1); }
.panel a:hover { color: var(--vp-c-brand-1); text-decoration: underline; }
@media (max-width: 640px) {
  .intro { grid-template-columns: minmax(0, 1fr); padding: 20px; }
  .intro h1 { font-size: 34px; }
}
@media (prefers-reduced-motion: reduce) {
  .light { animation: none; stroke-dashoffset: 40; }
}
</style>
