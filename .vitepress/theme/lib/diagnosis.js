/*
 * Guided diagnosis of the FAQ. A step has a `question` with its `answers`, or it is a result: a `title`, what to `try` and
 * the `links` to the pages that explain it. The names of the steps are only used inside this file.
 */
export const start = 'what'

export const steps = {
  what: {
    question: 'What is the problem?',
    answers: [
      ['There is no Internet', 'state'],
      ['It works, but it is slow', 'slow'],
      ['Some sites, or one device, do not work', 'partial'],
      ['It stops after some hours or days', 'stops'],
      ['The router does not see the stick, or the link is slow', 'link'],
      ['I cannot open the page of the ONT', 'access'],
      ['The ONT does not start any more', 'brick']
    ]
  },
  state: {
    question: 'What is the state of the ONU?',
    hint: 'It is a value from O1 to O7, in the web page or in the shell of the ONT.',
    answers: [
      ['O1', 'signal'],
      ['O2, O3 or O4', 'serial'],
      ['O5, then it goes back', 'loop'],
      ['O5, and it stays there', 'identity'],
      ['O7', 'stop'],
      ['I cannot read it', 'lights']
    ]
  },
  lights: {
    question: 'What do the lights of the ONT say?',
    hint: 'The names change with the brand. The sticks usually have none.',
    answers: [
      ['LOS is red, or PON is off', 'signal'],
      ['PON blinks', 'registering'],
      ['PON is on and steady', 'identity'],
      ['There are no lights', 'read']
    ]
  },
  identity: {
    question: 'Did the OLT send its configuration?',
    hint: 'If it did, the ONT has some GEM ports and some VLANs: on the Realtek ONTs "omcicli mib get 84" and "omcicli mib get 171" are not empty.',
    answers: [
      ['Yes', 'router'],
      ['No', 'cloned'],
      ['I do not know', 'cloned']
    ]
  },
  cloned: {
    question: 'Which values did you copy from the original ONT?',
    answers: [
      ['Only the serial number and the password', 'fake'],
      ['Also vendor ID, equipment ID and versions', 'original'],
      ['None, it is the original ONT', 'router']
    ]
  },
  original: {
    question: 'What was the original device?',
    answers: [
      ['A router with the fibre inside (HGU)', 'veip'],
      ['A box with only the Ethernet port (SFU)', 'proprietary'],
      ['I do not know', 'veip']
    ]
  },
  router: {
    question: 'What does the router receive from the ONT?',
    hint: 'Capture the traffic on the port of the ONT, or look at the log of the connection.',
    answers: [
      ['Nothing: the requests go out and nobody answers', 'vlan'],
      ['The answers come with another VLAN', 'wrongvlan'],
      ['It answers, but user or password are refused', 'login'],
      ['I do not know', 'vlan']
    ]
  },
  slow: {
    question: 'What is slow?',
    answers: [
      ['The upload, only to far servers', 'buffer'],
      ['The upload, to all the servers', 'upload'],
      ['It never goes over 1 Gbps', 'interface'],
      ['The results change with the speed test', 'speedtest'],
      ['Everything, a little less than the contract', 'overhead']
    ]
  },
  partial: {
    question: 'What does not work?',
    answers: [
      ['Some sites stay loading, on all the devices', 'mtu'],
      ['Only one device', 'device']
    ]
  },
  link: {
    question: 'What does the router say?',
    answers: [
      ['It does not recognise the stick', 'module'],
      ['It sees the stick, but the link is off or at 1 Gbps', 'interface']
    ]
  },

  signal: {
    title: 'The ONT does not receive the OLT',
    try: ['Check that the PON is the right one: GPON, XGS-PON and EPON do not work together.', 'Green (APC) and blue (UPC) connectors must not be mixed.', 'Clean the connectors, then read the received power and compare it with the original ONT.'],
    links: [['It stays in O1', '/faq#it-stays-in-o1'], ['Laser classes and optical power', '/optical-power']]
  },
  serial: {
    title: 'The OLT does not accept this serial number',
    try: ['Check the serial number again, letter by letter.', 'Read it back after a restart: some commands change only a copy.', 'Turn off the original ONT.'],
    links: [['It stays between O2 and O4', '/faq#it-stays-between-o2-and-o4'], ['Values to copy', '/clone-ont#_1-read-the-values-of-the-original-ont']]
  },
  loop: {
    title: 'The OLT refuses the ONT, or the signal is bad',
    try: ['Check the PLOAM password, and if the ONT wants it in ASCII or in hexadecimal.', 'Read the received power.', 'Copy also the other values of the original ONT.'],
    links: [['It reaches O5 and goes back', '/faq#it-reaches-o5-and-goes-back'], ['O2-O5 loop', '/gpon-auth#o2-o5-loop']]
  },
  registering: {
    title: 'The ONT sees the OLT, but it is not registered',
    try: ['Check the serial number and the PLOAM password.', 'Turn off the original ONT.', 'Read the received power: with a bad signal the registration starts again and again.'],
    links: [['It stays between O2 and O4', '/faq#it-stays-between-o2-and-o4'], ['It reaches O5 and goes back', '/faq#it-reaches-o5-and-goes-back']]
  },
  stop: {
    title: 'The OLT turned off this serial number',
    try: ['Disconnect the ONT.', 'Contact the ISP: only the OLT can turn it on again.'],
    links: [['It is in O7', '/faq#it-is-in-o7']]
  },
  read: {
    title: 'First read the state of the ONU',
    try: ['Use the command of your chipset, from the shell of the ONT.', 'If you cannot enter, look at the page of your ONT for the login or for the serial console.'],
    links: [['Commands to read the state', '/faq#where-to-start'], ['Find your ONT', '/find-ont'], ['Serial console', '/ttl-uart-adapter']]
  },
  fake: {
    title: 'The OLT probably does not like the identity of the ONT',
    try: ['Copy also vendor ID, equipment ID, hardware and software versions.', 'Check the PLOAM password: some OLTs show O5 even when it is wrong.', 'Restart the ONT and read the values again.'],
    links: [['Fake O5', '/gpon-auth#fake-o5-status'], ['Values to copy', '/clone-ont#_1-read-the-values-of-the-original-ont']]
  },
  veip: {
    title: 'The OLT may want a VEIP, and your ONT may have only a PPTP',
    try: ['See which one the original ONT has: ME 329 is a VEIP, ME 11 a PPTP.', 'See what yours has, and use a stick or a firmware with the right one.', 'Check also the number of the port.'],
    links: [['VEIP or PPTP', '/faq#the-profile-is-for-a-veip-and-the-ont-has-a-pptp-or-the-other-way-round'], ['ONTs with a VEIP', '/find-ont'], ['If it is not this: proprietary MEs', '/faq#the-olt-uses-proprietary-mes']]
  },
  proprietary: {
    title: 'The OLT may use commands that your ONT does not know',
    try: ['Look in the log of the OMCI for unknown MEs and for errors.', 'On the Realtek ONTs try OMCI_OLT_MODE and OMCI_FAKE_OK.', 'An ONT of the same brand as the OLT has more chances.'],
    links: [['Proprietary MEs', '/faq#the-olt-uses-proprietary-mes'], ['OMCI PCAP Analyzer', '/omcipcap'], ['VEIP or PPTP', '/faq#the-profile-is-for-a-veip-and-the-ont-has-a-pptp-or-the-other-way-round']]
  },
  vlan: {
    title: 'Check the VLAN and the connection on the router',
    try: ['Set the VLAN of your ISP: the ONT usually does not add it.', 'Check if the line wants PPPoE or DHCP.', 'Some ISPs keep the old MAC address: leave the router disconnected for a few minutes, or copy the MAC.'],
    links: [['O5 without Internet', '/faq#it-is-in-o5-but-there-is-no-internet'], ['Values of the router', '/clone-ont#the-values-of-the-router']]
  },
  wrongvlan: {
    title: 'The ONT does not change the VLAN of the answers',
    try: ['On the FS.com sticks and their clones there is a setting for it.', 'Paste the rules of the OLT in the parser, to see what they should do.'],
    links: [['Answers with another VLAN', '/faq#the-answers-come-with-another-vlan'], ['VLAN table parser', '/gpon-omci-vlan-parser']]
  },
  login: {
    title: 'The ONT works: the problem is in the login',
    try: ['Check user and password of the PPPoE.', 'Turn off the original router: many ISPs allow only one connection.', 'Ask the ISP if the line needs its MAC address or a DHCP option.'],
    links: [['Values of the router', '/clone-ont#the-values-of-the-router']]
  },
  buffer: {
    title: 'The buffer of the ONT is too small',
    try: ['Limit the upload on the router a little under the speed of the line, and test again.', 'Accept the pause frames on the port of the ONT, if the ONT sends them.'],
    links: [['Slow upload', '/slow-upload'], ['Speed tests, under the hood', '/congestion-control']]
  },
  upload: {
    title: 'Look at the stick first',
    try: ['With a Realtek stick at 2.5G there is a known problem, with its solutions.', 'With the others, try the link at 1 Gbps: if it is better, the problem is between the router and the ONT.'],
    links: [['Slow upload of the Realtek sticks', '/chipset-realtek-rtl960x#slow-upload'], ['The upload is slow', '/faq#the-upload-is-slow']]
  },
  interface: {
    title: 'The router and the ONT do not agree on the speed of the link',
    try: ['Check that both have the same interface, for example HSGMII or 2500BASE-X.', 'Turn off the negotiation and set the speed by hand, on both sides.', 'Check that the network card and the switch of the computer go over 1 Gbps too.'],
    links: [['The link is not at 2.5 Gbps', '/faq#the-link-is-not-at-2-5-gbps'], ['SFP interfaces', '/sfp-interfaces']]
  },
  speedtest: {
    title: 'It is normal, but it can tell where the limit is',
    try: ['Compare one connection and eight connections to the same far server.', 'Use a cable, and not the Wi-Fi.'],
    links: [['Speed tests, under the hood', '/congestion-control']]
  },
  overhead: {
    title: 'It is probably the normal limit',
    try: ['A part of the speed is used by the headers and by the FEC.', 'A link at 1 Gbps never gives more than about 940 Mbps.'],
    links: [['Maximum speed calculator', '/speed-gpon-eth']]
  },
  mtu: {
    title: 'It is almost always the MTU',
    try: ['With PPPoE use an MTU of 1492.', 'Turn on the MSS clamping on the router.'],
    links: [['Some sites do not open', '/faq#some-sites-do-not-open']]
  },
  device: {
    title: 'The cause is in the router or in that device',
    try: ['Check DNS, IPv6, MTU and the firewall.', 'The ONT does not see which device sent the packet.'],
    links: [['Only one device does not work', '/faq#only-one-device-does-not-work']]
  },
  module: {
    title: 'The router does not accept the stick, or reads it too early',
    try: ['Look for an option to allow the modules of other brands.', 'Remove the stick and insert it again when the router is on.', 'Read its EEPROM.'],
    links: [['The router does not recognise the stick', '/faq#the-router-does-not-recognise-the-stick'], ['Read the EEPROM', '/ont-ethtool-print-eeprom']]
  },
  stops: {
    title: 'Look at the temperature and at the state',
    try: ['A stick works at 60-70 °C, but it needs some air.', 'If the state leaves O5 it is the line, if it stays in O5 look at the router.', 'See if a restart is enough, or if the stick must be removed.'],
    links: [['It stops after some hours or days', '/faq#it-stops-after-some-hours-or-days']]
  },
  access: {
    title: 'The computer must be in the network of the ONT',
    try: ['Give the computer an address in the same network as the ONT, without VLAN and PPPoE.', 'Try without the fibre: some ISPs close the access after O5.', 'If nothing answers, use the serial port.'],
    links: [['The page of the ONT does not open', '/faq#the-page-of-the-ont-does-not-open'], ['Find your ONT', '/find-ont'], ['Serial console', '/ttl-uart-adapter']]
  },
  brick: {
    title: 'Do not write anything else, and connect the serial port',
    try: ['If something appears on the serial port, it can almost always be recovered.', 'Start from the other image, if there are two.'],
    links: [['It does not start any more', '/faq#it-does-not-start-any-more'], ['Serial console', '/ttl-uart-adapter']]
  }
}

/** The questions and the answers given, as `answers` in order: `[[question, answer], ...]`, and the step where they lead. */
export function follow(answers) {
  const path = []
  let name = start
  for (const index of answers) {
    const [text, next] = steps[name].answers[index]
    path.push([steps[name].question, text])
    name = next
  }
  return { name, step: steps[name], path }
}

/** Address of the form for a new issue, with the answers already written. */
export function issueUrl({ path, step }) {
  const problem = [...path.map(([question, answer]) => `- ${question} ${answer}`), `- Suggested: ${step.title}`, '', 'What I have already tried:', ''].join('\n')
  return `https://github.com/hack-gpon/hack-gpon.github.io/issues/new?${new URLSearchParams({ template: 'problem.yml', problem })}`
}
