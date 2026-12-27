/*
 * Meaning of the names of the Nokia / Alcatel-Lucent ONTs, e.g. `G-010S-P`, from the slide "7360 Hardware: ONT Naming"
 * (`public/assets/img/ont-nokia-naming.jpg`). The slide is older than XGS-PON: `XS` and `X` come from the models.
 */
const pons = { G: 'GPON', XS: 'XGS-PON' }
const ports = { S: 'SFP stick', G: 'Gigabit Ethernet', X: '10 Gigabit Ethernet', W: 'Wi-Fi', E: 'Fast Ethernet', P: 'PoE', V: 'VDSL', H: 'HPNA', M: 'MoCA' }
const count = (n, one, many) => (n === '0' ? `no ${many}` : `${n} ${n === '1' ? one : many}`)

/** Splits a name in its parts: `[{ id, code, title, text }]`, empty when the name has another form. */
export function nokiaName(name) {
  const [, pon, phones, lan, rf, port, maker] = /^(G|XS)-(\d)(\d)([01])([A-Z])-([A-Z])$/.exec(name) ?? []
  if (!pon || !ports[port]) return []
  return [
    { id: 'pon', code: pon, title: 'PON', text: pons[pon] },
    { id: 'phones', code: phones, title: 'Phone ports', text: count(phones, 'phone port', 'phone ports') },
    { id: 'lan', code: lan, title: 'Ethernet ports', text: count(lan, 'port', 'ports') },
    { id: 'rf', code: rf, title: 'TV (RF)', text: rf === '1' ? 'coaxial output' : 'no coaxial output' },
    { id: 'port', code: port, title: 'Main interface', text: ports[port] },
    // the slide gives A-M and P-Z, nothing for the two letters between them
    { id: 'maker', code: maker, title: 'Made by', text: maker <= 'M' ? 'Nokia / Alcatel-Lucent' : maker >= 'P' ? 'another manufacturer' : '' }
  ]
}

/** Name of the model in the title of a page. */
export const nokiaModel = (title) => /\b(?:G|XS)-\d{3}[A-Z]-[A-Z]\b/.exec(title)?.[0]
