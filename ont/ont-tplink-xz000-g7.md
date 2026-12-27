---
title: TP-Link XZ000-G7
has_children: false
parent: TP-Link
kernel: 3.16.0
---

# Hardware Specifications

|              |                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------- |
| Vendor/Brand | TP-Link                                                                                     |
| Model        | XZ000-G7 (v1.0 / v1.20 TR)                                                                  |
| Chipset      | [Faraday/GalaChip GC1601](/chipset-galachip)                                                |
| CPU          | ARMv5l 32-bit (Faraday FA626TE @ 533 MHz)                                                   |
| Flash        | 4MB (cFeon QH32B-104HIP) on v1.0<br>8MB SPI-NOR (JEDEC ID 0x204017) on v1.20                |
| RAM          | 32MB                                                                                        |
| System       | Linux (Kernel 3.16.0, uClibc)                                                               |
| HSGMII       | No                                                                                          |
| 2.5GBaseT    | No                                                                                          |
| Optics       | UX3320S SC/APC                                                                              |
| IP address   | `192.168.1.1/24` (v1.0)<br>`192.168.10.254/24` (v1.20 TR)                                   |
| Web Gui      | ✅ username `admin`, password `admin` (v1.0) or `TsPeLbN<last 4 bytes of LAN MAC>` (v1.20)  |
| SSH          | ❌                                                                                          |
| Telnet       | ✅ Locked down CLI                                                                          |
| Serial       | ✅ 115200 8-N-1 (Direct UID 0 root shell on v1.20)                                          |
| Form Factor  | ONT                                                                                         |

::: info Note
This ONT uses the Faraday/Galachip GC1601 chipset, which is relatively uncommon. The device uses a custom Galachip-specific SDK. Very little public documentation exists about this chipset.
:::

## Default Admin Password (v1.20 TR)

On hardware revision **v1.20** (tested on build `0.8.0 3.0.0 v608e.0 Build 250926`), the default Web GUI and Telnet password for the `admin` user is derived from the device's **LAN MAC address**:

- **Format:** `TsPeLbN` + last 4 bytes of the LAN MAC address in uppercase hexadecimal.
- **Example:** For LAN MAC `02:00:00:12:34:56`, the default password is `TsPeLbN00123456`.

# Internal Photo

<ImageFigure file="tp-link/tp-link-XZ000-G7-V1.0.jpg" alt="XZ000-G7 V1.0" caption="XZ000-G7 V1.0" />

# Flash Layout

## v1.0 (4MB Flash)

| dev  | size   | erasesize | name       | Notes           |
| ---- | ------ | --------- | ---------- | --------------- |
| mtd0 | 400000 | 1000      | "whole"    | Full flash      |
| mtd1 | 20000  | 1000      | "uboot"    | loader + U-Boot |
| mtd2 | 170000 | 1000      | "kernel"   | zImage + DTB    |
| mtd3 | 240000 | 1000      | "rootfs"   | Squashfs        |
| mtd4 | 20000  | 1000      | "misc"     | XML Config      |
| mtd5 | 10000  | 1000      | "hwconfig" | MAC+BOSA config |

## v1.20 TR (8MB Dual-Bank Flash)

| dev  | size   | name      | Notes              |
| ---- | ------ | --------- | ------------------ |
| mtd0 | 800000 | "whole"   | Full flash         |
| mtd1 | 20000  | "uboot"   | Bootloader         |
| mtd2 | 160000 | "kernel1" | Kernel Bank 1      |
| mtd3 | 260000 | "rootfs1" | Rootfs Bank 1      |
| mtd4 | 160000 | "kernel2" | Kernel Bank 2      |
| mtd5 | 260000 | "rootfs2" | Rootfs Bank 2      |
| mtd6 | 50000  | "misc"    | XML Config         |
| mtd7 | 10000  | "hwconfig"| MAC + BOSA config  |

# Miscellaneous Links

- [TP-Link XZ000-G7 product page](https://www.tp-link.com/nordic/service-provider/gpon/xz000-g7/)
- [XZ000-G7 additional info (Portuguese)](https://www.tripleoxygen.net/wiki/ont/tplink/xz000-g7-br-v1)
- [XZ000-G7 v1.2 (TR) hardware, flash layout, and password derivation research](https://codeberg.org/exsheal/tplink-xz000-g7-v1.2-research)
