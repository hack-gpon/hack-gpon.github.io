/** What is shown when a link to a page is pasted in a chat or in a forum. */

const kinds = { sfp: 'SFP stick', ont: 'ONT', hgu: 'router' }

/** One line on a device, from its "Hardware Specifications": only what is known. */
export function deviceSummary({ type, kind, chips, speed, access }) {
  const chipset = [...new Set(chips.map((c) => c.model))].slice(0, 2).join(', ')
  const parts = [
    [type, kinds[kind]].filter(Boolean).join(' '),
    chipset,
    speed && `${speed} Ethernet`,
    access.length && `access by ${access.join(', ')}`
  ]
  return `${parts.filter(Boolean).join(' · ')}. Hardware, login, commands and firmware.`
}

/** File of the first photo of a page, in `public/assets/img/`. */
export function firstImage(source) {
  return /<ImageFigure\b[^>]*?\sfile="([^"]+\.(?:jpe?g|png))"/i.exec(source)?.[1].replace(/\\/g, '/')
}
