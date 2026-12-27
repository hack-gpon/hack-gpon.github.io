---
title: SFP interfaces
has_children: false
nav_order: 2
pageClass: sfp-interfaces
---

The SFP interface is the electrical signal between the module and its host (router, switch, media converter, network card). It sets the speed of the link and it is independent of the speed of the PON: a GPON stick can receive up to 2.5 Gbps from the fiber, but with a 1 Gbps interface only 1 Gbps reaches the router.

The module and the host must use the same interface, or two compatible ones. This page explains which one is which; the encodings, the EEPROM values and the Linux names are in the [SFP standard](/sfp-standard#interfaces-table) page.

# At a glance

| Interface                 | Speed                  | Line rate   | Cage | Used by                                   |
| ------------------------- | ---------------------- | ----------- | ---- | ----------------------------------------- |
| [SGMII](#sgmii)           | 1 Gbps (also 10 / 100 Mbps) | 1.25 GBd | SFP  | GPON and EPON sticks, copper SFPs         |
| [1000BASE-X](#1000base-x) | 1 Gbps                 | 1.25 GBd    | SFP  | GPON and EPON sticks, optical SFPs        |
| [HSGMII](#hsgmii)         | 2.5 Gbps               | 3.125 GBd   | SFP  | GPON sticks                               |
| [2500BASE-X](#2500base-x) | 2.5 Gbps               | 3.125 GBd   | SFP  | GPON sticks, some XGS-PON and 10G-EPON sticks |
| [5GBASE-R](#5gbase-r)     | 5 Gbps                 | 5.15625 GBd | SFP+ | copper SFP+                               |
| [10GBASE-R](#10gbase-r)   | 10 Gbps                | 10.3125 GBd | SFP+ | XGS-PON and 10G-EPON sticks, optical SFP+ |
| [XSGMII](#xsgmii)         | 10 Gbps                | 10.3125 GBd | SFP+ | some copper SFP+                          |
| [USXGMII](#usxgmii)       | from 10 Mbps to 10 Gbps | 10.3125 GBd | SFP+ | copper SFP+, PHYs                        |

# 1 Gbps

## SGMII {#sgmii}

The serial version of GMII, made to connect a MAC to a PHY. The two ends are different: the *PHY side* tells the *MAC side* the speed and the duplex of the link. A stick can usually be set as PHY, for the routers and the switches, or as MAC, for the media converters: see [PHY mode, MAC mode and Base-X](/sfp-standard#phy-mode-mac-mode-and-base-x).

## 1000BASE-X {#1000base-x}

The interface of the 1 Gbps optical modules. The two ends are equal and the speed is fixed. It has the same line rate as SGMII: the two work together on many devices when the auto-negotiation is disabled on both sides.

# 2.5 Gbps

## HSGMII, HiSGMII {#hsgmii}

SGMII with the clock raised 2.5 times, also called 2.5G-SGMII. It is not a standard: each vendor has its own version, usually without auto-negotiation. `HiSGMII` is the name used by Realtek.

It is needed to get more than 1 Gbps from a GPON stick.

## 2500BASE-X {#2500base-x}

1000BASE-X with the clock raised 2.5 times. The line rate and the coding are the same as HSGMII, only the auto-negotiation changes: a stick in HSGMII mode works on most of the 2500BASE-X hosts when the auto-negotiation is disabled.

# 5 Gbps

## 5GBASE-R {#5gbase-r}

Found on some SFP+ hosts and copper modules. No stick documented on this site needs it.

# 10 Gbps

## 10GBASE-R, SFI, XFI {#10gbase-r}

The interface of the XGS-PON and 10G-EPON sticks and of the optical SFP+ modules. SFI is the name of the electrical signal on the pins of the SFP+, XFI the one of the older XFP modules: on the data sheets of the sticks they all mean 10GBASE-R.

## XGMII {#xgmii}

The 10 Gbps bus between the MAC and the PHY inside a chip or on the board. It is parallel, so it never reaches the pins of the SFP, where it becomes 10GBASE-R. In the SFP cage pages of this site **XGMII ✅ means that the cage works at 10 Gbps**.

## XSGMII {#xsgmii}

Also called 10G-SGMII: a vendor specific SGMII at 10 Gbps, rarely used.

## USXGMII {#usxgmii}

One interface for all the speeds from 10 Mbps to 10 Gbps: the line rate is always the 10 Gbps one and, as in SGMII, the PHY side tells the speed to the MAC side.

# Which ones work together

| Module     | Host with SGMII | Host with 1000BASE-X | Host with HSGMII | Host with 2500BASE-X | Host with 10GBASE-R |
| ---------- | --------------- | -------------------- | ---------------- | -------------------- | ------------------- |
| SGMII      | ✅ [^sides]     | without auto-negotiation | No           | No                   | No                  |
| 1000BASE-X | without auto-negotiation | ✅          | No               | No                   | No                  |
| HSGMII     | No              | No                   | ✅ [^sides]      | without auto-negotiation | No              |
| 2500BASE-X | No              | No                   | without auto-negotiation | ✅           | No                  |
| 10GBASE-R  | No              | No                   | No               | No                   | ✅                  |

The hosts and the sticks often support more than one interface: what matters is the one in use. "No" means that the line rates are different, so one of the two must be changed.

- An **SFP+ cage** accepts the SFP modules mechanically, but it does not always support 2.5 Gbps: many SFP+ ports only work at 1 and 10 Gbps. Check for HSGMII or 2500BASE-X in the specifications of the host.
- An **SFP cage** does not reach 10 Gbps: an XGS-PON stick needs an SFP+ cage, or a stick that can also work at 2500BASE-X.
- Many GPON sticks declare 1 Gbps in the EEPROM even if they support 2.5 Gbps: the port of the host must be forced to 2.5 Gbps.

# EEPROM values for each speed

The host reads from the EEPROM of the module (I2C address `0x50`, called `0xA0` in the standard) which speeds it supports. When a stick declares the wrong one, these are the values to write: choose **only one column**. They are the ones that Linux (e.g. OpenWrt) recognizes[^linux-sfpbus], other hosts may follow different rules.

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

All the values are hexadecimal. The **checksum** at `0x3F` is the lowest byte of the sum of the bytes from `0x00` to `0x3E`: Linux refuses the modules where it is wrong. The one at `0x5F` only covers the bytes from `0x40` to `0x5E` and does not change.

The commands to write them from OpenWrt with `i2cset` are in the [guide by Andrew Yong](https://ndoo.sg/projects:homelab:sfp_gpon_onu:eeprom_editing), which inspired these tables. That guide calls `0x0A` "Extended Compliance": in the standard and in Linux that field is at `0x24`.

::: danger Warning
Save the whole EEPROM before writing. On many sticks it is write protected or emulated by the firmware: in that case it must be changed from the stick. The EEPROM only tells the host which speed to use, the interface of the stick must also be set to the same one.
:::

# How to change the interface of a stick

- **Realtek**: the `LAN_SDS_MODE` variable, e.g. on the [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2).
- **Lantiq**: the `sgmii_mode` variable, see [Lantiq OpenWrt](/firmware-lantiq-openwrt).

::: warning
With an interface not supported by the host the stick becomes unreachable. On many sticks only the serial console can restore it.
:::

# Where to find them on Hack GPON

- the pages of the **sticks** list the supported ones in the *SFP interfaces* row;
- the pages of the **SFP cages** have a row for each interface;
- the pages of the **routers** list them in the *SFP* row.

The names of the interfaces have a tooltip with the speed in all the pages. The sticks without a PON MAC do not use any of these interfaces, see [SFP with PON MAC and w/o PON MAC](/ont-wo-mac).

[^sides]: One of the two must be the PHY side and the other one the MAC side. The routers and the switches are usually the MAC side, so the stick must be in PHY mode.
[^fc]: It declares 100 and 200 MB/s Fibre Channel: with a nominal rate of at least `1F` Linux enables both 2500BASE-X and 1000BASE-X. With `00`, and no other compliance code, Linux uses the nominal rate and enables only 2500BASE-X.
[^linux-sfpbus]: `sfp_module_parse_support()`, Linux kernel https://github.com/torvalds/linux/blob/master/drivers/net/phy/sfp-bus.c
