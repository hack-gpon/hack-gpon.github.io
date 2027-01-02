/** Messages between the OLT and the ONU during the activation: see the sources of the page about the states of the ONU. */
export const onuStates = [
  { id: 'O1', name: 'Initial' },
  { id: 'O2', name: 'Standby' },
  { id: 'O3', name: 'Serial no.' },
  { id: 'O4', name: 'Ranging' },
  { id: 'O5', name: 'Operation' }
]

/**
 * `state` is the state of the ONU while the message travels, `from` who sends it. `blocked` is a message that the
 * OLT does not send, `problem` a step where something is wrong.
 */
export const scenarios = [
  {
    id: 'normal',
    name: 'Normal',
    steps: [
      { state: 'O1', text: 'The ONU is on, with the laser off. It waits for the light of the OLT and synchronizes with it.' },
      { state: 'O2', from: 'olt', message: 'Upstream_Overhead', text: 'The OLT tells how to transmit: delimiter, power level and pre-assigned delay.' },
      { state: 'O3', from: 'olt', message: 'SN request', text: 'The OLT asks if there are new ONUs.' },
      { state: 'O3', from: 'onu', message: 'Serial_Number_ONU', text: 'The ONU answers with its serial number.' },
      { state: 'O3', from: 'olt', message: 'Assign_ONU-ID', text: 'The OLT gives an ONU-ID to that serial number.' },
      { state: 'O4', from: 'olt', message: 'Ranging request', text: 'The OLT measures how far the ONU is.' },
      { state: 'O4', from: 'onu', message: 'Serial_Number_ONU', text: 'The ONU answers with its serial number and its ONU-ID: the OLT measures the time of the answer.' },
      { state: 'O4', from: 'olt', message: 'Ranging_Time', text: 'The OLT sends the compensation delay, so that the turns of the ONUs do not overlap.' },
      { state: 'O5', from: 'olt', message: 'Request_Password', text: 'The ONU is in operation. The OLT can ask for the PLOAM password.' },
      { state: 'O5', from: 'onu', message: 'Password', text: 'The ONU answers with its password.' },
      { state: 'O5', from: 'olt', message: 'OMCI: VLAN', text: 'The OLT accepts the ONU and configures it with the OMCI, VLANs included: now the line works.' }
    ]
  },
  {
    id: 'fake',
    name: 'Fake O5',
    steps: [
      { state: 'O3', from: 'onu', message: 'Serial_Number_ONU', text: 'The ONU answers with a serial number that is not the expected one. This OLT goes on anyway.' },
      { state: 'O4', from: 'olt', message: 'Ranging_Time', text: 'The ranging works as usual.' },
      { state: 'O5', from: 'olt', message: 'Request_Password', text: 'The ONU is in O5, and looks fine.' },
      { state: 'O5', from: 'onu', message: 'Password', text: 'The password, or another identity value, can be wrong too: the ONU stays in O5.' },
      { state: 'O5', from: 'olt', message: 'OMCI: VLAN', blocked: true, problem: true, text: 'The OLT does not send the VLAN configuration (ME 84 and ME 171): O5, but no Internet.' }
    ]
  },
  {
    id: 'loop',
    name: 'O2-O5 loop',
    steps: [
      { state: 'O2', from: 'olt', message: 'Upstream_Overhead', text: 'The activation starts as usual.' },
      { state: 'O3', from: 'onu', message: 'Serial_Number_ONU', text: 'The ONU sends its serial number.' },
      { state: 'O4', from: 'olt', message: 'Ranging_Time', text: 'The ranging works as usual.' },
      { state: 'O5', from: 'olt', message: 'Deactivate_ONU-ID', problem: true, text: 'The ONU reaches O5, but the OLT does not accept its identity and sends it back, for example with this message.' },
      { state: 'O1', problem: true, text: 'The ONU starts again from the beginning, and the same happens every time. It can also be a received power that is too low.' }
    ]
  },
  {
    id: 'back',
    name: 'O5 to O1',
    steps: [
      { state: 'O5', text: 'The ONU is in operation, but it is not registered on the OLT.' },
      { state: 'O5', from: 'olt', message: 'Deactivate_ONU-ID', problem: true, text: 'The OLT tells the ONU to leave its ONU-ID.' },
      { state: 'O1', problem: true, text: 'The ONU is again in O1, although the fibre was never disconnected.' }
    ]
  }
]

export const stepSeconds = 4.5
const travel = { start: 0.4, seconds: 2.4 }

/** Step of the scenario at this time, and how far its message is, from 0 to 1. */
export function activationState(steps, time) {
  const now = time % (steps.length * stepSeconds)
  const index = Math.min(steps.length - 1, Math.floor(now / stepSeconds))
  return { index, at: Math.min(1, Math.max(0, (now - index * stepSeconds - travel.start) / travel.seconds)) }
}

/** Time to show a step without the animation: its message is half way. */
export const stepTime = (index) => index * stepSeconds + travel.start + travel.seconds / 2
