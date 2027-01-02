---
title: D-LINK DPN-100 Rev C1
has_children: false
parent: D-LINK
sdk: Realtek Luna SDK 1.9
kernel: 2.6.30.9
---

# Hardware Specifications

|                  |                                                          |
| ---------------- | -------------------------------------------------------- |
| Vendor/Brand     | D-LINK                                                   |
| Model            | DPN-100 Rev C1                                           |
| ODM              | CIG                                                      |
| ODM Product Code | [G-97S](/ont-cig-g-97s)                                  |
| Chipset          | [Realtek RTL9601CI](/chipset-realtek-rtl960x)            |
| Flash            | 16 MB (Macronix MX25L12835F)                             |
| RAM              | 32 MB                                                    |
| System           | Linux 2.6.30.9 (Luna SDK 1.9.0)                                   |
| SFP interfaces   | HSGMII                                                   |
| Optics           | SC/APC                                                   |
| IP address       | 192.168.100.1                                            |
| Web Gui          |                                                          |
| SSH              |                                                          |
| Telnet           | ✅ user `root`, password `admin` (only on R4.2.104.033e) |
| Serial           |                                                          |
| Form Factor      | miniONT SFP                                              |

::: info Note
This stick and the [Nokia G-010S-Q](/ont-nokia-g-010s-q) are both a CIG G-97S. The hardware is the same, so the firmware should be interchangeable. Save a full dump of the flash first, and compare the laser drivers on the two boards: the [Nokia G-010G-T](/ont-nokia-g-010g-t) and the [ZTE F6005](/ont-zte-f6005) are also the same hardware, but with the firmware of the first one the optical part of the second one does not work, because the laser driver is different[^cig-swap].
:::

<SfpDrawing name="d-link-dpn-100-c1" />
<ImageFigure file="dpn-100-rev-c1.png" alt="DPN-100 Rev C1" caption="DPN-100 Rev C1" />
<!--@partial: ./_partials/ont-cig-g-97s.md-->

<!--@partial: ./_partials/ont-nokia-useful-command.md-->

<!--@partial: ./_partials/ont-cig-g-97s-links.md-->
