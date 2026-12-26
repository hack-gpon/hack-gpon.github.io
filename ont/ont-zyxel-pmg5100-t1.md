---
title: Zyxel PM5100-T1 
has_children: false
parent: Zyxel
kernel: 4.4.115
---

# Hardware Specifications

|                 |                                                       |
| --------------- | ----------------------------------------------------- |
| Vendor/Brand    | Zyxel                                                 |
| Model           | PM5100-T1                                             |
| Chipset         | [MediaTek/EcoNet EN7523DT](/chipset-econet)     |
| Flash           | 128 MiB SPI NAND (Winbond W25N01G)                   |
| RAM             | 256 MiB DDR3-1866                                     |
| System          | EcoNet SDK (Buildroot 2015.08.1)                      |
| Bootloader      | U-Boot 2014.04-rc1 + Zyxel zloader v2.8.6            |
| Kernel          | Linux 4.4.115                                         |
| 2.5GBaseT       | Yes (Airoha EN8811H)                                  |
| Optics          | SC/APC                                                |
| PON PHY         | EN7571 GPON                                           |
| IP address      |                                                       |
| Web Gui         | ✅                                                    |
| SSH             |                                                       |
| Telnet          |                                                       |
| Serial          | ✅ (ttyS0, 115200 8-N-1)                             |
| Form Factor     | ONT                                                   |

<ImageFigure file="zyxel-pmg5100t1/front.jpg" alt="PM5100-T1" caption="PM5100-T1" />
<ImageFigure file="zyxel-pmg5100t1/back.jpg" alt="PM5100-T1" caption="PM5100-T1" />
<ImageFigure file="zyxel-pmg5100t1/port.jpg" alt="PM5100-T1" caption="PM5100-T1" />
<ImageFigure file="zyxel-pmg5100t1/back-board.jpg" alt="PM5100-T1 Teardown" caption="PM5100-T1 Teardown" />
<ImageFigure file="zyxel-pmg5100t1/front-board.jpg" alt="PM5100-T1 Teardown" caption="PM5100-T1 Teardown" />

# Boot Log

::: details PM5100-T1 boot log (MAC address and password removed)
<<< ./serial_dump/pm5100-t1.txt
:::

The boot log shows the following hardware and software:

- **SoC**: EcoNet EN7523 (`Machine model: econet,en7523`, `GET_PACKAGE_ID=16`, `EN7523DT`)
- **DRAM**: 256 MiB DDR3-1866 (PCDDR3 AC Timing, 240 MiB usable by U-Boot)
- **Flash**: SPI NAND Winbond W25N01G 128 MiB (`mfr_id=0xef, dev_id=0xaa`), erase size 128 KiB, page size 2048, OOB 64
- **CPU**: Dual-core ARMv7 Cortex-A53 (`CPU: ARMv7 Processor [410fd034]`, SMP with 2 CPUs)
- **Bootloader**: U-Boot 2014.04-rc1 → Zyxel zloader v2.8.6
- **Kernel**: Linux 4.4.115, SMP, SquashFS root filesystem
- **FIT Image**: `ECONET Linux kernel` (LZMA compressed, SHA1 verified)
- **PON PHY**: EN7571 GPON PHY (`EN7571 found!`, `PON PHY driver version is 230602.118.17`)
- **PON Mode**: GPON (`working_mode: 1`)
- **2.5G LAN PHY**: Airoha EN8811H (driver v1.2.4), HSGMII mode; the port is `eth2`, bridged in `br0`
- **Internal switch**: `eth0.1`-`eth0.4`, created by the driver and then removed from the bridge: the ONT has only the 2.5G port
- **PCIe**: 2 ports (both link down in this log)
- **USB**: xHCI controller of the SoC, with no USB connector on the board
- **HW NAT**: Ralink HW NAT Module (512 SRAM FOE entries, 16384 DRAM FOE entries, 64B entry size)
- **Firmware**: Zyxel ZLD-2.8 based, BusyBox v1.20.1, ZCMD management framework
- **Management**: TR-069 (cwmp), OMCI, web GUI, LED control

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
| reservearea    | 0x000006dc0000      | 2.25 MiB |

## Kernel Command Line

```
sdram_conf=0x00108893 ethaddr=xx:xx:xx:xx:xx:xx snmp_sysobjid=1.2.3.4.5
country_code=E1 onu_type=11 qdma_init=33 root=/dev/mtdblock3 ro
console=ttyS0,115200n8 earlycon bootflag=0 serdes_sel=4
board_args=ffffffff:0a000000 fw_port=2
```
