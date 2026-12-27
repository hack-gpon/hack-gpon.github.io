---
title: Nokia G-010S-B
has_children: false
parent: Nokia
sdk: Lantiq FALC ON SDK
---

# Hardware Specifications

|                  |                                          |
| ---------------- | ---------------------------------------- |
| Vendor/Brand     | Nokia                                    |
| Model            | G-010S-B                                 |
| ODM              | SourcePhotonics                          |
| ODM Product Code |                                          |
| Chipset          | [Lantiq FALC ON-S PEB 38035 ET (PEB98035)](/chipset-lantiq-falc-on) |
| CPU              | MIPS 34Kc interAptiv                     |
| CPU Clock        | 400MHz                                   |
| Flash            | 32 MB (Macronix MX25L25635FZ2R-10G)      |
| RAM              | 64 MB (Winbond W9751G6KB-25I)            |
| System           | OpenWRT                                  |
| SFP interfaces   | HSGMII                                   |
| Optics           | SC/UPC                                   |
| IP address       | 192.168.1.10                             |
| Web Gui          | ✅ user `adminadmin`, password `ALC#FGU` |
| SSH              | ✅ user `ONTUSER`, password `SUGAR2A041` |
| Telnet           |                                          |
| Serial           | ✅ on SFP                                |
| Serial baud      | 115200                                   |
| Serial encoding  | 8-N-1                                    |
| Form Factor      | miniONT SFP                              |

<NokiaName name="G-010S-B" />

<ImageFigure file="g-010s-b_teardown_1.jpg" alt="G-010S-B Teardown" caption="G-010S-B Teardown" />
<ImageFigure file="g-010s-b_teardown_2.jpg" alt="G-010S-B Teardown" caption="G-010S-B Teardown" />

<!--@partial: ./_partials/ont-lantiq-falcon-architecture.md-->

## List of partitions

| dev   | size     | erasesize | name          |
| ----- | -------- | --------- | ------------- |
| mtd0  | 00040000 | 00010000  | "uboot"       |
| mtd1  | 00080000 | 00010000  | "uboot_env"   |
| mtd2  | 00c00000 | 00010000  | "linux"       |
| mtd3  | 0013cedb | 00010000  | "kernel"      |
| mtd4  | 00ac3125 | 00010000  | "rootfs"      |
| mtd5  | 00600000 | 00010000  | "rootfs_data" |
| mtd6  | 00c00000 | 00010000  | "image1"      |
| mtd7  | 00200000 | 00010000  | "configfs"    |
| mtd8  | 00300000 | 00010000  | "logfs"       |
| mtd9  | 00200000 | 00010000  | "extfs"       |
| mtd10 | 00010000 | 00010000  | "ri"          |
| mtd11 | 00010000 | 00010000  | "sfp"         |
| mtd12 | 00010000 | 00010000  | "ribackup"    |
| mtd13 | 00010000 | 00010000  | "reserve"     |

## Serial

The stick has a TTL 3.3v UART console (configured as 115200 8-N-1) that can be accessed from the SFP connector.

<SfpSerial name="Nokia G-010S-B" />

<MolexWiring name="Nokia G-010S-B" caption="How to connect the stick to the USB-TTL adapter with a Molex board" />

| USB TTL(UART) Adapter | SFP 20pins Molex connector |
| --------------------- | -------------------------- |
| 3.3V                  | pin #15 and #16            |
| TX                    | pin #3                     |
| RX                    | pin #6                     |
| GND                   | pin #14 and #10            |

::: warning Note
Try PIN 10 or other GND PINs if the connection doesn't work by using PIN 14.
:::

::: warning Note
Some USB TTL adapters label TX and RX pins the other way around: try to swap them if the connection doesn't work.
:::

# General Settings and Useful Commands

##  Disabling Dying Gasp
```sh
uci set gpon.gtc.nDyingGaspEnable='0'; uci commit gpon
```

# Hardware Modding

- [Nokia G-010S-A Pin 6 Iusse - Rsaxvc.net](https://rsaxvc.net/blog/2020/8/15/Nokia_G-010S-A_Pin_6_Issue.html)

# Miscellaneous Links

- [G-010S-A](https://github.com/hwti/G-010S-A)
- [Usage GPON module SFP in Spain](https://forum.mikrotik.com/viewtopic.php?t=116364&start=300)
- [Bypassing the HH3K up to 2.5Gbps using a BCM57810S NIC](https://www.dslreports.com/forum/r32230041-Internet-Bypassing-the-HH3K-up-to-2-5Gbps-using-a-BCM57810S-NIC)
- [Tech Info Depot Wiki](https://web.archive.org/web/20240925035421/https://en.techinfodepot.shoutwiki.com/wiki/Nokia_G-010S-B)


[^ponwiki-sps]: Chipset information sourced from [pon.wiki](https://pon.wiki/), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
