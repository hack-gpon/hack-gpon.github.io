---
title: SFP EEPROM editor
has_children: false
description: Bytes to write in the EEPROM of a SFP module to declare 1, 2.5, 5 or 10 Gbps
pageClass: sfp-interfaces
---

The router or the switch reads from the EEPROM of the module (I2C address `0x50`, called `0xA0` in the standard) which speeds it supports. Many GPON sticks declare 1 Gbps even if they work at 2.5 Gbps, and the host does not use the faster speed.

Choose the speed to declare: the tool shows the bytes to write. With a dump of the EEPROM it also shows what changes and computes the checksum.

<SfpEeprom />

# How to write it

These steps are for OpenWrt, or another Linux with access to the I2C bus of the SFP port.

1. Install the tools: `ethtool-full` and `i2c-tools`.
2. Save a copy of the EEPROM, `eth1` is the interface of the SFP port:
   ```sh
   ethtool -m eth1 raw on > eeprom.bin
   ethtool -m eth1 hex on
   ```
3. Find the bus: it is the one where `i2cdetect` shows the address `50`, and usually `51`:
   ```sh
   i2cdetect -l
   i2cdetect -y -r 0
   ```
4. Set the bus number in the tool, and run its commands.
5. Remove the module and insert it again, then check the result with `ethtool -m eth1` and `ethtool eth1`.

::: danger Warning
A write on the wrong bus or address can damage other devices. On many sticks the EEPROM is write protected or emulated by the firmware: if the values do not change, or go back after a reboot, they must be changed from the stick.

Do not write the EEPROM of another module: it would replace the serial number and the date code.
:::

The EEPROM only tells the host which speed to use: the [interface of the stick](/sfp-interfaces#how-to-change-the-interface-of-a-stick) must be set to the same speed.

# All the values

Choose **only one column**. They are the values that Linux recognizes[^linux-sfpbus], other hosts may follow different rules.

Optical modules and sticks:

| Address | Field               | 1000BASE-X (LX) | 2500BASE-X | 10GBASE-SR | 10GBASE-LR | 10GBASE-LRM | 10GBASE-ER |
| ------- | ------------------- | --------------- | ---------- | ---------- | ---------- | ----------- | ---------- |
| `0x03`  | 10G Ethernet        | `00`            | `00`       | `10`       | `20`       | `40`        | `80`       |
| `0x06`  | 1G Ethernet         | `02`            | `00`       | `00`       | `00`       | `00`        | `00`       |
| `0x0A`  | Fibre Channel speed | `00`            | `05` [^fc] | `00`       | `00`       | `00`        | `00`       |
| `0x0B`  | Encoding            | `01`            | `01`       | `06`       | `06`       | `06`        | `06`       |
| `0x0C`  | Nominal rate        | `0D`            | `1F`       | `67`       | `67`       | `67`        | `67`       |
| `0x24`  | Extended compliance | `00`            | `00`       | `00`       | `00`       | `00`        | `00`       |
| `0x3F`  | Checksum            | recalculate     | recalculate | recalculate | recalculate | recalculate | recalculate |

Copper modules, with a PHY inside:

| Address | Field               | 1000BASE-T (SGMII) | 2.5GBASE-T  | 5GBASE-T    | 10GBASE-T   | 10GBASE-T (30 m) |
| ------- | ------------------- | ------------------ | ----------- | ----------- | ----------- | ---------------- |
| `0x03`  | 10G Ethernet        | `00`               | `00`        | `00`        | `00`        | `00`             |
| `0x06`  | 1G Ethernet         | `08`               | `00`        | `00`        | `00`        | `00`             |
| `0x0A`  | Fibre Channel speed | `00`               | `00`        | `00`        | `00`        | `00`             |
| `0x0C`  | Nominal rate        | `0D`               | `1F`        | `34`        | `67`        | `67`             |
| `0x24`  | Extended compliance | `00`               | `1E`        | `1D`        | `16`        | `1C`             |
| `0x3F`  | Checksum            | recalculate        | recalculate | recalculate | recalculate | recalculate      |

All the values are hexadecimal. The checksum at `0x3F` is the lowest byte of the sum of the bytes from `0x00` to `0x3E`: Linux refuses the modules where it is wrong. The one at `0x5F` only covers the bytes from `0x40` to `0x5E` and does not change.

# Notes

- The change to 2500BASE-X is reported as working on the ODI DFP-34X-2C2 with the Banana Pi BPI-R3 and BPI-R4[^discussion].
- On MikroTik `0x06` must be `00`: with `02` and a nominal rate of `1F`, RouterOS also shows 10GBASE-SR and 10GBASE-LR[^discussion].
- Linux has a list of modules with wrong EEPROM values (e.g. [Nokia G-010S-P](/ont-nokia-g-010s-p) and [Huawei MA5671A](/ont-huawei-ma5671a)) that it already uses at 2.5 Gbps: see [the Linux kernel point of view](/sfp-standard#the-linux-kernel-point-of-view).
- The tool does not consider this list when it shows what Linux sees.

The procedure comes from the [guide by Andrew Yong](https://ndoo.sg/projects:homelab:sfp_gpon_onu:eeprom_editing). That guide calls `0x0A` "Extended Compliance": in the standard and in Linux that field is at `0x24`, so the copper values go there.

[^fc]: It declares 100 and 200 MB/s Fibre Channel: with a nominal rate of at least `1F` Linux enables both 2500BASE-X and 1000BASE-X. With `00`, and no other compliance code, Linux uses the nominal rate and enables only 2500BASE-X.
[^linux-sfpbus]: `sfp_module_parse_support()`, Linux kernel https://github.com/torvalds/linux/blob/master/drivers/net/phy/sfp-bus.c
[^discussion]: *Right SFP EEPROM config for DFP-34X-2C2*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/discussions/250
