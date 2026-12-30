---
title: Slow upload to far servers
section: Guides
nav_title: Slow upload
nav_order: 4
has_children: false
description: Why the upload of some GPON and XGS-PON ONTs is slow only to far servers, how to recognise it and what to do
---

On some lines the upload is at full speed to a near server, and much slower to a far one. The operator is often blamed, but in many cases the cause is the ONT: its buffer is too small for the difference between the Ethernet port and the fibre.

It is known on both GPON and XGS-PON, with ONTs of different brands and chipsets, because it comes from how a PON is made: a fast Ethernet port in front of a slower upload, shared and used in turns.

# Why it happens

The PON does not know where a packet goes. The problem is between the Ethernet port and the fibre, and the latency only changes the shape of the traffic:

- The router sees only the speed of the Ethernet link, and sends its packets in bursts at that speed. The upload of the line is often lower: see the table below.
- The upstream is shared in time (TDMA): the ONT can only send [when the OLT tells it](/g_984_series), and in the meantime the packets keep arriving. What cannot leave waits in the buffer of the ONT.
- The buffer is often small. On the sticks with the [Lantiq](/chipset-lantiq-falc-on) chipset the memory for the packets is about 1.15 MB for everything, and the original settings give about 640 KB to the upstream queue, without an early drop and without telling the router to slow down[^peterpon].
- To fill a line TCP must have in flight the speed multiplied by the latency[^rfc6349]: at 1 Gbps they are about 0.6 MB with 5 ms, and 3.75 MB with 30 ms. The farther the server, the bigger the bursts can be.
- When the buffer is full the ONT drops the packets that arrive, often many in a row. TCP reads the loss as congestion and slows down, then it grows again a little at each round trip: with a far server it takes much longer, and the next burst fills the buffer again. With the same losses, twice the latency is about half the speed[^mathis].

|         | Ethernet port     | Upstream of the fibre, for the whole tree |
| ------- | ----------------- | ----------------------------------------- |
| GPON    | 1 or 2.5 Gbps     | 1.244 Gbps                                |
| XGS-PON | 2.5, 5 or 10 Gbps | 9.953 Gbps, about 8.67 without the FEC    |

The profile of the line can be lower still. On XGS-PON the fibre is faster, but a profile of 1 or 2.5 Gbps behind a port at 10 Gbps has the same problem.

<UploadBuffer caption="What waits in the ONT when the router sends a burst" />

How the speed of TCP changes after the losses, with real measures, is in [Congestion control and speed tests](/congestion-control).

On GPON it can also happen with a link at 1 Gbps, when the upload of the profile is lower, for example 1000/300.

# How to recognise it

1. Do a speed test to a near server and one to a far server, from a computer with a cable. If only the upload to the far one is slow, continue.
2. Limit the upload on the router a little under the speed of the line, for example to 900 Mbps, and repeat the far test:
   - if it is **faster**, the limit was the buffer of the ONT;
   - if it is **the same**, the limit is somewhere else: the path, the server or the computer.
3. With `iperf3` compare one stream and eight streams to the same far server (`-P 1` and `-P 8`). If one is slow and the eight together are fast, the limit is of each connection, and not of the line. Why it happens is in [Congestion control and speed tests](/congestion-control).
4. If the ONT shows the packets dropped by its upstream queue, read them before and after a test. A few drops are normal when a line is full: alone they do not prove that the buffer is the limit.

