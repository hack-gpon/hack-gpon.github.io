---
title: Wi-Fi speeds
section: Calculators
nav_order: 3
has_children: false
description: Where the speed of a Wi-Fi link comes from, with channel, MIMO, modulation, encoding and MLO from Wi-Fi 4 to Wi-Fi 7
---

The speed of a Wi-Fi link is a multiplication. Change one part and see how much the result moves.

<WifiSpeed />

# Limits of each standard

The standard is not another part of the multiplication: it says how far each part can go.

| Standard | Bands | Widest channel | Streams | Best modulation | Time of a symbol | One stream | All the streams |
| -------- | ----- | -------------- | ------- | --------------- | ---------------- | ---------- | --------------- |
| Wi-Fi 4 (802.11n)  | 2.4 and 5 GHz    | 40 MHz                      | 4 | 64-QAM 5/6   | 3.6 µs  | 150 Mbps  | 600 Mbps   |
| Wi-Fi 5 (802.11ac) | 5 GHz            | 160 MHz                     | 8 | 256-QAM 5/6  | 3.6 µs  | 867 Mbps  | 6933 Mbps  |
| Wi-Fi 6 (802.11ax) | 2.4, 5 and 6 GHz | 160 MHz                     | 8 | 1024-QAM 5/6 | 13.6 µs | 1201 Mbps | 9608 Mbps  |
| Wi-Fi 7 (802.11be) | 2.4, 5 and 6 GHz | 320 MHz at 6 GHz, 160 at 5 GHz | 8 | 4096-QAM 5/6 | 13.6 µs | 2882 Mbps | 23059 Mbps |

- **2.4 GHz** stops at 40 MHz with all the standards, and near other networks only 20 MHz are really free.
- **5 GHz** stops at 160 MHz also with Wi-Fi 7: here the gain over Wi-Fi 6 is only the modulation, 20%.
- **6 GHz** is the only band with 320 MHz. Wi-Fi 6 uses it only on the devices called *Wi-Fi 6E*, and up to 160 MHz.
- From Wi-Fi 6 a symbol lasts longer, but there are four times as many subcarriers, closer to each other. The two almost cancel out.
- The speeds are counted with the shortest pause between the symbols: 0.4 µs up to Wi-Fi 5, 0.8 µs from Wi-Fi 6.

# MLO

With the *Multi-Link Operation* of Wi-Fi 7 a router and a device have a link on more than one band. There are two main ways to use them:

- **STR**: the device sends and receives on all the bands at the same time, and the speeds are added;
- **eMLSR**: the device listens to all of them, but uses one at a time. The speed is not higher, but it can use the band that is free, so it waits less.

Both the router and the device must support it. The calculator uses the same modulation on all the bands, but far from the router the 6 GHz gets weaker before the others.

# Why the real speed is lower

- It is the link speed, the one shown by the phone or by the PC. A speed test is always lower: all the devices take turns on the same channel, in the two directions, and the headers take a part.
- The best modulations need a very good signal: 4096-QAM works only near the router.
- Some Wi-Fi 6 devices have 4096-QAM as an extension of the manufacturer, outside the standard. It works only when both sides have it, and then the link speed is the same as the one of Wi-Fi 7.
- The manufacturers often add the speeds of all the bands: it is the total of the router, not the speed of one device.
