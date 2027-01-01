---
title: Zyxel AOT-5221Zy
has_children: false
parent: Zyxel
---

# Hardware Specifications

|                 |                                                                               |
| --------------- | ----------------------------------------------------------------------------- |
| Vendor/Brand    | Zyxel                                                                         |
| Model           | AOT-5221Zy                                                                    |
| Chipset         | [Realtek RTL9607DQ](/chipset-realtek-rtl960x#rtl9607dq)                       |
| CPU             | 2× ARM Cortex-A55 up to 1.2 GHz, GICv3, PSCI                                  |
| Flash           | SPI-NAND (Micron)                                                             |
| RAM             | 512 MiB DDR3                                                                  |
| Bootloader      | U-Boot "Taurus 2020.01", boots a FIT image with `bootm`                       |
| 2.5GBaseT       | No                                                                            |
| LAN             | 4× 10/100/1000 RJ45 (PHYs inside the SoC)                                     |
| Optics          | SC/APC                                                                        |
| PON PHY         | GPON                                                                          |
| POTS            | 1 FXS                                                                         |
| Wi-Fi           | 5 GHz card on PCIe (Realtek RTL8852CE)                                        |
| Serial          | ✅ 3-pin header                                                               |
| Serial baud     | 115200                                                                        |
| Serial encoding | 8-N-1                                                                         |
| Form Factor     | ONT                                                                           |

The SoC reads back chip ID `0x6706`, the Realtek/Cortina "Taurus" (CA8277C), and not the `0x6900` of the RTL9607F "Elnath" of the [Zyxel PX5311-R1 (AOT5222ZY)](/chipset-realtek-rtl960x#rtl9607f)[^forum-retake][^forum-ultron]. The two chips share most of the network engine, but several register blocks are at other offsets (QM table, NI_HV/MCE, ARB tables), so the device trees and drivers of one do not work unchanged on the other.

The data on this page come from the OpenWrt port made for this ONT[^forum] and from its device tree[^aot5221zy-dts].

## Hardware

- **SoC**: chip ID `0x6706`; two Cortex-A55 brought up via PSCI, GICv3 at `0x4_f8000000`, 25 MHz architected timer.
- **Serial**: Cortina UART at `0xf43291b0` (the RTL9607F X400AXF has it at `0xf43291c0`), 115200 8-N-1.
- **Network**: Cortina NI network engine at `0x4_f4300000` (`cortina,ni-interface`) with four internal Gigabit PHYs, already initialized by U-Boot.
- **GPON**: PON register window at `0x4_f5500000`; the laser driver is reached over the SoC I2C at `0x4_f4329160`.
- **Flash**: the OpenWrt kernel detects a Micron SPI-NAND of 512 MiB (4 KiB pages, 256 KiB blocks, 256 B OOB); the stock partition table covers its first 128 MiB.
- **PCIe**: two root complexes; the 5 GHz Wi-Fi is a Realtek RTL8852CE (`10ec:c852`).

## List of partitions

| dev  | Name          | Offset     | Size      | Content                                                |
| ---- | ------------- | ---------- | --------- | ------------------------------------------------------ |
| mtd0 | `boot`        | `0x000000` | 2 MiB     | Boot loader                                            |
|      |               | `0x200000` | 512 KiB   | Bad block list of the vendor, not mapped               |
| mtd1 | `env`         | `0x280000` | 256 KiB   | U-Boot environment                                     |
| mtd2 | `env2`        | `0x2c0000` | 256 KiB   | U-Boot environment (copy)                              |
| mtd3 | `static_conf` | `0x300000` | 256 KiB   |                                                        |
| mtd4 | `ubi_device`  | `0x340000` | to 128 MiB | UBI: system and `ubi_Config`                          |

The per-unit data are in the `ubi_Config` UBI volume, file `config_hs.xml`: the base MAC address (`ELAN_MAC_ADDR`) and the GPON serial number (`GPON_SN`).

## LEDs and buttons

| Function | GPIO             |
| -------- | ---------------- |
| Power    | bank 0, pin 6    |
| PON      | bank 3, pin 4    |
| LOS (red)| bank 0, pin 11   |
| Internet | bank 3, pin 12   |
| LAN 1    | bank 3, pin 6    |
| LAN 2    | bank 3, pin 3    |
| LAN 3    | bank 3, pin 1    |
| LAN 4    | bank 3, pin 7    |
| WPS      | bank 3, pin 0    |
| FXS      | bank 0, pin 12   |
| Reset button (active low) | bank 4, pin 8  |
| WPS button (active low)   | bank 3, pin 16 |

The banks are those of the device tree: bank 0 at `0xf4329300`, bank 3 at `0xf432936c`, bank 4 at `0xf4329390`.

## Booting from RAM

The stock U-Boot can boot a FIT image (kernel, initramfs and device tree) loaded over TFTP, without writing the flash; a power cycle goes back to the stock firmware:

```
tftp 0x18000000 <image>.itb
fdt addr ${fdtcontroladdr}
fdt rm /signature
bootm 0x18000000#config-1
```

The GPON serial number, the MAC address and the laser calibration are per unit: an image must read them from the unit, not bring those of another one.

[^forum]: *Support for Zyxel AOT-5221Zy (Realtek RTL9607F / Cortina CA8277C) GPON ONT*, OpenWrt Forum https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848
[^forum-retake]: Post 9 of the same thread (chip IDs `0x6706` and `0x6900`, register offsets) https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848/9
[^forum-ultron]: Post 11 of the same thread ("AOT5221ZY is actually RTL9607DQ Taurus") https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848/11
[^aot5221zy-dts]: *rtl9607f_aot5221zy.dts*, AKoo7/openwrt at ad16404 https://github.com/AKoo7/openwrt/blob/ad164045fee14fcce77bc1334581b049efb8644a/target/linux/realtek-elnath/files-6.18/arch/arm64/boot/dts/realtek-elnath/rtl9607f_aot5221zy.dts
