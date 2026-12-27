/*
 * Electrical interfaces used between a SFP module and its host. Their names get a tooltip with the speed and a
 * link to their section of the "SFP interfaces" page (`sfp/sfp-interfaces.md`) in all the pages.
 */

export const sfpInterfacesPage = '/sfp-interfaces/'

/** `id` is the anchor of the section, `names` are the spellings used in the pages (the case is ignored). */
export const sfpInterfaces = [
  { id: 'sgmii', names: ['SGMII'], tooltip: '1 Gbps SFP interface' },
  { id: '1000base-x', names: ['1000BASE-X', '1000BASEX'], tooltip: '1 Gbps SFP interface' },
  { id: 'hsgmii', names: ['HSGMII', 'HiSGMII'], tooltip: '2.5 Gbps SFP interface' },
  { id: '2500base-x', names: ['2500BASE-X', '2500BASEX'], tooltip: '2.5 Gbps SFP interface' },
  { id: '5gbase-r', names: ['5GBASE-R'], tooltip: '5 Gbps SFP interface' },
  { id: '10gbase-r', names: ['10GBASE-R', 'SFI', 'XFI'], tooltip: '10 Gbps SFP interface' },
  { id: 'xgmii', names: ['XGMII'], tooltip: '10 Gbps SFP interface' },
  { id: 'xsgmii', names: ['XSGMII'], tooltip: '10 Gbps SFP interface' },
  { id: 'usxgmii', names: ['USXGMII'], tooltip: '10 Gbps SFP interface, also works at the lower speeds' }
]

const byName = new Map(sfpInterfaces.flatMap((i) => i.names.map((name) => [name.toLowerCase(), i])))
const pattern = new RegExp(`(?<![\\w-])(${[...byName.keys()].join('|')})(?![\\w-])`, 'gi')

/** Splits a text at the names of the interfaces: `[{ text, sfpInterface? }]`. */
export function splitSfpInterfaces(text) {
  return text
    .split(pattern)
    .map((part, i) => (i % 2 ? { text: part, sfpInterface: byName.get(part.toLowerCase()) } : { text: part }))
    .filter((part) => part.text)
}
