<script setup lang="ts">
import { useId } from 'vue'
import PonFigure from './PonFigure.vue'

/** Static drawings of the GPON page: the same content of the figures of the G.984.3. */
defineProps<{ kind: 'upstream' | 'uplane' | 'layers' | 'epon-layers' | 'ethernet' | 'veip'; caption?: string }>()
const arrow = `gpon-arrow-${useId()}`

// upstream: number of ports of each T-CONT of each ONU
const onus = (() => {
  let y = 12
  return [[2, 2], [1], [3]].map((sizes, i) => {
    const top = y
    const tconts = sizes.map((ports) => {
      const height = Math.max(ports * 26, 38)
      const tcont = { y, height, ports: Array.from({ length: ports }, (_, p) => y + height / 2 + (p - (ports - 1) / 2) * 25) }
      y += height + 8
      return tcont
    })
    y += 6
    return { n: i + 1, y: top - 4, height: y - 14 - top + 8, tconts }
  })
})()

// uplane
const boxes = [
  { x: 118, y: 2, w: 104, lines: ['GEM client'] },
  { x: 118, y: 90, w: 104, lines: ['Port-ID and', 'PTI filter'] },
  { x: 118, y: 144, w: 104, lines: ['GEM adapter'] },
  { x: 118, y: 218, w: 104, lines: ['Alloc-ID', 'filter'] },
  { x: 18, y: 274, w: 99, lines: ['PLOAM partition'] },
  { x: 120.5, y: 274, w: 99, lines: ['GEM partition'] },
  { x: 223, y: 274, w: 99, lines: ['Frame header'] },
  { x: 18, y: 330, w: 304, lines: ['Multiplexing based on location within frame'] }
]

// layers
const layers = [
  { name: 'Layer 5+', y: 4, h: 54 },
  { name: 'Layer 4', y: 78, h: 22 },
  { name: 'Layer 3', y: 108, h: 22 },
  { name: 'Layer 2', y: 138, h: 112 },
  { name: 'Layer 1', y: 260, h: 22 }
]
const services = [
  { x: 92, lines: ['Various', 'services'] },
  { x: 147, lines: ['T1/E1', 'TDM'] },
  { x: 202, lines: ['POTS'] },
  { x: 257, lines: ['Data'] },
  { x: 312, lines: ['Video'] }
]
const protocols = [
  { name: 'TCP+UDP etc', x: 218, y: 78, w: 120 },
  { name: 'IP', x: 218, y: 108, w: 120 },
  { name: 'Ethernet', x: 218, y: 138, w: 120 },
  { name: 'AAL 1/2/5', x: 64, y: 138, w: 58 },
  { name: 'ATM cell', x: 68, y: 176, w: 54, gtc: true },
  { name: 'GEM frame', x: 130, y: 176, w: 204, gtc: true },
  { name: 'GTC TC frame', x: 68, y: 208, w: 266, gtc: true },
  { name: 'PON-PHY', x: 64, y: 260, w: 274 }
]
const flows = [
  'M92 58V136', 'M92 160V174', 'M92 198V206', // ATM
  'M147 58V174', 'M192 57V174', // T1/E1 and POTS directly in GEM
  'M213 56L258 76', 'M263 58L276 76', 'M306 58L294 76', // to TCP and UDP
  'M278 100V106', 'M278 130V136', 'M278 160V174', 'M278 198V206', 'M200 230V258'
]

// the same for EPON: everything goes in Ethernet frames, without other layers below
const eponServices = [
  { x: 104, lines: ['T1/E1', 'TDM'] },
  { x: 170, lines: ['POTS'] },
  { x: 236, lines: ['Data'] },
  { x: 302, lines: ['Video'] }
]
const eponProtocols = [
  { name: 'TCP+UDP etc', x: 176, y: 78, w: 120 },
  { name: 'IP', x: 176, y: 108, w: 120 },
  { name: 'Ethernet frame', x: 78, y: 192, w: 246, mac: true },
  { name: 'PON-PHY', x: 64, y: 260, w: 274 }
]
const eponFlows = ['M104 58V190', 'M160 57V190', 'M182 55L212 76', 'M236 58V76', 'M289 55L262 76', 'M236 100V106', 'M236 130V190', 'M201 214V258']

