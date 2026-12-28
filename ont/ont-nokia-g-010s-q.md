---
title: Nokia G-010S-Q
has_children: false
parent: Nokia
alias: CIG G-97S, CIG G-97SP
kernel: 2.6.30.9
sdk: Realtek Luna SDK 1.9
---

# Hardware Specifications

|                  |                                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| Vendor/Brand     | Nokia                                                                                                             |
| Model            | G-010S-Q                                                                                                          |
| ODM              | CIG                                                                                                               |
| ODM Product Code | G-97S / G-97SP                                                                                                    |
| Chipset          | [Realtek RTL9601CI](/chipset-realtek-rtl960x)                                                                     |
| Flash            | 16 MB (Macronix MX25L12835F)                                                                                      |
| RAM              | 32 MB (DDR2)                                                                                                      |
| CPU Clock        | 112 MHz                                                                                                           |
| Bootloader       | U-Boot 2011.12.NA-svn141204 (CIG 3.04.11)                                                                         |
| System           | Linux 2.6.30.9 (Luna SDK 1.9.0, cramfs)                                                                           |
| SFP interfaces   | HSGMII                                                                                                            |
| Optics           | SC/APC                                                                                                            |
| IP address       | 192.168.100.1                                                                                                     |
| Web Gui          | ✅ Port 80 (⚠️ *only available when the PON connection **IS NOT** estabilished*), user `admin`, password `1234`    |
| Telnet           | ✅ user `admin`, password `1234`, but has access to limited GponSLID, full shell can be unlocked.                 |
| SSH              |                                                                                                                   |
| Serial           | ✅ 115200 baud                                                                                                     |
| Form Factor      | miniONT SFP                                                                                                       |

<NokiaName name="G-010S-Q" />

::: info Note
This stick and the [D-Link DPN-100 Rev C1](/ont-d-link-dpn-100-rev-c1) are both a CIG G-97S. The hardware is the same, so the firmware should be interchangeable. Save a full dump of the flash first, and compare the laser drivers on the two boards: the [Nokia G-010G-T](/ont-nokia-g-010g-t) and the [ZTE F6005](/ont-zte-f6005) are also the same hardware, but with the firmware of the first one the optical part of the second one does not work, because the laser driver is different[^cig-swap].
:::

<SfpDrawing name="nokia-g-010s-q" />

<!--@partial: ./_partials/ont-cig-g-97s.md-->

<!--@partial: ./_partials/ont-nokia-useful-command.md-->

## Boot log

::: details Boot log (stock firmware, ImageB, R4.2.104.046)
<<< ./serial_dump/nokia-g-010s-q-bootlog.txt
:::

<!--@partial: ./_partials/ont-cig-g-97s-links.md-->
