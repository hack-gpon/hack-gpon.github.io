---
title: Realtek RTL961x (formerly Cortina Access)
has_children: false
redirect_from: /chipset-cortina-ca827x, /chipset-realtek-rtl961x
---

The Realtek RTL961x XGS-PON SoCs and the Cortina Access ones that came before them (previously Cortina Systems and StorLink), used by many XGS-PON and 10G-EPON ONTs and SFP+ sticks[^ca8271x]. The page also has the Realtek GPON chips with the same Cortina network engine, the RTL9607DQ and the RTL9607F. The Realtek chips with the Luna engine are in [Realtek RTL960x](/chipset-realtek-rtl960x).

# Dies

As in the other Realtek chips, one *die* is sold under several names, and the firmwares are made for the die:

| Die                            | Names on the chip                                  | CPU                          | PON                     | Used in                     |
| ------------------------------ | -------------------------------------------------- | ---------------------------- | ----------------------- | --------------------------- |
| [CA8271](#ca8271) "Saturn"     | CA8271A, CA8271N, CA8271NI, CA8271S, NLD0605APB    | MIPS                         | XGS-PON, 10G-EPON       | SFU ONTs and SFP+ sticks    |
| [CA8289](#ca8289) "Venus"      | CA8289                                             | ARM Cortex-A55, 4 cores      | XGS-PON, 10G-EPON       | HGUs                        |
| [RTL8277C](#rtl8277c) "Taurus" | RTL9607DM, RTL9607DQ, RTL9607DS                    | ARM Cortex-A55, 4 cores      | GPON, EPON              | HGUs                        |
| [RTL8277C](#rtl8277c) "Taurus" | RTL9615C, RTL9617C, RTL9619, RTL9619C              | ARM Cortex-A55, 2 cores on the RTL9615C | XG(S)-PON, 10G-EPON | HGUs                 |
| [RTL8277C](#rtl8277c) "Taurus" | RTL9617CM, RTL8198XB, RTL8198XBL                   | ARM Cortex-A55               |                         |                             |
| [RTL9607F](#rtl9607f) "Elnath" | RTL9607F, RTL9607FS                                | ARM Cortex-A55, 2 cores, 3 RISC-V PEs | GPON, EPON     | SFU ONTs and HGUs           |
| CA7774 "G3"                    | CA7774                                             | ARM Cortex-A53, 4 cores      | none                    | Routers, like the CA8289 without the PON |

# CA8271

The Cortina SoC of the SFU ONTs and of the SFP+ sticks, code name "Saturn", with the minimum ports for a bridge and a low power CPU[^ca8271x]:

| SoC        | Code name | Applications                                                   |
| ---------- | --------- | -------------------------------------------------------------- |
| CA8271A    | SATURN    | PON SFU ONTs, cable TV RF                                      |
| CA8271N    |           | PON SFU ONTs                                                   |
| CA8271NI   | SATURN2   | PON SFU ONTs (e.g. [Nokia XS-010X-R](/xgs/ont-nokia-xs-010x-r)) |
| NLD0605APB | SATURN2   | CA8271NI made by NTT Electronics for the NTT 10G-EPON ONUs     |
| CA8271S    | SATURN    | SFP+ sticks (e.g. [FS.com XGS-ONU-25-20NI](/xgs/ont-fs-XGS-ONU-25-20NI), [HiSense LTF7267-BHA+](/xgs/ont-hisense-ltf7267-bha+)) |

- **CPU**: MIPS R3000, which the units report as `Taroko V0.2`; 500 MHz on most devices, 666 MHz on the [Kaon PM1191](/xgs/ont-kaon-pm1191).
- **Memory and flash**: 128 or 256 MB of RAM, 128 MB of SPI-NAND.
- **Software**: the Cortina Linux of the Saturn SDK, with Linux 4.4 (`saturn`) or 4.14 (`saturn2`).

## From XGS-PON to 10G-EPON

Some CA8271S sticks are the same hardware in an XGS-PON and in a 10G-EPON version, and can be switched between the two by replacing the firmware: CIG XG-99S ↔ [CIG XE-99S](/epon/CIG_XE-99S) and [HiSense LTF7267-BH+](/xgs/ont-hisense-ltf7267-bha+) ↔ [LTF7263-BH+](/epon/LTF7263-BH+). The community guides (root shell, `scfg.txt`, mtd dumps, SIEPON Package-A custom firmware) are in [Hacking CA8271x](https://github.com/YuukiJapanTech/CA8271x) by YuukiJapanTech.

## CA8271 devices

<ChipsetDevices die="CA8271" />

# CA8289

The Cortina SoC of the HGUs, code name "Venus": four Cortex-A55 cores, multiple LAN PHYs, USB 3.0 and PCIe for the Wi-Fi[^ca8271x].

## CA8289 devices

<ChipsetDevices die="CA8289" />

# RTL8277C

The Cortina Access CA8277C, code name "Taurus", chip ID `0x6706`[^forum-elnath]: a Realtek chip, the RTL8277C, sold under several names, for GPON, for XG(S)-PON and for routers without PON.

## RTL8277C subtypes

The `diag` tool of the stock firmware of the [Zyxel PX5311-R0](/ont-zyxel-px5311-r0) recognizes a single chip, RTL8277C (`0x8277C000`), and then prints its subtype[^regen]; the Realtek SDK lists a few more[^rtk-sdk]:

| Subtype | Name      | PON                   |
| ------- | --------- | --------------------- |
| `0x4d2` | RTL8277C  |                       |
| `0x040` | RTL9607DQ | GPON, EPON            |
| `0x210` | RTL9607DM | GPON, EPON            |
| `0x220` | RTL9607DS | GPON, EPON            |
| `0x010` | RTL9617C  | XG(S)-PON, 10G-EPON   |
| `0x030` | RTL9615C  | XG(S)-PON, 10G-EPON   |
| `0x100` | RTL9619   | XG(S)-PON, 10G-EPON   |
| `0x110` | RTL9619C  | XG(S)-PON, 10G-EPON   |
| `0x240` | RTL9617CM (RTL9607CM in `diag`) | |
| `0x080` | RTL8198XB  |                      |
| `0x280` | RTL8198XBL |                      |

The PON column comes from the Realtek numbering, not from `diag`: the RTL960x are the GPON and EPON chips, the RTL961x the XG(S)-PON and 10G-EPON ones, such as the RTL9615C. Where the column is empty the PON is not known; the chip `0x240` has two names.

This is why the sources name the chip of the PX5311-R0 in different ways: RTL9607DQ[^forum-taurus], RTL9617C[^ap-gist] or RTL9607C[^regen] (the last one is a different die, with a MIPS CPU). The PX5311-R0 is a GPON ONT, so RTL9607DQ is the name that fits.

## RTL9615C and the other RTL961x

The RTL961x are the XG(S)-PON and 10G-EPON versions. The RTL9615C is the low cost one, with two XFI ports, one Gigabit port, and half the cores and the memory channels[^ca8271x]: the [Comtrend GRG-4362](/xgs/ont-comtrend-grg-4362) shows two Cortex-A55 cores at 1 GHz, with 512 MB of RAM and Linux 5.10.70. Its U-Boot prompt is `TAURUS#`, and the UART has the same address as on the RTL9607DQ.

## RTL8277C hardware

From the stock firmware of the PX5311-R0:

- **CPU**: four ARM Cortex-A55, up to 1.2 GHz. The clock can be set from 400 to 1200 MHz, and some firmwares keep it at 1 GHz[^openxpon-g01].
- **Boot chain**: U-Boot "Taurus 2020.01", which boots a FIT image with `bootm`[^forum].
- **Addresses**: UART at `0xf43291b0`, GPIO at `0xf43292c0`, thermal sensor at `0xf4320264`. The RTL9607F has the UART at `0xf43291c0`.
- **Software**: Linux 5.10.138; the device tree is `compatible = "realtek,taurus"`, and the hardware NAT module is `fc_8277c.ko`.

The [D-Link DPN-FX3060V](/router/ont-d-link-dpn-fx3060v) is another RTL9607DQ router, with the CPU at 1 GHz, 256 MB of SPI-NAND and Linux 5.10.70. Its revision A1 has only Gigabit ports, while the B1 adds an RTL8221B for the 2.5 Gbps port.

The die is not only in the ONTs: the HSGQ G01 is a small GPON OLT with an RTL8277C, one GPON port, four Gigabit ports and a 10G SFP+ port[^openxpon-g01].

## RTL8277C devices

<ChipsetDevices die="RTL8277C" />

# RTL9607F

An ARM SoC of Realtek for GPON and EPON, code name "Elnath", with the Cortina network engine and not the Luna one of the [RTL960x](/chipset-realtek-rtl960x). It is not the "Taurus" of the [RTL8277C](#rtl8277c), which has several register blocks at other offsets (QM table, NI_HV/MCE, ARB tables)[^forum-elnath]. Measured on the Zyxel PX5311-R1 (sold by Airtel as AOT5222ZY)[^openwrt-plus] and on the Aidata WR854GVR router[^forum-elnath]:

- **SoC**: "Elnath", chip ID `0x6900`, revision 67; the stock Linux of the PX5311-R1 drives it as a Cortina `ca_soc`.
- **CPU**: two ARM Cortex-A55 at 1.2 GHz (AArch64, ARMv8.2-A), with a clock that can go down to 500 MHz[^openxpon-x400axf], plus three RISC-V packet engines (PE) at 800 MHz for the network offload[^forum-elnath].
- **Boot chain**: BL1 v1.5 `ELNATH_TAPEOUT_1_0` in ROM, BL2/BL31 TF-A v1.5, U-Boot 2022.10 "Elnath-SoC", which boots a FIT image with `bootm`[^forum-elnath].
- **Memory and flash**: 512 MB, 512 MB SPI-NAND (Micron MT29F4G01ABAFD) with the system in UBI, A/B slots, a `pon_info` partition with the GPON optical calibration and a `mrd` partition with MACs and serial number.
- **Other**: USB 3.0 and USB 2.0, a Cortina thermal sensor, two UARTs at 115200.
- **Software**: the [Nokia G-010G-D](/ont-nokia-g-010g-d) (RTL9607FS) runs the Realtek Unified SDK 2.2.0; the WR854GVR runs Linux 5.10.70[^forum-elnath].

## RTL9607F devices

<ChipsetDevices die="RTL9607F" />

# Firmware

<ChipsetFirmwares />

[^ca8271x]: *Hacking CA8271x / CA8289x XGS-PON & 10G-EPON ONTs*, YuukiJapanTech/CA8271x https://github.com/YuukiJapanTech/CA8271x
[^forum-elnath]: Post 9 of *Support for Zyxel AOT-5221Zy (Realtek RTL9607F / Cortina CA8277C) GPON ONT*, OpenWrt Forum https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848/9
[^regen]: *Airtel AOT5221ZY (Zyxel PX5311-R0) Reverse Engineering & Unlock Toolkit*, REGEN-HALOGEN at bb88358 https://github.com/REGEN-HALOGEN/Airtel-Fiber-Zyxel-AOT5221ZY-router-Reverse-Engineering/tree/bb88358bb5416f6e1016239ec00fc802404b4d57
[^rtk-sdk]: *sdk/include/dal*, `dal_rtl*_switch.h`, jameywine/GPL-for-GP3000 at 5090fbc https://github.com/jameywine/GPL-for-GP3000/tree/5090fbcb6ba743dd7b1314811ef557bad0460147/linux-5.10.x/drivers/net/ethernet/realtek/rtl86900/sdk/include/dal
[^forum-taurus]: Post 11 of *Support for Zyxel AOT-5221Zy (Realtek RTL9607F / Cortina CA8277C) GPON ONT*, OpenWrt Forum https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848/11
[^ap-gist]: *How to Turn the Airtel AOT5221ZY (Zyxel PX5311-R0) into a Rock-Solid Wi-Fi 6 Access Point*, adrijshikhar https://gist.github.com/adrijshikhar/6243fc1071990022e3b6e351d9530c21
[^openxpon-g01]: *RTL8277C HSGQ G01, Certificate of conformance*, OpenXpon, 1 January 2027 https://openxpon.confiabits.com/RTL8277C/HSGQ/G01/certificate.pdf, and the list of the OLTs in https://openxpon.confiabits.com/
[^forum]: *Support for Zyxel AOT-5221Zy (Realtek RTL9607F / Cortina CA8277C) GPON ONT*, OpenWrt Forum https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848
[^openwrt-plus]: *docs/HARDWARE.md*, anxkhn/openwrt-plus at 680b086 https://github.com/anxkhn/openwrt-plus/blob/680b0865064c4541f53e2e7bb74cf5046b2da04c/docs/HARDWARE.md
[^openxpon-x400axf]: *RTL9607F HSGQ X400AXF, Certificate of conformance*, OpenXpon https://openxpon.confiabits.com/RTL9607F/HSGQ/X400AXF/certificate.pdf