A slow upload to **all** the servers usually has another cause: with the 2.5G modes of the Realtek sticks see [Slow upload](/chipset-realtek-rtl960x#slow-upload).

# Which ONTs

What is known from the pages of the devices and from the reports of the users[^fibraclick]: it also depends on the firmware, on the OLT and on the router.

| ONT                                                             | Behaviour                                                                                                                                           |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| ONTs with a [Realtek](/chipset-realtek-rtl960x) chipset         | Small buffer: the problem is there, unless the ONT sends pause frames and the router accepts them. In the [datasheet of the RTL9601](https://github.com/Anime4000/RTL960x/blob/main/Docs/RTL9601-CG_Datasheet_Pre-1.0.pdf) a port over its input bandwidth limit either sends a pause frame or drops the packet, according to how it is configured                                                   |
| [ZTE F6005](/ont-zte-f6005#known-bugs) (Realtek)                | The newer firmwares (V6.0.10N20, V6.0.10P2N18, V6.0.10P2N19) send pause frames                                                                      |
| [ZTE F6005v3](/ont-zte-f6005v3) (ZTE)                           | Large buffer, no problem                                                                                                                            |
| ONTs with a [HiSilicon](/chipset-hisilicon) chipset             | Large buffer, no problem                                                                                                                            |
| [Lantiq](/chipset-lantiq-falc-on) sticks, original firmware     | The problem is there                                                                                                                                |
| Lantiq sticks with [Peter-Pon](/firmware-peter-pon)             | From `r704` it sends pause frames when the upload queue fills: with a server at 157 ms from about 200 to about 370 Mbps. From `r709` also with the link at 1 Gbps |
| [LEOX LXT-010S-H](/ont-leox-lxt-010s-h)                         | Reported to send pause frames according to how full its upstream queue is                                                                           |
| [Nokia XS-010X-Q](/xgs/ont-nokia-xs-010x-q#fix-upload-speed) (XGS-PON) | Solved with a buffer of a fixed size, instead of the dynamic one                                                                             |

# What to do

## On the router

- **Accept the pause frames** (IEEE 802.3x flow control) on the port of the ONT. It only helps if the ONT sends them. On Linux and OpenWrt, where the driver supports it:
  ```sh
  ethtool -a eth1          # what is active now
  ethtool -A eth1 rx on    # accept the pause frames
  ```
- **Limit the upload** a little under the speed of the line, with SQM and CAKE or with the limit of the switch port. The queue is then in the router, that has more memory and can treat each connection on its own. It works with any ONT, but it needs a router fast enough, and the limit must be changed if the profile changes.
- On MikroTik there are the commands for both in [GPON upstream flooding](/mikrotik#gpon-upstream-flooding).

## On the ONT

- Update the firmware, if there is one that manages the buffer better: see the table above.
- With a link at 1 Gbps the difference with the fibre is smaller, but so is the maximum download.

# Pause frames or bigger buffers

The pause frames are a workaround more than a solution:

- the router, the switch or the network card after the ONT must accept them, and many do not, or have them off;
- a pause stops all the traffic of the link, without a difference between connections or priorities;
- if the other side does not stop, the ONT drops the packets as before;
- some OLTs turn them off: in the OMCI the attribute `Pause time` of the [PPTP Ethernet UNI](/mib) (ME 11) can be set to 0.

GPON and XGS-PON already have what is needed to solve it inside the ONT, with any router:

- a **buffer** of the right size, and an **early drop** (WRED or AQM) on the upstream queue: TCP slows down little by little[^rfc7567], instead of losing a whole burst;
- the **DBA with status reporting**: the ONT tells how full its [T-CONTs](/g_984_series) are, and the OLT gives it more time to send, up to the profile. The queue empties sooner, but above the speed of the line the buffer and the early drop are still needed.

[^rfc6349]: *RFC 6349: Framework for TCP Throughput Testing* https://www.rfc-editor.org/rfc/rfc6349
[^rfc7567]: *RFC 7567: IETF Recommendations Regarding Active Queue Management* https://www.rfc-editor.org/rfc/rfc7567
[^mathis]: M. Mathis, J. Semke, J. Mahdavi, T. Ott, *The Macroscopic Behavior of the TCP Congestion Avoidance Algorithm*, 1997 https://doi.org/10.1145/263932.264023
[^peterpon]: Values read on a stick during the development of [Peter-Pon](/firmware-peter-pon).
[^fibraclick]: Discussions on fibra.click, in Italian: *GPON: confronto performance ONT e modding* https://forum.fibra.click/d/32419-gpon-confronto-performance-ont-e-modding, *ONT ZTE F6005* https://forum.fibra.click/d/46752-ont-zte-zxhn-f6005-ancora-problemi-in-upload, *ONT Sercomm FG1000R* https://forum.fibra.click/d/44982-ont-sercomm-fg1000r-e-problemi-upload, *routers without the problem* https://forum.fibra.click/d/54310-router-che-non-hanno-problemi-di-upload-con-ont-a-25gbs-e-superiori
