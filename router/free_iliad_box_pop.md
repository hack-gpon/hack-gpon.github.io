---
title: FreeBox Pop/IliadBox
has_children: false
parent: Free/Iliad
pon: EPON
epon: 10/1
---

# Hardware Specifications

|                  |                                                                                    |
| ---------------- | ---------------------------------------------------------------------------------- |
| Vendor/Brand     | Free/Iliad                                                                         |
| Model            |                                                                                    |
| ODM              |                                                                                    |
| ODM Product Code |                                                                                    |
| Chipset          | [Broadcom BCM63153](/chipset-broadcom)                                             |
| Flash            | 4GB eMMC 5.1 KLM4G1FETE-B041                                                       |
| RAM              | 2x 512MB DDR3L-1866 NT5CC128M16JR-EK                                               |
| CPU              |                                                                                    |
| CPU Clock        |                                                                                    |
| Bootloader       |                                                                                    |
| System           |                                                                                    |
| Load addr        |                                                                                    |
| SFP              | 1G-BASEX, 10G-BASESR-LR, HSGMII (only AFM0003ILD), PON equivalent symbol EPON 10/1 |
| Ethernet         | 2 1GbE, 1 2.5GbE LAN/WAN                                                           |
| Optics           | SC/UPC                                                                             |
| IP address       | 192.168.1.254                                                                      |
| Web Gui          | ✅                                                                                 |
| SSH              |                                                                                    |
| Telnet           |                                                                                    |
| Serial           |                                                                                    |
| Serial baud      | 115200                                                                             |
| Serial encoding  | 8-N-1                                                                              |
| Form Factor      | CPE with SFP w/o MAC support                                                       |

<OntDrawing name="free-box-pop" />

# Wi-Fi

| Version          | Band    | Standard           | MIMO | Max PHY rate | Chipset |
| ---------------- | ------- | ------------------ | ---- | ------------ | ------- |
| Wi-Fi 5 (AC2100) | 2.4 GHz | Wi-Fi 4 (802.11n)  | 2x2  | 300 Mbps     |         |
| Wi-Fi 5 (AC2100) | 5 GHz   | Wi-Fi 5 (802.11ac) | 2x2  | 1733 Mbps    |         |
| Wi-Fi 6          | 2.4 GHz | Wi-Fi 6 (802.11ax) | 2x2  | 574 Mbps     |         |
| Wi-Fi 6          | 5 GHz   | Wi-Fi 6 (802.11ax) | 2x2  | 2402 Mbps    |         |
| Wi-Fi 7          | 2.4 GHz | Wi-Fi 7 (802.11be) | 2x2  | 688 Mbps     |         |
| Wi-Fi 7          | 5 GHz   | Wi-Fi 7 (802.11be) | 2x2  | 2882 Mbps    |         |

The PHY rates are calculated from the standard, the MIMO and the channel width (40 MHz at 2.4 GHz, 160 MHz at 5 GHz). The 2882 Mbps of the Wi-Fi 7 version were also seen by a user, as link speed of an Intel BE200 on channel 116.

A phone or a PC can show Wi-Fi 6 also when it is connected to the Wi-Fi 7 version: it depends on the device too. The same user saw Wi-Fi 7 only after choosing the WPA2/WPA3 protection, marked as experimental, in the settings of the router.

Sources: [Free](https://www.free.fr/freebox/freebox-pop), [Wi-Fi 5 and 6](https://www.universfreebox.com/article/534495/free-lance-le-wifi-6-sur-la-freebox-pop-sans-surcout/amp), [Wi-Fi 7](https://www.macg.co/ailleurs/2024/03/free-lance-une-nouvelle-freebox-pop-compatible-wi-fi-7-142933), [link speed of the Wi-Fi 7 version](https://forum.fibra.click/d/52393-iliad-lancia-la-iliadbox-con-wifi-7/94).



## Serial

The serial port is routed through the USB-C port used for power (which is PD compliant, tested with a notebook power supply). The pins are SBU1 and SBU2, reversal is handled using an open drain buffer (SN74LVC2G07) so a pull-up resistor on RX is needed. On the power daughter board TP7 is TX and TP8 is RX. There is also a USB differential pair routed through the USB-C connector but there is no use for it yet.
At the moment nothing more than a boot log is available. [^bcm61650hack] [^freeboxhack]

## SFP Whitelist
- WTD RTXM166-401-C13 (EPON w/o MAC)
- WTD RTXM166-401-C11 (EPON w/o MAC)
- Hisense LTF7215-BH+ (EPON w/o MAC)
- [Technicolor AFM0003](/ont-technicolor-afm0003) (GPON with MAC)
- SFP Copper 10Gtek  (1 and 10 Gbps)

# Miscellaneous Links

[^bcm61650hack]: *Pwning the bcm61650* https://blog.xilokar.info/pwning-the-bcm61650.html
[^freeboxhack]: *Firmware key extraction by gaining EL3* https://blog.xilokar.info/firmware-key-extraction-by-gaining-el3.html