// ethernet
const packet = [
  { name: 'Inter packet gap', bytes: 12, h: 44 },
  { name: 'Preamble', bytes: 7, h: 32 },
  { name: 'SFD', bytes: 1, h: 22 },
  { name: 'DA', bytes: 6, h: 24, data: true },
  { name: 'SA', bytes: 6, h: 24, data: true },
  { name: 'Length/Type', bytes: 2, h: 22, data: true },
  { name: 'MAC client data', h: 42, data: true },
  { name: 'FCS', bytes: 4, h: 22, data: true },
  { name: 'EOF', bytes: 1, h: 22 }
]
const gem = [
  { name: 'PLI', h: 30 },
  { name: 'Port-ID', h: 24 },
  { name: 'PTI', h: 20 },
  { name: 'CRC', h: 24 },
  { name: 'GEM payload', h: 134, data: true }
]
const stack = <T extends { h: number }>(parts: T[]) => {
  let y = 24
  return parts.map((part) => ({ ...part, y: (y += part.h) - part.h }))
}
// veip: the LAN and the WANs of the router, and the three ways after the bridge
const lans = [47, 129, 211, 293].map((x, i) => ({ x, eth: `eth${i}`, br: `br${i}`, wan: ['WAN0', 'WAN1', 'WAN2', 'WAN2'][i], vlan: ['VID100', 'untag', 'VID300/P2', 'VID400/P2'][i] }))
const ways = [
  { x: 57, mapping: true, bridge: 'M27 308L132 280' },
  { x: 171, mapping: true, bridge: 'M141 308L156 282' },
  { x: 285, mapping: false, bridge: 'M255 308L206 280' }
]
const columns = [
  { x: 24, w: 118, parts: stack(packet) },
  { x: 180, w: 106, parts: stack(gem) }
]
</script>

