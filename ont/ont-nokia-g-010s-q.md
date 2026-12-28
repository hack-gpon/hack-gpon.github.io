---
title: Nokia G-010S-Q
has_children: false
parent: Nokia
alias: CIG G-97S
kernel: 2.6.30.9
sdk: Realtek Luna SDK 1.9
---

# Hardware Specifications

|                  |                                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| Vendor/Brand     | Nokia                                                                                                             |
| Model            | G-010S-Q                                                                                                          |
| ODM              | CIG                                                                                                               |
| ODM Product Code | G-97S                                                                                                             |
| Chipset          | [Realtek RTL9601CI](/chipset-realtek-rtl960x)                                                                     |
| Flash            | 16 MB (Macronix MX25L12835F)                                                                                      |
| RAM              | 32 MB                                                                                                             |
| System           | Linux 2.6.30.9 (Luna SDK 1.9.0)                                                                                   |
| SFP interfaces   |                                                                                                                   |
| Optics           | SC/APC                                                                                                            |
| IP address       | 192.168.100.1                                                                                                     |
| Web Gui          | ✅ Port 80 (⚠️ *only available when the PON connection **IS NOT** estabilished*), user `admin`, password `1234`    |
| Telnet           | ✅ user `admin`, password `1234`, but has access to limited GponSLID, full shell can be unlocked.                 |
| SSH              |                                                                                                                   |
| Serial           | ✅ 115200 baud, position of the pins not documented                                                                |
| Form Factor      | miniONT SFP                                                                                                       |

<NokiaName name="G-010S-Q" />

::: info Note
This stick and the [D-Link DPN-100 Rev C1](/ont-d-link-dpn-100-rev-c1) are both a CIG G-97S. The hardware is the same, so the firmware should be interchangeable.
:::

<SfpDrawing name="nokia-g-010s-q" />

<!--@partial: ./_partials/ont-cig-g-97s.md-->

<!--@partial: ./_partials/ont-nokia-useful-command.md-->

<!--@partial: ./_partials/ont-cig-g-97s-links.md-->
