---
title: Theoretical maximum speed calculator
has_children: false
nav_order: 4
description: Tool for calculating maximum speeds
---

The speed of a line is never the one written on the box: a part is used by the headers. Choose the fibre and the interface between the stick and the router to see how much is left for a download, and which of the two is the limit.

<SpeedCalculator />

# How it is calculated

- It is the speed of a TCP download with full frames, when nobody else uses the line. The upload is different: it also depends on how the operator gives the turns to the ONTs.
- **Ethernet**: each frame also has 8 bytes of preamble and 12 of pause.
- **GPON**: 38880 bytes every 125 µs. Each of these frames starts with 30 bytes, plus 8 for each entry of the bandwidth map: the calculator counts one entry for each ONT, some operators use more. Each Ethernet frame has a GEM header of 5 bytes and has no preamble.
- **XG-PON and XGS-PON**: the FEC is always on and takes about 13% of the line, so of the 9.95 Gbps only 8.67 are left. The XGEM header is 8 bytes.
- **EPON and 10G-EPON**: the frames are the ones of Ethernet, with preamble and pause. EPON is counted without FEC, that is optional; on [10G-EPON](/epon-standard) it is always on and takes 12.9%. The messages that give the turns to the ONTs are not counted, because they depend on the OLT: the real speed is a little lower.
- The **MTU** is the one of the Ethernet link, before PPPoE and MAP: with PPPoE and 1500 the MTU of the connection is 1492.
- Many systems use the **TCP timestamps**, that take 12 more bytes: a 1 Gbps link goes from 949 to 941 Mbps.
