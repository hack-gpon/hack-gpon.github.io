---
title: Cortina Access
has_children: false
redirect_from: /chipset-cortina-ca827x, /chipset-realtek-rtl961x
---

The Cortina Systems / Cortina Access (previously StorLink) SoCs: the CA8271 series (XGS-PON and 10G-EPON SFU ONTs and SFP+ sticks), the CA8289 (HGU, XGS-PON and 10G-EPON) and its Realtek versions RTL9615C (XG-PON/XGS-PON), and the Realtek SoCs with the same network engine, RTL9607F "Elnath" and the RTL8277C "Taurus" (CA8277C) with its PON versions, such as the RTL9607DQ. The firmwares run the Cortina Linux of the Saturn SDK or of the Realtek Unified SDK (RTL9607F, such as the [Nokia G-010G-D](/ont-nokia-g-010g-d) with the Unified SDK 2.2.0).

Cortina Access makes the 10G SoCs used by many XGS-PON and 10G-EPON ONTs and SFP+ sticks[^ca8271x]:

| Family   | CPU                       | Applications                                                                                              |
| -------- | ------------------------- | --------------------------------------------------------------------------------------------------------- |
| CA8271   | MIPS R3000                | SFU ONTs and SFP+ sticks, with the minimum ports for a bridge and a low power CPU                          |
| CA8289   | AArch64 Cortex-A55, 4 cores | HGU ONTs, with multiple LAN PHYs, USB 3.0 and PCIe for the Wi-Fi                                          |
| RTL9615C | AArch64 Cortex-A55, 2 cores | Low cost version of the CA8289 made by Realtek, with 2 XFI and 1 1G LAN, half the cores and memory channels |
| RTL9607F | AArch64 Cortex-A55, 2 cores | GPON HGU ONTs, code name Elnath, see [Realtek RTL960x](/chipset-realtek-rtl960x#rtl9607f) |
| CA8277C  | AArch64 Cortex-A55, 4 cores | The Realtek RTL8277C and its versions: RTL9607DM, RTL9607DQ and RTL9607DS (GPON, EPON), RTL9615C, RTL9617C and RTL9619C (XG(S)-PON, 10G-EPON), see [Realtek RTL960x](/chipset-realtek-rtl960x#rtl8277c) |
| CA7774   | AArch64 Cortex-A53, 4 cores | HGU routers, like the CA8289 without the PON interface                                                     |

| SoC        | Family | Code name | Applications                                                   |
| ---------- | ------ | --------- | -------------------------------------------------------------- |
| CA8271A    | CA8271 | SATURN    | PON SFU ONTs, cable TV RF                                      |
| CA8271N    | CA8271 |           | PON SFU ONTs                                                   |
| CA8271NI   | CA8271 | SATURN2   | PON SFU ONTs (e.g. [Nokia XS-010X-R](/xgs/ont-nokia-xs-010x-r)) |
| NLD0605APB | CA8271 | SATURN2   | CA8271NI made by NTT Electronics for the NTT 10G-EPON ONUs      |
| CA8271S    | CA8271 | SATURN    | SFP+ sticks (e.g. [FS.com XGS-ONU-25-20NI](/xgs/ont-fs-XGS-ONU-25-20NI), [HiSense LTF7267-BHA+](/xgs/ont-hisense-ltf7267-bha+)) |
| CA8289     | CA8289 | VENUS     | PON HGU ONTs                                                   |
| RTL9615C   | CA8277C | TAURUS   | Realtek XG-PON/XGS-PON ONTs                                    |
| RTL9607F   | CA8289 | ELNATH    | Realtek GPON HGU ONTs (e.g. Zyxel PX5311-R1), chip ID `0x6900`[^openwrt-plus][^forum] |
| RTL9607DQ  | CA8277C | TAURUS   | Realtek GPON HGU ONTs (e.g. [Zyxel PX5311-R0](/ont-zyxel-px5311-r0), [D-Link DPN-FX3060V](/router/ont-d-link-dpn-fx3060v)), chip ID `0x6706`[^forum] |
| CA7774     | CA7774 | G3        | Routers without PON                                            |

Some CA8271S sticks are the same hardware in an XGS-PON and in a 10G-EPON version, and can be switched between the two by replacing the firmware: CIG XG-99S ↔ [CIG XE-99S](/epon/CIG_XE-99S) and [HiSense LTF7267-BH+](/xgs/ont-hisense-ltf7267-bha+) ↔ [LTF7263-BH+](/epon/LTF7263-BH+). The community guides (root shell, `scfg.txt`, mtd dumps, SIEPON Package-A custom firmware) are in [Hacking CA8271x](https://github.com/YuukiJapanTech/CA8271x) by YuukiJapanTech.

# Devices

<ChipsetDevices />

# Firmware

<ChipsetFirmwares />

[^ca8271x]: *Hacking CA8271x / CA8289x XGS-PON & 10G-EPON ONTs*, YuukiJapanTech/CA8271x https://github.com/YuukiJapanTech/CA8271x
[^openwrt-plus]: *Hardware & Partition Reference - Airtel Zyxel AOT5222ZY (PX5311-R1)*, anxkhn/openwrt-plus https://github.com/anxkhn/openwrt-plus/blob/main/docs/HARDWARE.md
[^forum]: Posts 9 and 11 of *Support for Zyxel AOT-5221Zy (Realtek RTL9607F / Cortina CA8277C) GPON ONT*, OpenWrt Forum https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848/9
