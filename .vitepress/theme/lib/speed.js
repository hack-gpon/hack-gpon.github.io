/*
 * Theoretical maximum speed of a TCP download and upload on Ethernet and on a PON.
 * All the sizes are in bytes; a PON frame lasts 125 us, so there are 8000 of them in a second.
 */

export const protocols = {
  4: { ipoe: 'IPoE', pppoe: 'PPPoE', 'map-t': 'MAP-T', 'map-e': 'MAP-E / 4in6' },
  6: { ipoe: 'IPoE', pppoe: 'PPPoE' }
}

const part = (id, group, name, bytes, text) => ({ id, group, name, bytes, text })

/** Parts of an Ethernet frame full of TCP data. `mtu` is the one of Ethernet, without the 14 + 4 bytes of the frame. */
export function frameParts({ mtu = 1500, ip = 4, protocol = 'ipoe', vlan = false, timestamps = false }) {
  const headers = [
    protocol === 'pppoe' && part('pppoe', 'ip', 'PPPoE', 8, 'PPPoE and PPP headers'),
    protocol.startsWith('map') && part('ipv6', 'ip', 'IPv6', 40, 'IPv6 header of the operator network'),
    // MAP-T translates the IPv4 header to the IPv6 one, MAP-E keeps both
    protocol !== 'map-t' && (Number(ip) === 6 ? part('ipv6', 'ip', 'IPv6', 40, 'IPv6 header') : part('ipv4', 'ip', 'IPv4', 20, 'IPv4 header')),
    part('tcp', 'ip', 'TCP', timestamps ? 32 : 20, timestamps ? 'TCP header, with the 12 bytes of the timestamps' : 'TCP header')
  ].filter(Boolean)
  const data = mtu - headers.reduce((sum, p) => sum + p.bytes, 0)
  return [
    part('eth', 'eth', 'Ethernet', 14, 'MAC addresses and EtherType'),
    vlan && part('vlan', 'eth', 'VLAN', 4, 'VLAN tag'),
    ...headers,
    part('data', 'data', 'Data', data, 'What you download'),
    part('fcs', 'eth', 'FCS', 4, 'Checksum of the frame')
  ].filter(Boolean)
}

const sum = (parts) => parts.reduce((total, p) => total + p.bytes, 0)

/** `line` is the part of the link, from 0 to 1, that is left for the frames. */
function result(mbps, parts, line) {
  const total = sum(parts)
  const shares = { data: 0, ip: 0, eth: 0, line: 1 - line }
  for (const p of parts) shares[p.group] += (p.bytes / total) * line
  return { mbps, parts, shares, speed: mbps * shares.data }
}

/** Speed on an Ethernet link, that is also the one of the SFP interface. */
export function ethernetSpeed(mbps, options, line = 1, preamble = 'Preamble and start of the frame') {
  return result(mbps, [
    part('preamble', 'line', 'Preamble', 8, preamble),
    ...frameParts(options),
    part('gap', 'line', 'Gap', 12, 'Minimum pause between two frames')
  ], line)
}

/**
 * Speed on the LAN: the router removes PPPoE, MAP and the VLAN, so there is only IP. The packets carry the same data as
 * on the line, that has the smallest MTU.
 */
export const lanSpeed = (mbps, options) => ethernetSpeed(mbps, lanOptions(options))

function lanOptions(options) {
  const { ip = 4, timestamps = false } = options
  const data = frameParts(options).find((p) => p.id === 'data').bytes
  return { ip, timestamps, mtu: data + (Number(ip) === 6 ? 40 : 20) + (timestamps ? 32 : 20) }
}

/** Speed of the fibre inside the house (G.fin, G.994x), with `units` in the rooms and without FEC. */
export const fttrSpeed = (units, options, direction = 'down') => ponSpeed('gfin', { ...lanOptions(options), onts: units }, direction)

/** Speed sold by the operator, counted on the Ethernet frames: FCS and VLAN included, without preamble and gap. */
export const profileSpeed = (mbps, options) => result(mbps, frameParts(options), 1)

export const pons = {
  gpon: 'GPON',
  xgpon: 'XG-PON',
  xgspon: 'XGS-PON',
  epon: 'EPON',
  '10g-epon-1g': '10G-EPON 10/1',
  '10g-epon': '10G-EPON 10/10'
}

