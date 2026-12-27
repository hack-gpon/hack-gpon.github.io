---
title: MACCHIATObin
has_children: false
alias: Single Slot, Dual Shot
---

# Hardware Specifications

|          |                                                       |
| -------- | ----------------------------------------------------- |
| Vendor   | MACCHIATObin                                          |
| Model    | Single Slot, Dual Shot                                |
| SoC      | Marvell ARMADA 8040                                   |
| SFP      | 2 SFP+, 1 SFP 2.5 [^xor]                              |
| Ethernet | 2 10GbE Multigig, 1 2.5GbE (only on Dual Shot [^xor]) |
| XGMII    | ✅                                                    |
| HSGMII   | ✅                                                    |
| SGMII    | ✅                                                    |
| Type     | Router                                                |
| Open source firmware | [OpenWrt for Single Shot](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=mvebu%2Fcortexa72&id=marvell_macchiatobin-singleshot), [OpenWrt for Double Shot](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=mvebu%2Fcortexa72&id=marvell_macchiatobin-doubleshot) |


- [Come avere i 2.5 Gbps su un unico dispositivo senza il Fastgate](https://forum.fibra.click/d/17836-come-avere-i-25-gbps-su-un-unico-dispositivo-senza-il-fastgate)
- [MACCHIATObin](http://macchiatobin.net/)

<hr>

[^xor]: In the Dual Shot model the RJ45 and the SFP are in XOR, i.e. either one or the other is usable, not both at the same time.