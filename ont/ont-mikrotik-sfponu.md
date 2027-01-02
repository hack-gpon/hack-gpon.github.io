---
title: MikroTik SFPONU
has_children: false
alias: MikroTik S-GPON-ONU
parent: MikroTik
---

# Hardware Specifications

|                 |                                                                     |
| --------------- | ------------------------------------------------------------------- |
| Vendor/Brand    | MikroTik                                                            |
| Model           | SFPONU, `S-GPON-ONU` on the label                                   |
| Chipset         | Marvell 88F6601 (Avanta)                                            |
| Flash           | SPI NOR                                                             |
| CPU             | ARM                                                                 |
| Bootloader      | U-Boot 2009.08, Marvell version 4.1.6_PQ                            |
| System          | Linux                                                               |
| Optics          | SC/APC, GPON class C+                                               |
| IP address      | None, the OLT manages the module over OMCI                          |
| Web Gui         | No                                                                  |
| SSH             | No                                                                  |
| Telnet          | No                                                                  |
| Serial          | The system has a console on `ttyS0`, but its pins are not known     |
| Serial baud     | 115200                                                              |
| Form Factor     | miniONT SFP                                                         |

<SfpDrawing name="mikrotik-sfponu" />

A GPON ONU module that works as a bridge, without settings for the user: MikroTik describes it as plug and play, with all the configuration on the side of the ISP[^datasheet]. It is discontinued[^product].

Inside there is a small Linux system on a Marvell 88F6601[^forum-chip], started by the U-Boot of Marvell[^forum-uboot]. The datasheet does not say the type of the SC connector: a user reports that it is APC[^forum-apc].

::: warning Warning
The serial number and the PLOAM password cannot be changed from the router. If your ISP needs the ones of its own ONT, choose another stick.
:::

## Optical characteristics

From the datasheet of MikroTik[^datasheet]:

|                       |                              |
| --------------------- | ---------------------------- |
| Transmitter           | 1310 nm, 1.244 Gbps          |
| Transmitted power     | from 0.5 to 5 dBm            |
| Receiver              | 1490 nm, 2.488 Gbps          |
| Sensitivity           | -28 dBm                      |
| Overload              | -8 dBm                       |
| Link budget           | 32 dB, up to 20 km           |
| Power consumption     | 2 W (3.3 V, 600 mA)          |
| Operating temperature | from 0 to 70 °C, on the case |

## List of software versions

- `MRVL ONU 1.0A`[^forum-multicast]

## List of partitions

From a dump of the flash[^forum-dump]:

| Offset     | Name      | Size     | Notes                                      |
| ---------- | --------- | -------- | ------------------------------------------ |
| `0x000000` | `uboot`   | 1 MiB    | Boot loader                                |
| `0x100000` | `uImg`    | 3584 KiB | Kernel, image A                            |
| `0x480000` | `rootFs`  | 3 MiB    | Root filesystem, image A (SquashFS 4.0)    |
| `0x780000` | `vars`    | 512 KiB  | Variables, image A                         |
| `0x800000` | `uImgB`   | 3584 KiB | Kernel, image B                            |
| `0xB80000` | `rootFsB` | 3 MiB    | Root filesystem, image B                   |
| `0xE80000` | `varsB`   | 512 KiB  | Variables, image B                         |

# GPON/OMCI settings

The settings are in `/etc/xml_params/gpon_xml_cfg_file.xml`, inside the read-only root filesystem[^forum-dump]. These are the main ones, with their default values:

```xml
<!--  PON serial number - up to 8 symbols   -->
<PON_serial_num>MKTK00010203</PON_serial_num>
<!--  PON serial source: 0 - xml, 1 - digit part is taken from MAC lower 4 bytes-->
<PON_serial_src>1</PON_serial_src>
<!--  PON password - up to 10 symbols   -->
<PON_passwd>1234567890</PON_passwd>
<!--  PON SN disabled: 0 = FALSE, 1 = TRUE    -->
<PON_dis_sn>0</PON_dis_sn>
```

## Setting ONU GPON Serial Number and PLOAM password

The serial number of the SFP EEPROM is not the GPON one: changing it from the SFP connector has no effect on the OLT[^forum-chip]. CarlitoxxPro reports that the module works with other values only after this procedure[^forum-mod]:

1. Desolder the SPI flash and read it with a programmer, for example with [flashrom](https://www.flashrom.org/). Keep a copy of the dump.
2. Extract the root filesystem and change `PON_serial_num` and `PON_passwd` in the XML file. With `PON_serial_src` at `1`, the digits of the serial number come from the MAC address and not from this file.
3. Build the root filesystem again, write the flash and solder it back.

::: danger Warning
A mistake can leave the module unusable, and there is no known access to the serial console to recover it.
:::

# Known Bugs

## Multicast

Two users report problems with the multicast, used by the IPTV of some ISPs: with a Dasan OLT it does not pass at all, with a Huawei one it stops after 15-20 hours[^forum-multicast]. The normal traffic works.

# Miscellaneous Links

- [Chipsets](/chipset#other-vendors)
- [GPON ONU module](https://mikrotik.com/product/SFPONU) on the MikroTik site

[^product]: *GPON ONU module*, MikroTik https://mikrotik.com/product/SFPONU
[^datasheet]: *GPON ONT module*, datasheet, MikroTik https://i.mt.lv/cdn/product_files/GPON_180331.pdf
[^forum-chip]: Post 1 of *Research on Changing Serial Number for GPON ONU Module*, MikroTik community forum https://forum.mikrotik.com/t/research-on-changing-serial-number-for-gpon-onu-module/104791/1
[^forum-uboot]: Post 3 of *Research on Changing Serial Number for GPON ONU Module*, MikroTik community forum https://forum.mikrotik.com/t/research-on-changing-serial-number-for-gpon-onu-module/104791/3
[^forum-dump]: Post 8 of *Research on Changing Serial Number for GPON ONU Module*, MikroTik community forum https://forum.mikrotik.com/t/research-on-changing-serial-number-for-gpon-onu-module/104791/8
[^forum-mod]: Post 4 of *GPON-ONU implementation in RouterOS doesn't comply with ITU-T G.984 specifications*, MikroTik community forum https://forum.mikrotik.com/t/gpon-onu-implementation-in-routeros-doesnt-comply-with-itu-t-g-984-specifications/96526/4
[^forum-apc]: Post 2 of *MikroTik GPON SFP ONU connector type*, MikroTik community forum https://forum.mikrotik.com/t/mikrotik-gpon-sfp-onu-connector-type/96149/2
[^forum-multicast]: Posts 1 and 3 of *GPON ONU module issue*, MikroTik community forum https://forum.mikrotik.com/t/gpon-onu-module-issue/94482