/**
 * ITU PONs, with G.fin (G.9941 and G.9942) that has the frames of GPON. `total` is the size of the 125 us frame. In upstream `burst` is the guard time, preamble and delimiter
 * before the transmission of each ONT, as recommended by G.984.2, G.987.3 and G.9807.1; `header` is what each ONT
 * sends with the data, with the report of its queue. FEC: `code` is the size of a codeword and `data` its useful part.
 */
const itu = {
  gpon: {
    down: { mbps: 2488.32, total: 38880, code: 255, data: 239 },
    up: { mbps: 1244.16, total: 19440, burst: 12, header: 3 + 2, code: 255, data: 239 }
  },
  gfin: {
    down: { mbps: 2488.32, total: 38880, code: 255, data: 239 },
    up: { mbps: 2488.32, total: 38880, burst: 24, header: 3 + 2, code: 255, data: 239 }
  },
  xgpon: {
    down: { mbps: 9953.28, total: 155520, sync: 24, trailer: 0, code: 248, data: 216 },
    up: { mbps: 2488.32, total: 38880, burst: 32, header: 4 + 4 + 4, code: 248, data: 232 }
  },
  xgspon: {
    down: { mbps: 9953.28, total: 155520, sync: 24, trailer: 4, code: 248, data: 216 },
    up: { mbps: 9953.28, total: 155520, burst: 256, header: 4 + 4 + 4, code: 248, data: 216 }
  }
}

const isGpon = (type) => type === 'gpon' || type === 'gfin'

/** GEM or XGEM frames with an Ethernet frame inside. */
function gemParts(type, options) {
  const frame = frameParts(options)
  const size = sum(frame)
  const text = 'header: it tells which service the frame belongs to'
  // a GEM frame carries up to 4095 bytes
  if (isGpon(type)) {
    const name = type === 'gfin' ? 'FEM' : 'GEM'
    return [part('gem', 'line', name, 5 * Math.ceil(size / 4095), `${name} ${text}`), ...frame]
  }
  const padding = (4 - (size % 4)) % 4
  return [
    part('gem', 'line', 'XGEM', 8, `XGEM ${text}`),
    ...frame,
    ...(padding ? [part('padding', 'line', 'Padding', padding, 'The XGEM frames are multiple of 4 bytes')] : [])
  ]
}

/**
 * Speed of a PON when only one ONT is using it, in one `direction`: `down` or `up`. `onts` are the ones online: each
 * has an entry of the bandwidth map and a short burst in all the frames. The FEC is optional only on GPON.
 * EPON: normal Ethernet frames, with the LLID in the preamble. At 10 Gbps the FEC is always on: 4 blocks of 31.
 */
export function ponSpeed(type, { onts = 32, fec = false, ...options }, direction = 'down') {
  if (type.includes('epon')) {
    const fast = type !== 'epon' && (direction === 'down' || type === '10g-epon')
    return ethernetSpeed(fast ? 10000 : 1000, options, fast ? 27 / 31 : 1, 'Preamble, with the LLID that tells which ONT the frame belongs to')
  }
  const { mbps, total, code, data, sync = 0, trailer = 0, burst, header } = itu[type][direction]
  const parity = (bytes) => (!isGpon(type) || fec ? Math.ceil(bytes / code) * (code - data) : 0)
  let left
  if (direction === 'down') {
    left = total - sync - parity(total - sync) - (isGpon(type) ? 30 : 4 + trailer) - 8 * onts
  } else {
    const others = (onts - 1) * (burst + header + parity(header))
    const mine = total - others - burst
    left = mine - parity(mine) - header
  }
  return result(mbps, gemParts(type, options), left / total)
}

/** Below 1 Gbps with one decimal in Mbps, above with two in Gbps. */
export const formatMbps = (mbps) => (mbps >= 1000 ? `${(mbps / 1000).toFixed(2)} Gbps` : `${mbps.toFixed(1)} Mbps`)

/** For the small spaces: `2.35G`, `941M`. */
export const formatShort = (mbps) => (mbps >= 1000 ? `${(mbps / 1000).toFixed(2)}G` : `${mbps.toFixed(0)}M`)
