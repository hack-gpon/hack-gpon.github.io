---
title: Sercomm RHG3006
has_children: false
parent: Sercomm
redirect_from: /xgs/ont-sercomm-rhg3006
pon: GPON
---

# Hardware Specifications

|                 |                                        |
| --------------- | -------------------------------------- |
| Vendor/Brand    | Sercomm                                |
| Model           | RHG3006                                |
| Chipset         | [Broadcom BCM68380](/chipset-broadcom) |
| Flash           | 512 MB NAND (MXIC MX30LF4G28AD)        |
| RAM             | 512 MB DDR3                            |
| Bootloader      | Broadcom CFE                           |
| Ethernet        | 1×1Gb WAN/LAN + 3×1Gb LAN              |
| Optics          | SC/APC                                 |
| IP address      | 192.168.1.1/24                         |
| POTS            | 2x RJ11                                |
| Web Gui         | ✅                                      |
| SSH             |                                        |
| Telnet          |                                        |
| Serial          | ✅, only TX                             |
| Serial baud     | 115200                                 |
| Serial encoding | 8-N-1                                  |
| Form Factor     | ONT HGU                                |

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset           |
| ------- | ------------------ | ---- | ------------ | ----------------- |
| 2.4 GHz | Wi-Fi 6 (802.11ax) | 4x4  | 1148 Mbps    | Broadcom BCM43684 |
| 5 GHz   | Wi-Fi 6 (802.11ax) | 4x4  | 4804 Mbps    | Broadcom BCM43684 |

Source: [BandaAncha](https://bandaancha.eu/articulos/router-wifi-6-vodafone-sercomm-rhg3006-9804).


<ImageFigure file="rhg3006/rhg3006-pcb-top.jpg" alt="Sercomm RHG3006 top" caption="Sercomm RHG3006 top" />
<ImageFigure file="rhg3006/rhg3006-pcb-back.jpg" alt="Sercomm RHG3006 back" caption="Sercomm RHG3006 back" />
<ImageFigure file="rhg3006/rhg3006-wlan.jpg" alt="Sercomm RHG3006 WLAN" caption="Sercomm RHG3006 WLAN" />

## List of software versions
- XF6_4.0.03.02 (Vodafone.cz)

## OMCI Parameters
|                          |               |
| ------------------------ | ------------- |
| Main Software Version    | XF6_4.0.03.02 |
| Standby Software Version | XF6_4.0.03.02 |
| Vendor ID                | SCOM          |
| Version                  | RHG3006v2     |
| GPON SN                  | SCOMa1b2c3d4  |
| PLOAM Password           | Unknown       |
| LOID                     | Unknown       |
| LOID Password            | Unknown       |
| Equipment ID             | RHG3006       |
| OMCC Version             | 161 (0xA1)    |

Reported OMCI capabilities: security mode AES, product code 21317, 88 priority queues,
10 traffic schedulers, 128 GEM ports.

# Advanced Configuration

::: warning Secure boot
The RHG3006 (Vodafone Fiber Station) has secure boot enabled on its Broadcom SoC. Over UART
the CFE bootloader ignores input and Linux does not spawn a shell, so there is currently no
way in without first dumping the flash — which needs the right hardware. Only a dump and the
OMCI identities above are available for now.
:::

# Miscellaneous Links

- [RHG3006 OMCI dump and teardown photos](https://github.com/Troll338cz/CTN_GPON/tree/main/Sercomm/RHG3006)
