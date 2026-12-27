---
title: Theoretical maximum speed calculator
section: Calculators
nav_title: Maximum speed
nav_order: 1
has_children: false
description: Tool for calculating the maximum download and upload speeds
---

The speed of a line is never the one written on the box: a part is used by the headers. Choose the fibre, the interface between the ONT and the router and the LAN to see how much is left for a download and for an upload, and which one is the limit. Choose *None* to leave out a part: for example a router with the ONT inside has no interface between the two.

<SpeedCalculator />

# How it is calculated

- It is the speed of a TCP download or upload with full frames, when nobody else uses the line. The small packets that go in the other direction, to confirm the data, are not counted.
- **Ethernet**: each frame also has 8 bytes of preamble and 12 of pause. The speed is the same in the two directions.
- **LAN**: PPPoE, MAP and the VLAN of the operator end at the router, so on the LAN there is only IPv4 or IPv6. The packets are still the ones that fit in the MTU of the line: with PPPoE they have 1452 bytes of data also on the LAN.
- **FTTR**: the fibre inside the house, see [FTTR](/fttr-standard). It works like GPON, but with 2.488 Gbps in both directions and 24 bytes before each turn. It is counted without FEC, that is optional, up to the unit in the room: its Wi-Fi or its Ethernet port can be slower.
- **Profile**: the speed that you buy, when it is less than the one of the line. It is counted on the Ethernet frames, without preamble and pause. Some operators count it in another way, or give a little more.
- The **MTU** is the one of the Ethernet link, before PPPoE and MAP: with PPPoE and 1500 the MTU of the connection is 1492.
- Many systems use the **TCP timestamps**, that take 12 more bytes: a 1 Gbps link goes from 949 to 941 Mbps.

## Download on the fibre

- **GPON**: 38880 bytes every 125 µs. Each of these frames starts with 30 bytes, plus 8 for each entry of the bandwidth map: the calculator counts one entry for each ONT, some operators use more. Each Ethernet frame has a GEM header of 5 bytes and has no preamble.
- **XG-PON and XGS-PON**: the FEC is always on and takes about 13% of the line, so of the 9.95 Gbps only 8.67 are left. The XGEM header is 8 bytes.
- **EPON and 10G-EPON**: the frames are the ones of Ethernet, with preamble and pause. EPON is counted without FEC, that is optional; at 10 Gbps it is always on and takes 12.9%, see [EPON standard](/epon-standard).

## Upload on the fibre

The ONTs take turns to send, and before each turn there is a pause and a preamble for the receiver of the operator. The calculator counts a short turn for each ONT every 125 µs, even when it has nothing to send, and gives all the rest to yours: how it really works depends on the OLT.

| Line    | Speed       | Before each turn | Headers of each turn | FEC                   |
| ------- | ----------- | ---------------- | -------------------- | --------------------- |
| GPON    | 1.244 Gbps  | 12 bytes         | 5 bytes              | optional, RS(255,239) |
| XG-PON  | 2.488 Gbps  | 32 bytes         | 12 bytes             | RS(248,232)           |
| XGS-PON | 9.953 Gbps  | 256 bytes        | 12 bytes             | RS(248,216)           |
| EPON and 10G-EPON 10/1 | 1 Gbps | not counted | not counted     | optional, not counted |
| 10G-EPON 10/10 | 10 Gbps | not counted  | not counted          | RS(255,223)           |

- The values before each turn are the ones recommended by G.984.2, G.987.3 and G.9807.1: the OLT can use longer ones. On XG-PON and XGS-PON the OLT can turn off the FEC of the upload: here it is always on.
- On EPON the turns and their messages are not counted, because they depend on the OLT: the real speed is lower, mostly in upload.
