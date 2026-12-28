---
title: ODI ZTE DFP-34G-2C2
description: Old model 2020 - v04
has_children: false
parent: HSGQ (formerly ODI)
alias: Usourcetech UGP-N1S
kernel: 2.6.32
---

# Hardware Specifications

|              |                                                 |
| ------------ | ----------------------------------------------- |
| Vendor/Brand | ODI                                             |
| Model        | DFP-34G-2C2                                     |
| Chipset      | [ZTE ZX279125](/chipset-zte-zx279)              |
| CPU Clock    | 600Mhz                                          |
| Flash        | 16 MB                                           |
| RAM          | 32 MB                                           |
| System       | System ZTE Linux (based on Linux Kernel 2.6.32) |
| SFP interfaces | 1 Gbps only, no HSGMII                          |
| Optics       | SC/UPC                                          |
| IP address   | 192.168.1.1                                     |
| Web Gui      | ✅ user `admin`, password `admin`               |
| SSH          |                                                 |
| Telnet       | ✅ user `root`, password `Pon521`               |
| Serial       |                                                 |
| Form Factor  | miniONT SFP                                     |


<SfpDrawing name="odi-dfp-34g-2c2-zte" />
<ImageFigure file="zte-dfp-34x-2c2.jpg" alt="ODI ZTE DFP-34X-C2C" caption="ODI ZTE DFP-34X-C2C" />
<ImageFigure file="zte-dfp-34x-2c2_teardown_1.jpg" alt="ODI ZTE DFP-34X-C2C Teardown" caption="ODI DFP-34X-C2C Teardown" />
<ImageFigure file="zte-dfp-34x-2c2_teardown_2.jpg" alt="ODI ZTE DFP-34X-C2C Teardown" caption="ODI DFP-34X-C2C Teardown" />

## List of software versions
- LX.X.V1.0.0

## List of partitions
 
| dev   | size     | erasesize | name             |
| ----- | -------- | --------- | ---------------- |
| mtd0  | 00800000 | 00001000  | "whole flash"    |
| mtd1  | 00040000 | 00001000  | "uboot"          |
| mtd2  | 00130000 | 00001000  | "kernel0"        |
| mtd3  | 00130000 | 00001000  | "kernel1"        |
| mtd4  | 00010000 | 00001000  | "others"         |
| mtd5  | 00010000 | 00001000  | "parameter tags" |
| mtd6  | 00060000 | 00001000  | "usercfg"        |
| mtd7  | 00270000 | 00001000  | "rootfs0"        |
| mtd8  | 00270000 | 00001000  | "rootfs1"        |


This stick supports dual boot. 

`kernel0` and `rootfs0` respectively contain kernel and firmware of the first image, while `kernel1` and `rootfs1` contain kernel and firmware of the second one

# Miscellaneous Links

- [Asenheim firmware repository](https://cloud.asenheim.org/s/tqGTgBDSZgoKFyg) - alternative firmware collection for ODI/HSGQ, Alcatel/Nokia and Huawei modules
- [GPON module Dfp-34g-2c2 sfp](https://forum.openwrt.org/t/gpon-module-dfp-34g-2c2-sfp/51641)
- [Ditch ONU, use GPON SFP on Business Grade Router, Mikrotik/Ubiquiti/pfSense (Home Networking)](https://forum.lowyat.net/topic/4925452)
- [Usage GPON module SFP in Spain](https://forum.mikrotik.com/viewtopic.php?t=116364&start=300)
- [For the new model ODI Realtek DFP-34X-C2C](/ont-odi-realtek-dfp-34x-2c2)
- [Usource GPON ONU STICK](https://www.usourcetech.com/web/userfiles/download/GPONSTICKSFPCLASSB-2B_Rev01.pdf)
