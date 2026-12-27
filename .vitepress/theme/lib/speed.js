/*
 * Theoretical maximum speed of a TCP download on Ethernet and on the downstream of a PON.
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
 * Downstream of a PON. `allocations` are the entries of the bandwidth map, at least one for each ONT that is online.
 * GPON: the FEC is optional, RS(255,239). XG-PON and XGS-PON: it is always on, 627 codewords RS(248,216) for each frame.
 * EPON: normal Ethernet frames, with the LLID in the preamble. On 10G-EPON the FEC is always on: 4 blocks of 31.
 */
export function ponSpeed(type, { allocations = 32, fec = false, ...options }) {
  if (type === 'epon' || type === '10g-epon') {
    const text = 'Preamble, with the LLID that tells which ONT the frame is for'
    return type === 'epon' ? ethernetSpeed(1000, options, 1, text) : ethernetSpeed(10000, options, 27 / 31, text)
  }
  const frame = frameParts(options)
  const size = sum(frame)
  if (type === 'gpon') {
    const total = 38880
    const parity = fec ? Math.ceil(total / 255) * 16 : 0
    const overhead = 30 + 8 * allocations
    // a GEM frame carries up to 4095 bytes
    const gem = part('gem', 'line', 'GEM', 5 * Math.ceil(size / 4095), 'GEM header: it tells which service the frame belongs to')
    return result(2488.32, [gem, ...frame], (total - parity - overhead) / total)
  }
  const total = 155520
  // header, bandwidth map and the trailer, that only XGS-PON has
  const overhead = 4 + 8 * allocations + 4
  const gem = part('gem', 'line', 'XGEM', 8, 'XGEM header: it tells which service the frame belongs to')
  const padding = (4 - (size % 4)) % 4
  const parts = [gem, ...frame, ...(padding ? [part('padding', 'line', 'Padding', padding, 'The XGEM frames are multiple of 4 bytes')] : [])]
  return result(9953.28, parts, (627 * 216 - overhead) / total)
}

/** Below 1 Gbps with one decimal in Mbps, above with two in Gbps. */
export const formatMbps = (mbps) => (mbps >= 1000 ? `${(mbps / 1000).toFixed(2)} Gbps` : `${mbps.toFixed(1)} Mbps`)
