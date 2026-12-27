/*
 * Meaning of the names of the Nokia / Alcatel-Lucent ONTs, e.g. `G-010S-P`. The base is the slide "7360 Hardware: ONT
 * Naming" (`public/assets/img/ont-nokia-naming.jpg`), the newer letters come from the manuals and from the models.
 */

/** All the codes of each part, in the order of the name. */
export const nokiaKey = [
  { id: 'pon', title: 'PON', codes: [['G', 'GPON'], ['XS', 'XGS-PON'], ['E', 'EPON'], ['I', 'GPON, old indoor models'], ['O', 'GPON, old outdoor models']] },
  { id: 'phones', title: 'Phone ports', codes: [['0-9', 'how many']] },
  { id: 'lan', title: 'Ethernet ports', codes: [['0-9', 'how many, of all speeds']] },
  { id: 'rf', title: 'TV (RF)', codes: [['0', 'no coaxial output'], ['1', 'coaxial output']] },
  {
    id: 'port',
    title: 'Main interface',
    codes: [['S', 'SFP stick'], ['G', 'Gigabit Ethernet, also 2.5G'], ['X', '10 Gigabit Ethernet'], ['W', 'Wi-Fi'], ['E', 'Fast Ethernet'], ['P', 'PoE'], ['V', 'VDSL'], ['H', 'HPNA'], ['M', 'MoCA']]
  },
  { id: 'maker', title: 'Made by', codes: [['A-M', 'Nokia / Alcatel-Lucent'], ['P-Y', 'another manufacturer'], ['Z', 'rebranded product']] }
]

/** Models of the two PONs that have no page, but show the other letters. */
export const nokiaOthers = {
  GPON: [{ name: 'G-240W-A' }, { name: 'G-241W-A' }, { name: 'G-140W-C' }, { name: 'I-240W-A' }, { name: 'I-010G-V' }, { name: 'O-010S-P' }, { name: 'E-240W-A' }, { name: 'E-140W-P', maker: 'T&W' }],
  'XGS-PON': [{ name: 'XS-010S-Z', maker: 'Zaram', link: '/xgs/ont-zaram-zxos11npi/' }, { name: 'XS-250WX-A' }]
}

const codes = Object.fromEntries(nokiaKey.map((p) => [p.id, Object.fromEntries(p.codes)]))
const count = (n, one) => (n === '0' ? 'none' : `${n} ${one}${n === '1' ? '' : 's'}`)

/** The only one with a letter from A to M that Nokia does not make. */
const exceptions = ['G-010G-D']

/** Splits a name in its parts: `[{ id, code, title, text }]`, empty when the name has another form. */
export function nokiaName(name) {
  const [, pon, phones, lan, rf, port, maker] = /^(G|XS|E|I|O)-(\d)(\d)([01])([A-Z]{1,2})-([A-Z])$/.exec(name) ?? []
  if (!pon || [...port].some((l) => !codes.port[l])) return []
  const made = maker <= 'M' ? 'A-M' : maker === 'Z' ? 'Z' : maker >= 'P' ? 'P-Y' : ''
  const text = {
    pon: codes.pon[pon],
    phones: count(phones, 'port'),
    lan: count(lan, 'port'),
    rf: codes.rf[rf],
    port: [...port].map((l) => codes.port[l]).join(' and '),
    // the slide gives A-M and P-Z, nothing for the two letters between them
    maker: exceptions.includes(name) ? 'another manufacturer, it is the exception' : (codes.maker[made] ?? '')
  }
  const code = { pon, phones, lan, rf, port, maker }
  return nokiaKey.map(({ id, title }) => ({ id, title, code: code[id], text: text[id] }))
}

/** Name of the model in the title of a page. */
export const nokiaModel = (title) => /\b(?:G|XS)-\d{3}[A-Z]-[A-Z]\b/.exec(title)?.[0]
