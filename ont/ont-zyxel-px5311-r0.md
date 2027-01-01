---
title: Zyxel PX5311-R0
has_children: false
parent: Zyxel
alias: Airtel AOT5221ZY
kernel: 5.10.138
---

# Hardware Specifications

|                 |                                                                               |
| --------------- | ----------------------------------------------------------------------------- |
| Vendor/Brand    | Zyxel                                                                         |
| Model           | PX5311-R0                                                                     |
| ISP             | Airtel Xstream Fiber (India), as AOT5221ZY                                    |
| PCB             | `45-040-0001882`                                                              |
| Chipset         | [Realtek RTL9607DQ](/chipset-realtek-rtl960x#rtl9607dq)                       |
| CPU             | 2× ARM Cortex-A55 up to 1.2 GHz, GICv3, PSCI                                  |
| Flash           | SPI-NAND (Micron)                                                             |
| RAM             | 512 MiB DDR3                                                                  |
| System          | Zyxel/MSTC firmware `R_2.11` on OpenWrt 22.03.0, Linux 5.10.138               |
| Bootloader      | U-Boot "Taurus 2020.01", boots a FIT image with `bootm`                       |
| 2.5GBaseT       | No                                                                            |
| LAN             | 4× 10/100/1000 RJ45 (PHYs inside the SoC)                                     |
| Optics          | SC/APC                                                                        |
| PON PHY         | GPON                                                                          |
| POTS            | 1 FXS                                                                         |
| Wi-Fi           | AX3000 Wi-Fi 6: 5 GHz RTL8852CE (`wlan0`, up to 160 MHz) and 2.4 GHz RTL8192XBE (`wlan1`) |
| IP address      | 192.168.1.1                                                                   |
| Web Gui         | ✅ user `admin`, password `admin` or the one on the label                      |
| SSH             | ✅ after the configuration change below                                        |
| Serial          | ✅ 3-pin header                                                               |
| Serial baud     | 115200                                                                        |
| Serial encoding | 8-N-1                                                                         |
| Form Factor     | ONT                                                                           |

The Zyxel PX5311-R0 is sold by Airtel as AOT5221ZY; the [Zyxel PX5311-R1](/chipset-realtek-rtl960x#rtl9607f) is its AOT5222ZY, with an RTL9607F.

The SoC reads back chip ID `0x6706`, the Realtek/Cortina "Taurus" (CA8277C), and not the `0x6900` of the RTL9607F "Elnath" of the PX5311-R1[^forum-retake][^forum-ultron]. The two chips share most of the network engine, but several register blocks are at other offsets (QM table, NI_HV/MCE, ARB tables), so the device trees and drivers of one do not work unchanged on the other.

Airtel ships it as Wi-Fi 6 router with its 1 Gbps plans; it looks like the Sercomm AOT4221SR, an earlier Airtel ONT with a similar model code[^bbf]. The stock firmware is locked.

The hardware data on this page come from the OpenWrt port made for this ONT[^forum] and from its device tree[^aot5221zy-dts]; the stock kernel and the PCB code come from the unit described on Reddit[^reddit]; the stock firmware data from the access point guide of adrijshikhar[^ap-gist], which names the SoC RTL9617C.

The PX5311-T0 is the model of the same family that Zyxel sells in EMEA; its data sheet lists AX3000 Wi-Fi 6 with 2.4 GHz 2x2 and 5 GHz 3x3 with 2 spatial streams, 160 MHz in 5 GHz, Gigabit fiber, GbE LAN, VoIP, TR-069 and the Zyxel OPAL platform[^px5311-t0]. These are data of the T0: for the Airtel R0 the sources above confirm only AX3000 with 160 MHz in 5 GHz.

## Hardware

- **SoC**: chip ID `0x6706`; two Cortex-A55 brought up via PSCI, GICv3 at `0x4_f8000000`, 25 MHz architected timer.
- **Serial**: Cortina UART at `0xf43291b0` (the RTL9607F X400AXF has it at `0xf43291c0`), 115200 8-N-1.
- **Network**: Cortina NI network engine at `0x4_f4300000` (`cortina,ni-interface`) with four internal Gigabit PHYs, already initialized by U-Boot.
- **GPON**: PON register window at `0x4_f5500000`; the laser driver is reached over the SoC I2C at `0x4_f4329160`.
- **Flash**: the OpenWrt kernel detects a Micron SPI-NAND of 512 MiB (4 KiB pages, 256 KiB blocks, 256 B OOB); the stock partition table covers its first 128 MiB.
- **PCIe**: the stock device tree has two PCIe root complexes, for the two Wi-Fi radios; the Wi-Fi chips are not identified yet.
- **Wi-Fi**: 5 GHz Realtek RTL8852CE and 2.4 GHz Realtek RTL8192XBE, each on its own PCIe link[^regen].
- **Stock software**: Linux 5.10.138, built with the OpenWrt GCC 11.2.0 and binutils 2.37 toolchain[^reddit]; the Airtel firmware `R_2.11` is OpenWrt 22.03.0 (r19685-512e76967f) with BusyBox 1.33.2 and the Zyxel/MSTC CCC stack (`ccc_be`, `ccc_das`, `zywifid`, `wlan_manager`, `btm`) on top[^ap-gist][^regen]. The network drivers are the Cortina ones: `ca-rtk.ko` (switch and MAC), `ca-ne.ko` (network engine) and `fc_8277c.ko` (hardware NAT), the last named after the CA8277C[^regen].
- **LAN**: the four ports are `eth0.2.0` to `eth0.5.0`, bridged in `br0`; LAN 4 can be turned into an Ethernet WAN with PPPoE[^ap-gist][^regen].

## List of partitions

| dev  | Name          | Offset     | Size      | Content                                                |
| ---- | ------------- | ---------- | --------- | ------------------------------------------------------ |
| mtd0 | `boot`        | `0x000000` | 2 MiB     | Boot loader                                            |
|      |               | `0x200000` | 512 KiB   | Bad block list of the vendor, not mapped               |
| mtd1 | `env`         | `0x280000` | 256 KiB   | U-Boot environment                                     |
| mtd2 | `env2`        | `0x2c0000` | 256 KiB   | U-Boot environment (copy)                              |
| mtd3 | `static_conf` | `0x300000` | 256 KiB   |                                                        |
| mtd4 | `ubi_device`  | `0x340000` | to 128 MiB | UBI: system and `ubi_Config`                          |

The SPI-NAND holds these MTD partitions[^regen]:

| Partition | Content |
| --------- | ------- |
| `uboot` | Boot loader |
| `env`, `env2` | U-Boot environment and its copy |
| `zboot` | Second stage loader |
| `devconf`, `devconf_backup` | Device configuration |
| `pon_info` | GPON optical calibration |
| `mrd` | MAC addresses and serial number |
| `ubi_device` | UBI: the system (dm-verity SquashFS) and the overlay |
| `piubi` | UBI, second bank |
| `reserved` | |

The system runs from a read-only dm-verity SquashFS with a writable `/overlay`; `/etc` is an overlay on the flash, so `/etc/rc.local` survives a reboot.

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

## Root shell

The configuration backup (Maintenance > Backup/Restore, or `/cgi-bin/ExportSettings.cgi`) is an XML file encrypted with AES-256-ECB and a fixed key, `EwhJaD44DfprDOs7OXx9jzAtLg5PKtD8`. Decrypt it, set in the XML[^ap-gist]:

- `<UserLevel>0</UserLevel>` in the `<Account>` of `admin`: the login gets a root shell;
- `<Enable>1</Enable>` and `<LanAccess>1</LanAccess>` in `<SSH>`;

then encrypt it again and restore it from the same page. After the restart, log in with SSH as `admin`; the server has only an RSA host key:

```sh
ssh -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa admin@192.168.1.1
```

The Zyxel stack starts at `S99` and takes 25-45 seconds; at the end it sets again its bridge rules (`ebtables` FORWARD rules that drop DHCP on the LAN and Wi-Fi ports), so a change made by `rc.local` must wait for it or keep checking.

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
[^bbf]: *New ONT AOT-5221ZY*, Broadband Forum https://broadband.forum/threads/new-ont-aot-5221zy.227529/
[^reddit]: *Looking for Zyxel AOT-5221ZY kernel sources*, r/openwrt https://www.reddit.com/r/openwrt/comments/1yc43bv/looking_for_zyxel_aot5221zy_kernel_sources_or_a/
[^ap-gist]: *How to Turn the Airtel AOT5221ZY (Zyxel PX5311-R0) into a Rock-Solid Wi-Fi 6 Access Point*, adrijshikhar https://gist.github.com/adrijshikhar/6243fc1071990022e3b6e351d9530c21
[^px5311-t0]: *PX5311-T0 Dual-Band Wireless AX3000 GPON VoIP IAD*, Zyxel https://www.zyxel.com/service-provider/emea/en/products/fiber-oltsonts/gpon/hgus/px5311-t0
[^regen]: *Airtel AOT5221ZY (Zyxel PX5311-R0) Reverse Engineering & Unlock Toolkit*, REGEN-HALOGEN at bb88358 https://github.com/REGEN-HALOGEN/Airtel-Fiber-Zyxel-AOT5221ZY-router-Reverse-Engineering/tree/bb88358