<template>
  <PonFigure :caption="caption">
    <svg v-if="kind === 'upstream'" viewBox="0 0 340 280" role="img" aria-label="A PON has more ONUs, each ONU has one or more T-CONTs, each T-CONT has one or more GEM ports">
      <rect class="device" x="2" y="2" width="136" height="276" rx="6" />
      <text x="38" y="144" class="strong">PON</text>
      <g v-for="onu in onus" :key="onu.n" :class="`onu${onu.n}`">
        <rect class="full" x="76" :y="onu.y" width="62" :height="onu.height" rx="3" />
        <text x="107" :y="onu.y + onu.height / 2 + 4" class="white">ONU</text>
        <template v-for="t in onu.tconts" :key="t.y">
          <rect class="box" x="138" :y="t.y" width="98" :height="t.height" rx="3" />
          <text x="187" :y="t.y + t.height / 2 + 4">T-CONT</text>
          <template v-for="y in t.ports" :key="y">
            <rect class="box" x="236" :y="y - 11" width="100" height="22" rx="3" />
            <text x="286" :y="y + 4">Port</text>
          </template>
        </template>
      </g>
    </svg>

    <svg v-else-if="kind === 'uplane'" viewBox="0 0 340 380" role="img" aria-label="From the GEM client: Port-ID and PTI filter and GEM adapter in the GTC adaptation sublayer, Alloc-ID filter and GEM partition in the GTC framing sublayer, where the GEM partition is multiplexed in the frame with the PLOAM partition and the frame header">
      <rect class="device" x="2" y="50" width="336" height="328" rx="6" />
      <rect class="inner" x="10" y="74" width="320" height="112" rx="4" />
      <rect class="inner" x="10" y="196" width="320" height="174" rx="4" />
      <text x="12" y="67" class="start strong">GTC layer</text>
      <text x="228" y="90" class="start small">GTC adaptation</text>
      <text x="228" y="103" class="start small">sublayer</text>
      <text x="228" y="213" class="start small">GTC framing</text>
      <text x="228" y="226" class="start small">sublayer</text>
      <path v-for="d in ['M170 38V88', 'M170 126V142', 'M170 180V216', 'M170 254V272', 'M170 310V328', 'M67.5 310V328', 'M272.5 310V328']" :key="d" class="flow" :d="d" :marker-start="`url(#${arrow})`" :marker-end="`url(#${arrow})`" />
      <g v-for="b in boxes" :key="b.lines[0]" class="onu1">
        <rect class="box" :x="b.x" :y="b.y" :width="b.w" height="34" rx="4" />
        <text v-for="(line, i) in b.lines" :key="line" :x="b.x + b.w / 2" :y="b.y + 21 + (i - (b.lines.length - 1) / 2) * 13">{{ line }}</text>
      </g>
    </svg>

    <svg v-else-if="kind === 'layers'" viewBox="0 0 340 286" role="img" aria-label="Various services go in ATM cells through AAL 1/2/5. T1/E1 TDM and POTS go in GEM frames, directly or, as Data and Video, through TCP or UDP, IP and Ethernet. ATM cells and GEM frames go in the GTC TC frame, then in the PON-PHY">
      <g v-for="l in layers" :key="l.name">
        <rect class="device" x="2" :y="l.y" width="54" :height="l.h" rx="3" />
        <text x="29" :y="l.y + l.h / 2 + 4" class="small">{{ l.name }}</text>
      </g>
      <g class="onu1">
        <rect class="full" x="62" y="168" width="277" height="82" rx="4" />
        <text x="328" y="245" class="end white small">GTC sub-layer</text>
      </g>
      <g v-for="s in services" :key="s.x" class="onu3">
        <ellipse class="box" :cx="s.x" cy="31" rx="26" ry="27" />
        <text v-for="(line, i) in s.lines" :key="line" :x="s.x" :y="35 + (i - (s.lines.length - 1) / 2) * 13" class="small">{{ line }}</text>
      </g>
      <path v-for="d in flows" :key="d" class="flow" :d="d" :marker-end="`url(#${arrow})`" />
      <g v-for="p in protocols" :key="p.name" class="onu1">
        <rect :class="p.gtc ? 'plain' : 'box'" :x="p.x" :y="p.y" :width="p.w" height="22" rx="11" />
        <text :x="p.x + p.w / 2" :y="p.y + 15" class="small">{{ p.name }}</text>
      </g>
    </svg>

    <svg v-else-if="kind === 'epon-layers'" viewBox="0 0 340 286" role="img" aria-label="T1/E1 TDM and POTS go in Ethernet frames, directly or, as Data and Video, through TCP or UDP and IP. The Ethernet frames go in the PON-PHY">
      <g v-for="l in layers" :key="l.name">
        <rect class="device" x="2" :y="l.y" width="54" :height="l.h" rx="3" />
        <text x="29" :y="l.y + l.h / 2 + 4" class="small">{{ l.name }}</text>
      </g>
      <g class="onu1">
        <rect class="full" x="62" y="168" width="277" height="82" rx="4" />
        <text x="328" y="245" class="end white small">MAC layer</text>
      </g>
      <g v-for="s in eponServices" :key="s.x" class="onu3">
        <ellipse class="box" :cx="s.x" cy="31" rx="28" ry="27" />
        <text v-for="(line, i) in s.lines" :key="line" :x="s.x" :y="35 + (i - (s.lines.length - 1) / 2) * 13" class="small">{{ line }}</text>
      </g>
      <path v-for="d in eponFlows" :key="d" class="flow" :d="d" :marker-end="`url(#${arrow})`" />
      <g v-for="p in eponProtocols" :key="p.name" class="onu1">
        <rect :class="p.mac ? 'plain' : 'box'" :x="p.x" :y="p.y" :width="p.w" height="22" rx="11" />
        <text :x="p.x + p.w / 2" :y="p.y + 15" class="small">{{ p.name }}</text>
      </g>
    </svg>

    <svg v-else-if="kind === 'veip'" viewBox="0 0 340 426" role="img" aria-label="In the RG each Ethernet port goes through a bridge to a WAN with its VLAN, and all the WANs go to the VEIP. In the OMCI the VEIP, with its ExtVlan, goes through a port to the bridge. The bridge has three ports, each with a VlanFIT: two go through a 802.1p mapping to two GEM IWTP, the third directly to one GEM IWTP">
      <rect class="device" x="2" y="2" width="336" height="142" rx="6" />
      <text x="10" y="17" class="start strong">RG</text>
      <path v-for="l in lans.filter((l) => l.eth !== 'eth2')" :key="l.x" class="fibre" :d="`M${l.x} 44V60`" />
      <path class="fibre" d="M211 44L145 62" />
      <g v-for="l in lans" :key="l.x">
        <path class="fibre" :d="`M${l.x} 80V98`" />
        <path class="wan" :d="`M${l.x} 134V172`" />
        <rect class="inner" :x="l.x - 24" y="24" width="48" height="20" rx="3" />
        <text :x="l.x" y="38">{{ l.eth }}</text>
        <rect class="full onu1" :x="l.x - 24" y="60" width="48" height="20" rx="3" />
        <text :x="l.x" y="74" class="white">{{ l.br }}</text>
        <rect class="inner" :x="l.x - 38" y="98" width="76" height="36" rx="3" />
        <text :x="l.x" y="113">{{ l.wan }}</text>
        <text :x="l.x" y="127" class="small">({{ l.vlan }})</text>
      </g>
      <path class="dashed" d="M2 158H338" />
      <text x="330" y="222" class="end strong">OMCI</text>
      <g class="onu3">
        <path v-for="d in ['M170 196V208', 'M170 230V244']" :key="d" class="flow" :d="d" :marker-start="`url(#${arrow})`" :marker-end="`url(#${arrow})`" />
        <path class="flow" d="M42 210V198" :marker-end="`url(#${arrow})`" />
        <rect class="full" x="2" y="172" width="336" height="24" rx="4" />
        <text x="170" y="188" class="white strong">VEIP</text>
        <rect class="box" x="10" y="210" width="64" height="22" rx="4" />
        <text x="42" y="225">ExtVlan</text>
        <rect class="box" x="146" y="208" width="48" height="22" rx="4" />
        <text x="170" y="223">Port</text>
        <ellipse class="box" cx="170" cy="264" rx="54" ry="19" />
        <text x="170" y="268">Bridge</text>
        <g v-for="w in ways" :key="w.x">
          <path class="flow" :d="w.bridge" :marker-end="`url(#${arrow})`" />
          <path class="dashed" :d="`M${w.x - 10} 319H${w.x}`" />
          <rect class="box" :x="w.x - 50" y="308" width="40" height="22" rx="4" />
          <text :x="w.x - 30" y="323">Port</text>
          <rect class="box" :x="w.x" y="308" width="50" height="22" rx="4" />
          <text :x="w.x + 25" y="323" class="small">VlanFIT</text>
          <path class="flow" :d="`M${w.x - 30} 330V${w.mapping ? 344 : 388}`" :marker-end="`url(#${arrow})`" />
          <template v-if="w.mapping">
            <rect class="box" :x="w.x - 50" y="346" width="100" height="22" rx="4" />
            <text :x="w.x" y="361" class="small">802.1p Mapping</text>
          </template>
          <g v-for="x in w.mapping ? [w.x - 27, w.x + 27] : [w.x - 27]" :key="x">
            <path v-if="w.mapping" class="flow" :d="`M${x} 369V389`" :marker-start="`url(#${arrow})`" :marker-end="`url(#${arrow})`" />
            <rect class="box" :x="x - 23" y="390" width="46" height="34" rx="4" />
            <text :x="x" y="404" class="small">GEM</text>
            <text :x="x" y="417" class="small">IWTP</text>
          </g>
        </g>
      </g>
    </svg>

    <svg v-else viewBox="0 0 340 282" role="img" aria-label="The Ethernet packet from the DA to the FCS becomes the payload of the GEM frame, after a header of 5 bytes with PLI, Port-ID, PTI and CRC. Inter packet gap, preamble, SFD and EOF are not carried">
      <text x="83" y="14" class="strong">Ethernet packet</text>
      <text x="233" y="14" class="strong">GEM frame</text>
      <g v-for="(c, i) in columns" :key="c.x">
        <template v-for="p in c.parts" :key="p.name">
          <rect :class="p.data ? 'full onu1' : i ? 'box onu2' : 'device'" :x="c.x" :y="p.y" :width="c.w" :height="p.h" />
          <text :x="c.x + c.w / 2" :y="p.y + p.h / 2 + 4" :class="{ white: p.data }">{{ p.name }}</text>
          <text v-if="'bytes' in p && p.bytes" x="18" :y="p.y + p.h / 2 + 4" class="end">{{ p.bytes }}</text>
        </template>
      </g>
      <path class="dashed" d="M142 122H180M142 256H180" />
      <path class="flow thick" d="M147 189H173" :marker-end="`url(#${arrow})`" />
      <path class="flow" d="M294 26V120" :marker-start="`url(#${arrow})`" :marker-end="`url(#${arrow})`" />
      <text x="319" y="77">5 bytes</text>
    </svg>

    <svg width="0" height="0" class="defs" aria-hidden="true">
      <marker :id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
        <path class="tip" d="M0 0L8 4L0 8z" />
      </marker>
    </svg>
  </PonFigure>
</template>

<style scoped>
.pon-figure svg .small {
  font-size: 11px;
}

.pon-figure svg .strong {
  font-weight: 600;
}

.pon-figure svg .white {
  fill: #fff;
}

.pon-figure svg .start {
  text-anchor: start;
}

.pon-figure svg .end {
  text-anchor: end;
}

.pon-figure svg.defs {
  position: absolute;
  width: 0;
}

.full {
  fill: color-mix(in srgb, var(--onu) 82%, #000);
  stroke: var(--vp-c-bg);
}

.box {
  fill: color-mix(in srgb, var(--onu) 18%, var(--vp-c-bg));
  stroke: var(--onu);
}

.plain {
  fill: var(--vp-c-bg);
}

.inner {
  fill: var(--vp-c-bg);
  stroke: var(--vp-c-text-3);
}

.flow {
  fill: none;
  stroke: var(--vp-c-text-1);
  stroke-width: 1.2;
}

.wan {
  stroke: var(--vp-c-text-1);
  stroke-width: 2.5;
}

.thick {
  stroke-width: 3;
}

.dashed {
  stroke: var(--vp-c-text-2);
  stroke-dasharray: 4 3;
}

.tip {
  fill: var(--vp-c-text-1);
}
</style>
