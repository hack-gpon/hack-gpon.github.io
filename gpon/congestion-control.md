---
title: Congestion control and speed tests
section: Guides
nav_title: Speed tests, under the hood
nav_order: 5
has_children: false
description: How CUBIC and BBR decide the speed of a connection, and why two speed tests on the same line give different results
---

A speed test does not read the speed of the line: it sends data for some seconds and counts what arrives. How fast it sends is decided by the **congestion control** of TCP, so two tests can give different results on the same line.

To do a good test first of all, with a cable and from the terminal, see the [guide of fibra.click](https://fibra.click/speedtest/) (in Italian). This page explains what happens underneath.

# Who decides the speed

Nobody tells TCP how fast the line is. It has to find out by itself: it sends some data, waits for the confirmation, and decides if it can send more. The data sent and not yet confirmed are the **congestion window**: to fill the line it must be the speed multiplied by the latency, about 0.6 MB at 1 Gbps with 5 ms, and 3.75 MB with 30 ms.

The algorithm is the one of the side that **sends**:

| Test     | Who sends     | Which algorithm counts                                     |
| -------- | ------------- | ---------------------------------------------------------- |
| Download | the server    | the one of the server: you cannot change it                |
| Upload   | your computer | the one of your system, or of the program if it chooses it |

The router and the ONT do not take part: they only forward the packets, or drop them when a buffer is full.

# CUBIC and BBR

|                        | CUBIC                                                   | BBR                                                                         |
| ---------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------- |
| Where                  | Default on Linux, Windows and Apple[^cubic]             | Made by Google, can be enabled on Linux                                     |
| It looks at            | the lost packets                                        | the speed at which the data arrive, and the lowest latency                  |
| When a packet is lost  | reduces the window by 30%, then grows again             | the first version almost ignores it, version 3 slows down above 2%[^bbr]    |
| Buffers                | fills them, until something is lost                     | tries to keep them almost empty                                             |
| Weak point             | a few losses are enough to slow it down on a long path  | with a small buffer it loses many more packets, and can take room from CUBIC[^imc] |

Older systems and documents also have **Reno**, that halves the window at each loss.

# The same line, two results

The same line at 1 Gbps, measured with the real CUBIC and BBR of Linux. Choose the path and the number of connections:

<CongestionTest caption="CUBIC and BBR on a line at 1 Gbps" />

| Path                                                   | CUBIC, 1 connection | CUBIC, 8 connections | BBR, 1 connection | BBR, 8 connections |
| ------------------------------------------------------ | ------------------- | -------------------- | ----------------- | ------------------ |
| Near server: 5 ms, buffer of 1 MB | 939 | 941 | 939 | 940 |
| Far server, small buffer: 30 ms, buffer of 500 KB | 374 | 878 | 904 | 924 |
| Far server, big buffer: 30 ms, buffer of 4 MB | 921 | 930 | 920 | 928 |
| Far server, some losses: 30 ms, buffer of 4 MB, 0.01% lost | 156 | 666 | 916 | 926 |

Average of 10 seconds, in Mbps. The maximum is about 941, because the headers take the rest.

- **Near server**: they are the same. That is why the test to the server of the operator says little about the rest.
- **Small buffer**: it is what happens in the upload of [many ONTs](/slow-upload). One CUBIC connection stays under half of the line, BBR fills it by sending again 3% of the packets.
- **Some losses**: one packet lost every 10,000 is enough to bring one CUBIC connection down to about 150 Mbps, and it keeps falling during the test.
- **Eight connections** hide the problem: when one slows down, the others go on. With BBR they fill the line, but they send again 10% of the packets or more.

::: details How it was measured
Linux 6.18, with its CUBIC and its BBR (the first version), between two separate networks of the same computer. A small program between them imitates the line: 1 Gbps, latency, buffer and random losses. Each test was done three times, and the page shows the one in the middle: with one CUBIC connection and the small buffer they went from 340 to 590 Mbps, the others were much closer. It is not a PON: there are no turns of the upstream and no other users, so the numbers show the difference between the algorithms, not what your line will do.
:::

# What the speed tests do

| Test                    | Connections               | Congestion control                      | Result                                                                  |
| ----------------------- | ------------------------- | --------------------------------------- | ----------------------------------------------------------------------- |
| Speedtest.net (Ookla)   | many, they change with the speed[^ookla] | not public               | not public; the old version discarded the slowest 25% of the samples and the 2 fastest of 20[^ookla] |
| M-Lab NDT7              | one[^ndt7]                | BBR, when the server has it[^ndt7]      | average of the whole test, slow start included[^ookla]                  |
| iperf3                  | one, or `-P`              | the one of the system, or `-C` on Linux and FreeBSD[^iperf] | average, `-O` skips the first seconds               |

So a test with many connections near you shows **how much the line can carry**, and one with a single connection to a far server is closer to **a single download**. Neither is wrong.

The first seconds also count: every connection starts slowly and doubles at each round trip, so with a far server a short test is lower. You see it in the first second of the drawing.

# Try it yourself

On Linux, with an `iperf3` server that you control:

```sh
sysctl net.ipv4.tcp_available_congestion_control   # what the system has
sudo modprobe tcp_bbr                              # if bbr is missing

iperf3 -c server -C cubic -O 2     # upload, one connection
iperf3 -c server -C bbr -O 2
iperf3 -c server -C cubic -P 8     # eight connections
iperf3 -c server -C bbr -R         # download: the server uses BBR
```

Look also at the column `Retr`, the packets sent again.

| CUBIC, 1 connection | CUBIC, 8 connections | BBR, 1 connection | It is probably                                                                    |
| ------------------- | -------------------- | ----------------- | --------------------------------------------------------------------------------- |
| slow                | fast                 | fast              | a small buffer or some losses on the path, for the upload see [Slow upload](/slow-upload) |
| slow                | slow                 | slow              | a real limit: the line, the server, the computer or a link at 1 Gbps              |
| fast                | fast                 | fast              | nothing to solve: the slow site is slow by itself                                 |

# Should you use BBR

- It only changes what **your** computer or server sends: the download does not change. On the router it only changes the connections that the router itself opens, such as a proxy or a VPN over TCP.
- If the upload is slow because of the ONT, BBR hides the problem on that computer, and all the other devices keep it. The solution is to [limit the upload on the router](/slow-upload#on-the-router).
- On a server that sends big files to far users it can help a lot.
- A better number in a speed test is not a faster line.

[^cubic]: *RFC 9438: CUBIC for Fast and Long-Distance Networks* https://www.rfc-editor.org/rfc/rfc9438
[^bbr]: *BBR Congestion Control*, IETF draft, describes version 3 https://datatracker.ietf.org/doc/draft-ietf-ccwg-bbr/
[^imc]: Y. Cao, A. Jain, K. Sharma, A. Balasubramanian, A. Gandhi, *When to use and when not to use BBR*, 2019 https://www3.cs.stonybrook.edu/~anshul/imc19_bbr.pdf
[^ookla]: *A Comparative Analysis of Ookla Speedtest and Measurement Labs Network Diagnostic Test (NDT7)*, 2022 https://arxiv.org/abs/2205.12376
[^ndt7]: *ndt7 protocol specification* https://github.com/m-lab/ndt-server/blob/main/spec/ndt7-protocol.md
[^iperf]: *Invoking iperf3* https://software.es.net/iperf/invoking.html
