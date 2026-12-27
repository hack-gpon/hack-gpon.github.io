---
title: HG6145F1
has_children: false
parent: FiberHome
kernel: 4.19.183
redirect_from: /ont-fiberhome-hg6145f1
pon: GPON
---

The FiberHome HG6145F1 is a dual-band Wi-Fi 6 (802.11ax) GPON optical network terminal (ONT) router built on a Broadcom BCM68252 SoC, commonly deployed by Philippine ISPs like PLDT and Globe for residential fiber broadband, IPTV, and landline services. Featuring a 2.5 Gbps downstream / 1.25 Gbps upstream SC/UPC optical port, four Gigabit Ethernet LAN ports, one RJ-11 telephone port, and two USB 2.0 ports, it delivers high-speed wireless connectivity with 2x2 MIMO across 2.4 GHz and 5 GHz bands while supporting advanced ISP remote management via TR-069.

# Hardware Specifications

|                 |                                                       |
| --------------- | ----------------------------------------------------- |
| Vendor/Brand    | FiberHome                                             |
| Model           | HG6145F1                                              |
| Chipset         | [Broadcom BCM68252CR_A1](/chipset-broadcom)           |
| DRAM            | 512 MB                                                |
| Flash Size      | 256 MB                                                |
| CPU Arch        | 32-bit ARMv7-A                                        |
| CPU Clock       | 1.5GHz                                                |
| Ethernet Switch | Broadcom XRDP / UNIMAC                                |
| Bootloader      | U-Boot 2019.07-svn14605                               |
| System          | Linux 4.19.183                                        |
| Ethernet ports  | 4x1G                                                  |
| Optics          | SC/UPC                                                |
| IP address      | 192.168.1.1/24                                        |
| Web Gui         | ✅ user `adminpldt` / pass `Mj5UI3OPr9vYq8bCxl1rV50E` |
| SSH             | ❌                                                    |
| Telnet          | ❌                                                    |
| FTP             | ✅                                                    |
| Serial          | ✅                                                    |
| Serial baud     | 115200                                                |
| Serial encoding | 8-N-1                                                 |
| Form Factor     | ONT                                                   |

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset                     |
| ------- | ------------------ | ---- | ------------ | --------------------------- |
| 2.4 GHz | Wi-Fi 6 (802.11ax) | 2x2  | 574 Mbps     | Broadcom BCM6710 or BCM6756 |
| 5 GHz   | Wi-Fi 6 (802.11ax) | 2x2  | 2402 Mbps    | Broadcom BCM6710 or BCM6756 |

The boot log shows both chips, but not which one drives each band. FiberHome lists the device as [AX3000, 2+2](https://en.fiberhome.com/FASInformation/20240124/46086.html).

::: details HG6145F1 boot dump
<<< ./serial_dump/hg6145f1.txt
:::

# List of paritions

## MTD Partitions (`brcmnand.0` — 256 MiB NAND)

| Device       | Offset Range                | Size (Bytes)  | Size (MiB) | Name     | Contents / Filesystem                                                             |
| :----------- | :-------------------------- | :------------ | :--------- | :------- | :-------------------------------------------------------------------------------- |
| `mtd0`       | `0x00000000` – `0x00200000` | `2,097,152`   | 2 MiB      | `loader` | BootROM, U-Boot SPL, U-Boot TPL, U-Boot Proper, Env (`0x40000`)                   |
| `mtd1`       | `0x00200000` – `0x0c100000` | `200,278,016` | 191 MiB    | `image`  | `ubi0` container (Dual firmware banks: `bootfs0`/`rootfs0` & `bootfs1`/`rootfs1`) |
| `mtd2`       | `0x0c100000` – `0x0ff00000` | `65,011,712`  | 62 MiB     | `ipg`    | `ubi1` container (Persistent configuration, apps, and factory calibration)        |
| _(Unmapped)_ | `0x0ff00000` – `0x10000000` | `1,048,576`   | 1 MiB      | _(BBT)_  | NAND Bad Block Table reserved at end of flash (`page 130944` & `131008`)          |

---

## UBI Volumes

`ubi0` (Attached to `mtd1` — `image`, 1528 PEBs @ 128 KiB)
_Contains 6 user volumes across dual firmware slots (Active slot in log: **Image 1**):_

| Volume              | Name                  | Role                | Notes                                                  |
| :------------------ | :-------------------- | :------------------ | :----------------------------------------------------- |
| `ubi0:0` / `ubi0:1` | `bootfs0` / `rootfs0` | Firmware Bank 0     | Standby kernel/DTB FIT image and UBIFS root filesystem |
| `ubi0:3`            | `bootfs1`             | Active Kernel / DTB | FIT Image (`conf_lx_968252CREF`, Linux 4.19.183 + DTB) |
| `ubi0:4`            | `rootfs1`             | Active RootFS       | Read-Only UBIFS (`76 MiB` FS size / `629 LEBs`)        |

_(Note: Remaining 2 user volumes in `ubi0` are typically `metadata` / `uboot_env` or dummy/tag volumes used by Broadcom's `sdk boot_img` image selector.)_

`ubi1` (Attached to `mtd2` — `ipg`, 496 PEBs @ 128 KiB)
_Contains 4 persistent user volumes:_

| Volume   | Name       | Allocated Size | FS Size (LEBs)    | Mode      | Purpose                                              |
| :------- | :--------- | :------------- | :---------------- | :-------- | :--------------------------------------------------- |
| `ubi1:1` | `Apps`     | 36 MiB         | —                 | R/W       | Smart home / TR-069 / carrier plugin storage         |
| `ubi1:2` | `data`     | 10 MiB         | 8 MiB (`73 LEBs`) | R/W UBIFS | User settings, XML config (`/fhconf`), runtime state |
| `ubi1:3` | `factory`  | 5 MiB          | 3 MiB (`32 LEBs`) | R/O UBIFS | Factory calibration, MAC addresses, GPON SN/PLOAM    |
| `ubi1:4` | `reserved` | 6 MiB          | 4 MiB (`40 LEBs`) | R/W UBIFS | Carrier / ISP reserved persistent data               |

_(Note: Will be adding more after I'm done `decompiling`.)_
