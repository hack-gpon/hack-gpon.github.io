---
title: Keenetic
has_children: false
alias: Keenetic Hero (KN-1013)
---

# Hardware Specifications

|          | Hero (KN-1013)                |
| -------- | ----------------------------- |
| Vendor   | Keenetic                      |
| Model    | Hero (KN-1013)                |
| SoC      | MediaTek MT7987B              |
| CPU      | 2x Cortex-A53 @ 2 GHz         |
| RAM      | 512 MB DDR4                   |
| Flash    | 256 MB SPI NAND, dual image   |
| Switch   | Realtek RTL8372               |
| SFP      | 1 SFP+                        |
| Ethernet | 5 2.5GbE                      |
| XGMII    | ✅ (2.5 Gbps max as WAN)      |
| HSGMII   | ✅                            |
| SGMII    | ✅                            |
| USB      | 1 USB 3.2, 1 USB 2.0          |
| Power    | 12 V, 3 A                     |
| Type     | Router                        |

<OntDrawing name="keenetic-hero" />

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset         |
| ------- | ------------------ | ---- | ------------ | --------------- |
| 2.4 GHz | Wi-Fi 7 (802.11be) | 2x2  | 688 Mbps     | MediaTek MT7993 |
| 5 GHz   | Wi-Fi 7 (802.11be) | 3x3  | 2882 Mbps    | MediaTek MT7993 |

The 5 GHz radio has 3 antennas but only 2 spatial streams[^specs].

# Keenetic Hero (KN-1013)

## Ports

The SFP+ port is a port of the switch, it is not shared with an Ethernet port: they can all be used at the same time.

| Port     | Speed    | Connected to                           |
| -------- | -------- | -------------------------------------- |
| 0 (WAN)  | 2.5 Gbps | 2.5G PHY inside the SoC (GMAC2)        |
| 1-4      | 2.5 Gbps | RTL8372 switch (GMAC1)                 |
| SFP+     | 10 Gbps  | RTL8372 switch (GMAC1), switch port 8 |

::: warning 10 Gbps only towards the ports 1-4
The SFP+ port reaches 10 Gbps only towards the ports 1-4, all together, when they are in the same network segment. It is limited
to 2.5 Gbps when it is used as WAN, and towards the port 0, the Wi-Fi and the USB ports[^specs]. An XGS-PON stick used
for the Internet connection is therefore limited to 2.5 Gbps.
:::

The switch is the same one of many [2.5G switches with SFP+ ports](/realtek-rtl837x). The driver of the original firmware
supports these modes[^firmware]:

| Speed    | Modes                             |
| -------- | --------------------------------- |
| 10 Gbps  | 10GBASE-R, USXGMII                |
| 5 Gbps   | 5GBASE-R                          |
| 2.5 Gbps | 2500BASE-X, with or without AN    |
| 1 Gbps   | 1000BASE-X, with or without AN    |
| 1 Gbps   | SGMII with AN (10/100/1000)       |

## SFP+ signals

The signals of the SFP+ cage are connected to the GPIOs of the SoC, as described in the device tree of the original firmware[^firmware]:

| Signal         | GPIO | Active |
| -------------- | ---- | ------ |
| `MOD_DEF0`     | 5    | Low    |
| `LOS`          | 42   | High   |
| `TX_DISABLE`   | 2    | High   |
| `RATE_SELECT0` | 48   | Low    |
| Power          | 12   | High   |

The maximum power declared for the module is 3 W.

[^specs]: *Keenetic Hero (KN-1013)*, Keenetic https://keenetic.com/en/keenetic-hero-kn-1013
[^firmware]: Analysis of the draft firmware 5.02.B.0.0-0, from https://osvault.keenetic.net/KN-1013/5.02/
