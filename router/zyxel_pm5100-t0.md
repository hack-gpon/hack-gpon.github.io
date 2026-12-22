---
title: Zyxel PM5100-T0
has_children: false
parent: Zyxel
---

# Hardware Specifications

|                  |                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------- |
| Vendor/Brand     | Zyxel                                                                               |
| Model            | PM5100-T0                                                                           |
| ODM              |                                                                                     |
| CPU              | [MediaTek/EcoNet EN7523OT](/chipset/chipset-econet) (Cortex-A53 dual-core, ARMv7 32-bit) |
| CPU Clock        |                                                                                     |
| Chipset          | [MediaTek/EcoNet EN7523OT](/chipset/chipset-econet)                                 |
| Flash            | SPI NAND 128 MiB (Winbond W25N01G)                                                 |
| RAM              | DDR3 256 MiB (1866 MHz)                                                            |
| System           | EcoNet SDK (Buildroot 2015.08.1)                                                   |
| Bootloader       | U-Boot 2014.04-rc1                                                                 |
| Kernel           | Linux 4.4.115                                                                      |
| Ethernet         | 4 1GbE LAN + 1 2.5GbE WAN (Airoha EN8811H)                                       |
| WiFi             |                                                                                     |
| USB              | 1 USB 2.0 + 1 USB 3.0 (xHCI)                                                     |
| Optics           | SC/APC                                                                              |
| IP address       |                                                                                     |
| Web Gui          | ✅                                                                                  |
| SSH              |                                                                                     |
| Telnet           |                                                                                     |
| Serial           | console=ttyS0,115200n8                                                              |
| Serial baud      | 115200                                                                              |
| Serial encoding  | 8-N-1                                                                               |
| Form Factor      | CPE with ONT                                                                        |

## Variants

| Variant    | Notes              |
| ---------- | ------------------ |
| PM5100-T0  | Base model         |
| PM5100-T1  | Variant            |

# Boot Log Analysis

The boot log reveals the following hardware and software details:

- **SoC**: EcoNet EN7523 (`Machine model: econet,en7523`, `GET_PACKAGE_ID=16`, `EN7523DT`)
- **DRAM**: 256 MiB DDR3-1866 (PCDDR3 AC Timing, 240 MiB usable by U-Boot)
- **Flash**: SPI NAND Winbond W25N01G 128 MiB (`mfr_id=0xef, dev_id=0xaa`), erase size 128 KiB, page size 2048, OOB 64
- **CPU**: Dual-core ARMv7 Cortex-A53 (`CPU: ARMv7 Processor [410fd034]`, SMP with 2 CPUs)
- **Bootloader**: U-Boot 2014.04-rc1 → Zyxel zloader v2.8.6
- **Kernel**: Linux 4.4.115, SMP, SquashFS root filesystem
- **PON PHY**: EN7571 GPON PHY (`EN7571 found!`, `PON PHY driver version is 230602.118.17`)
- **PON Mode**: GPON (`working_mode: 1`)
- **WAN PHY**: Airoha EN8811H 2.5G Ethernet PHY (v1.0.3 / v1.2.4), HSGMII mode
- **LAN**: 4-port internal switch (eth0.1-eth0.4), Type 10
- **PCIe**: 2 ports (both link down in this log - no WiFi cards)
- **USB**: xHCI controller with 2 USB 2.0 ports + 1 USB 3.0 port
- **HW NAT**: Ralink HW NAT Module (512 SRAM FOE entries, 16384 DRAM FOE entries, 64B entry size)
- **Firmware**: Zyxel ZLD-2.8 based, BusyBox v1.20.1, ZCMD management framework
- **Management**: TR-069 (cwmp), OMCI, web GUI, LED control, Zyxel backend modules

## NAND Partition Layout

| Partition      | Offset              | Size    |
| -------------- | ------------------- | ------- |
| bootloader     | 0x000000000000      | 512 KiB |
| romfile        | 0x000000080000      | 256 KiB |
| tclinux        | 0x0000000c0000      | 32 MiB  |
| tclinux_slave  | 0x0000020c0000      | 32 MiB  |
| wwan           | 0x0000040c0000      | 1 MiB   |
| data           | 0x0000041c0000      | 8 MiB   |
| rom-d          | 0x0000049c0000      | 1 MiB   |
| misc           | 0x000004ac0000      | 35 MiB  |
| reservearea    | 0x000006dc0000      | ~3 MiB  |

## Kernel Command Line

```
sdram_conf=0x00108893 ethaddr=xx:xx:xx:xx:xx:xx snmp_sysobjid=1.2.3.4.5
country_code=E1 onu_type=11 qdma_init=33 root=/dev/mtdblock3 ro
console=ttyS0,115200n8 earlycon bootflag=0 serdes_sel=4
board_args=ffffffff:0a000000 fw_port=2
```

## PON Initialization Sequence

The boot log shows the full PON initialization:
1. **xPON PHY init**: SoC-level PHY configuration, NCPO recovery settings
2. **EN7571 detection**: EN7571 GPON PHY found and initialized
3. **Optical calibration**: FLASH matrix, PWRADC, BG voltage, RSSI reference, eFuse offsets
4. **Tx calibration**: CDR enable, T0/T1 delay, APD init, initial current/PWR/ER loaded
5. **DDMI**: Internal DDMI and KT (Kill Temperature) enabled
6. **xPON driver**: Data structures allocated, XPON Mapping Module loaded
7. **PON VLAN**: `pon_vlan_init`, IGMP module initialized
8. **Connection**: `ponTime:ONU Ready` → `ponTime:Connection Start`

# OpenWrt / PonWrt Support

The EN7523 is part of the EcoNet family covered by the `econet` target in [PonWrt](https://github.com/pbs05/ponwrt) (ImmortalWrt fork with PON support). The open-source xPON driver work for EN7523/EN751221 includes:

- [cjdelisle/econet_xpon](https://github.com/cjdelisle/econet_xpon) - Standalone GPL-2.0 GPON/EPON driver for EN751221 family
- [cjdelisle/econet_eth](https://github.com/cjdelisle/econet_eth) - Ethernet driver companion
- [pbs05/openwrt-pon-drivers](https://github.com/pbs05/openwrt-pon-drivers) - Open-source PON MAC drivers for Airoha AN7581/AN7583 (related architecture)
- [pbs05/openwrt-pon-userspace](https://github.com/pbs05/openwrt-pon-userspace) - OMCI/OAM agent, ponctl, LuCI PON interface
- [Yuzhii0718/airoha-collection](https://github.com/Yuzhii0718/airoha-collection) - `airoha-gpon-en757x` driver package for EN7570/EN7571 GPON PHY

# Miscellaneous Links

