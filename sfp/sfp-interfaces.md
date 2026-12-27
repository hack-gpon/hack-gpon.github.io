---
title: SFP interfaces
section: SFP
nav_title: Interfaces and speeds
nav_order: 2
has_children: false
pageClass: sfp-interfaces
---

The SFP interface is the electrical signal between the module and its host (router, switch, media converter, network card). It sets the speed of the link and it is independent of the speed of the PON: a GPON stick can receive up to 2.5 Gbps from the fiber, but with a 1 Gbps interface only 1 Gbps reaches the router.

The module and the host must use the same interface, or two compatible ones. This page explains which one is which; the encodings, the EEPROM values and the Linux names are in the [SFP standard](/sfp-standard#interfaces-table) page, what goes through each pin is in [Ethernet and SFP pins](/ethernet-sfp-pins).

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

# When the host uses the wrong speed

The host reads the supported speeds from the EEPROM of the module, and many GPON sticks declare 1 Gbps even if they work at 2.5 Gbps. The port of the host can be forced to the right speed or, if it is not possible, the EEPROM can be changed: the [SFP EEPROM editor](/ont-ethtool-print-eeprom) shows the bytes to write for each speed.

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
