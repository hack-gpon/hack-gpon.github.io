import CryptoJS from 'crypto-js'

// Default-credential generators for ONTs whose web/shell/SSH password is
// derived from a public identifier (the GPON serial number, the MAC address or
// the firmware version). Each variant mirrors the Python snippet documented on
// the corresponding device page; the <OntPassword> component renders the form
// and, optionally, that original script side by side.
//
// A variant is { id, fields, generate }. `fields` drives the form inputs and
// their validation; `generate(values)` returns the credentials as an array of
// { label, value } rows (typically Username + Password).

/** Keep only hex digits, lower-cased: turns any MAC notation into "aabbccddeeff". */
function macHex(mac) {
  return (mac || '').toLowerCase().replace(/[^0-9a-f]/g, '')
}

/** Nokia G-010S-A (TELUS firmware): ONTUSER password from the firmware version. */
function nokiaTelus(version) {
  const KEY = '10f5a403164a84491616c08511cb05ea2c492c162956c9973c4b3fbdba7c3281'
  const v = version.toUpperCase()
  // The 3 characters at offset 9-11 of IMAGEVERSION, e.g. "JJI" for
  // "3FE46398HJJI05"; a 3-character input is taken as already being that code.
  const code = v.length > 3 ? v.slice(9, 12) : v
  const message = CryptoJS.enc.Hex.parse('391075') // bytes 0x39 0x10 0x75
    .concat(CryptoJS.enc.Utf8.parse(code))
    .concat(CryptoJS.enc.Utf8.parse('mp'))
    .concat(CryptoJS.enc.Hex.parse(KEY))
  const digest = CryptoJS.SHA256(message)
  return CryptoJS.enc.Base64.stringify(digest).slice(0, 12)
}

export const ONT_PASSWORD_VARIANTS = {
  'nokia-g010sa-telus': {
    id: 'nokia-g010sa-telus',
    fields: [
      {
        name: 'version',
        label: 'Firmware version (IMAGEVERSION or the 3-character code)',
        placeholder: '3FE46398HJJI05',
        pattern: '([0-9A-Za-z]{3}|[0-9A-Za-z]{9,})',
        invalid: 'Enter the full IMAGEVERSION (e.g. 3FE46398HJJI05) or the 3 characters (e.g. JJI).'
      }
    ],
    generate: ({ version }) => [
      { label: 'Username', value: 'ONTUSER' },
      { label: 'Password', value: nokiaTelus(version) }
    ]
  },

  'cig-g97s': {
    id: 'cig-g97s',
    fields: [
      {
        name: 'serial',
        label: 'GPON serial number (as printed by the login prompt)',
        placeholder: 'ALCLa1b2c3d4',
        pattern: '[0-9A-Za-z]{4}[0-9A-Fa-f]{8}',
        invalid: 'Enter a serial in the format VNDRxxxxxxxx, e.g. ALCLa1b2c3d4.'
      }
    ],
    // SHA-256 of the serial with the vendor prefix upper-case and the last 8
    // characters lower-case. The digest (64 hex chars) is the ONTUSER password.
    generate: ({ serial }) => {
      const normalized = serial.slice(0, 4).toUpperCase() + serial.slice(4).toLowerCase()
      const password = CryptoJS.SHA256(CryptoJS.enc.Utf8.parse(normalized))
        .toString(CryptoJS.enc.Hex)
      return [
        { label: 'Username', value: 'ONTUSER' },
        { label: 'Password', value: password }
      ]
    }
  },

  'calix-halny': {
    id: 'calix-halny',
    fields: [
      {
        name: 'mac',
        label: 'MAC address',
        placeholder: '00:11:22:AA:BB:CC',
        pattern: '([0-9A-Fa-f]{2}[:\\-\\.]?){5}[0-9A-Fa-f]{2}',
        invalid: 'Enter a 12-digit MAC address, e.g. 00:11:22:AA:BB:CC.'
      }
    ],
    // Firmware <= V7.0.5: 9k0J$5JKJPr(F@aL + last 3 octets in lowercase hex.
    generate: ({ mac }) => [
      { label: 'Username', value: 'admin' },
      { label: 'Password', value: '9k0J$5JKJPr(F@aL' + macHex(mac).slice(-6) }
    ]
  },

  'tplink-xz000g7': {
    id: 'tplink-xz000g7',
    fields: [
      {
        name: 'mac',
        label: 'LAN MAC address',
        placeholder: '02:00:00:12:34:56',
        pattern: '([0-9A-Fa-f]{2}[:\\-\\.]?){5}[0-9A-Fa-f]{2}',
        invalid: 'Enter a 12-digit MAC address, e.g. 02:00:00:12:34:56.'
      }
    ],
    // v1.20 TR: TsPeLbN + last 4 bytes of the LAN MAC in upper-case hex.
    generate: ({ mac }) => [
      { label: 'Username', value: 'admin' },
      { label: 'Password', value: 'TsPeLbN' + macHex(mac).slice(-8).toUpperCase() }
    ]
  },

  'sercomm-fg1000b-1und1': {
    id: 'sercomm-fg1000b-1und1',
    fields: [
      {
        name: 'serial',
        label: 'GPON serial number (Modem-ID on the sticker)',
        placeholder: 'SMBS12345678',
        pattern: '.*[0-9A-Za-z]{5}',
        invalid: 'Enter the GPON serial number (at least 5 characters).'
      }
    ],
    // 1&1 variant: G6m%Z + the last 5 characters of the GPON serial number.
    generate: ({ serial }) => [
      { label: 'Username', value: '1UND1' },
      { label: 'Password', value: 'G6m%Z' + serial.slice(-5) }
    ]
  }
}

/**
 * Generate the credentials for a variant. `values` maps each field name to its
 * raw input. Returns an array of { label, value } rows.
 */
export function ontPassword(variantId, values) {
  const variant = ONT_PASSWORD_VARIANTS[variantId]
  if (!variant) throw new Error(`Unknown ONT password variant: ${variantId}`)
  return variant.generate(values)
}
