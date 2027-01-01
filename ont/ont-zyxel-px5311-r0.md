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
| Chipset         | [Realtek RTL9607DQ](/chipset-realtek-rtl960x#rtl8277c)                        |
| CPU             | 4× ARM Cortex-A55 up to 1.2 GHz                                               |
| Flash           | 512 MiB SPI-NAND                                                              |
| RAM             | 512 MiB DDR3                                                                  |
| System          | Zyxel/MSTC firmware `R_2.11` on OpenWrt 22.03.0, Linux 5.10.138               |
| Bootloader      | U-Boot "Taurus 2020.01", boots a FIT image with `bootm`                       |
| 2.5GBaseT       | No                                                                            |
| LAN             | 4× 10/100/1000 RJ45 (PHYs inside the SoC)                                     |
| Optics          | SC/APC                                                                        |
| PON PHY         | GPON                                                                          |
| POTS            | 1 FXS                                                                         |
| Wi-Fi           | AX3000 Wi-Fi 6: 5 GHz RTL8852C (`wlan0`, up to 160 MHz) and 2.4 GHz RTL8192XB (`wlan1`) |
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

The hardware data on this page come from the OpenWrt port made for this ONT[^forum] and from its device tree[^aot5221zy-dts]; the stock kernel and the PCB code come from the unit described on Reddit[^reddit]; the stock firmware data from the access point guide of adrijshikhar[^ap-gist] and from the dump of REGEN-HALOGEN[^regen]. The sources give the SoC different names (RTL9607DQ, RTL9617C, RTL9607C): they are [names of the same die](/chipset-realtek-rtl960x#rtl8277c), except the RTL9607C, which is a MIPS chip.

The PX5311-T0 is the model of the same family that Zyxel sells in EMEA; its data sheet lists AX3000 Wi-Fi 6 with 2.4 GHz 2x2 and 5 GHz 3x3 with 2 spatial streams, 160 MHz in 5 GHz, Gigabit fiber, GbE LAN, VoIP, TR-069 and the Zyxel OPAL platform[^px5311-t0]. These are data of the T0: for the Airtel R0 the sources above confirm only AX3000 with 160 MHz in 5 GHz.

## Hardware

- **SoC**: chip ID `0x6706`; four Cortex-A55 in the stock device tree (the OpenWrt port declares only two), GICv3 at `0x4_f8000000`, 25 MHz architected timer.
- **Serial**: Cortina UART at `0xf43291b0` (the RTL9607F X400AXF has it at `0xf43291c0`), 115200 8-N-1.
- **Network**: Cortina NI network engine at `0x4_f4300000` (`cortina,ni-interface`) with four internal Gigabit PHYs, already initialized by U-Boot.
- **GPON**: PON register window at `0x4_f5500000`; the laser driver is reached over the SoC I2C at `0x4_f4329160`.
- **Flash**: 512 MiB SPI-NAND. The chip changes between the units: one has 128 KiB blocks[^regen], another a Micron with 256 KiB blocks[^forum].
- **Wi-Fi**: two PCIe links in use; the stock driver `rtk_wifi6.ko` supports the Realtek RTL8852C (5 GHz) and RTL8192XB (2.4 GHz)[^regen].
- **Stock software**: Linux 5.10.138, built with the OpenWrt GCC 11.2.0 and binutils 2.37 toolchain[^reddit]; the Airtel firmware `R_2.11` is OpenWrt 22.03.0 (r19685-512e76967f) with BusyBox 1.33.2 and the Zyxel/MSTC CCC stack (`ccc_be`, `ccc_das`, `zywifid`, `wlan_manager`, `btm`) on top[^ap-gist][^regen]. The network drivers are the Cortina ones: `ca-rtk.ko` (switch and MAC), `ca-ne.ko` (network engine) and `fc_8277c.ko` (hardware NAT), the last named after the CA8277C[^regen].
- **LAN**: the four ports are `eth0.2.0` to `eth0.5.0`, bridged in `br0`; LAN 4 can be turned into an Ethernet WAN with PPPoE[^ap-gist][^regen].

## List of partitions

From the boot arguments of the stock firmware[^regen]:

| dev   | Name             | Offset       | Size      |
| ----- | ---------------- | ------------ | --------- |
| mtd0  | `uboot`          | `0x00000000` | 2 MiB     |
| mtd1  | `env`            | `0x00280000` | 256 KiB   |
| mtd2  | `env2`           | `0x002c0000` | 256 KiB   |
| mtd3  | `zboot`          | `0x00300000` | 1 MiB     |
| mtd4  | `devconf`        | `0x00400000` | 1 MiB     |
| mtd5  | `devconf_backup` | `0x00500000` | 1 MiB     |
| mtd6  | `pon_info`       | `0x00600000` | 1 MiB     |
| mtd7  | `mrd`            | `0x00700000` | 512 KiB   |
| mtd8  | `ubi_device`     | `0x00780000` | 230 MiB   |
| mtd9  | `piubi`          | `0x0ed80000` | 259.5 MiB |
| mtd10 | `reserved`       | `0x1f100000` | 15 MiB    |

On the [PX5311-R1](/chipset-realtek-rtl960x#rtl9607f) `pon_info` holds the GPON optical calibration and `mrd` the MAC addresses and the serial number: save both before writing the flash.

| UBI          | Volumes |
| ------------ | ------- |
| `ubi_device` | `ubi_Config` (10 MiB), two banks of device tree, kernel and root filesystem (`ubi_DTB0`, `ubi_k0`, `ubi_r0` and `ubi_DTB1`, `ubi_k1`, `ubi_r1`), `ubi_tlv`, `ubi_backup_tlv` |
| `piubi`      | `ubi_apps` (195 MiB), `ubi_mrdcert1`, `ubi_mrdcert2`, `ubi_romd` |

The root filesystem is a read-only SquashFS. `/etc` is an overlay kept in `/config/openwrt_config/upper`, so `/etc/rc.local` survives a reboot[^ap-gist].

## LEDs and buttons

From the stock device tree[^regen], which also declares a Wi-Fi button and two USB LEDs:

| Function     | GPIO            | Active |
| ------------ | --------------- | ------ |
| Power        | bank 0, pin 11  | high   |
| PON          | bank 0, pin 9   | low    |
| LOS          | bank 0, pin 10  | low    |
| Internet     | bank 0, pin 2   | low    |
| LAN port 0   | bank 0, pin 4   | low    |
| LAN port 1   | bank 0, pin 3   | low    |
| LAN port 2   | bank 0, pin 1   | low    |
| LAN port 3   | bank 0, pin 0   | low    |
| WPS          | bank 0, pin 5   | high   |
| FXS          | bank 0, pin 12  | high   |
| Reset button | bank 0, pin 8   | low    |
| WPS button   | bank 3, pin 7   | low    |

The GPIO controller is at `0xf43292c0`, with five banks.

## Root shell

The configuration backup (Maintenance > Backup/Restore, or `/cgi-bin/ExportSettings.cgi`) is an XML file encrypted with AES-256-ECB and a fixed key, `EwhJaD44DfprDOs7OXx9jzAtLg5PKtD8`. Decrypt it, set in the XML[^ap-gist]:

- `<UserLevel>0</UserLevel>` in the `<Account>` of `admin`: the login gets a root shell;
- `<Enable>1</Enable>` and `<LanAccess>1</LanAccess>` in `<SSH>`;

then encrypt it again and restore it from the same page. After the restart, log in with SSH as `admin`; the server has only an RSA host key:

```sh
ssh -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa admin@192.168.1.1
```

To keep `admin` as it is, add instead a second user of level 0 in `X_5067F0_Ext` > `LoginPrivilegeMgmt`, after `<i1>`; it logs in with SSH as root[^backup-gist]:

```xml
<i2>
  <Privilege PARAMETER="configured" TYPE="string" LENGTH="128">FFF FFF FFF FFF FFF FFF FFF FFF FFF</Privilege>
  <Password PARAMETER="configured" TYPE="string" LENGTH="64">your_password</Password>
  <UserName PARAMETER="configured" TYPE="string" LENGTH="32">user2</UserName>
  <UserLevel PARAMETER="configured" TYPE="uint8" MAX="2" MIN="0">0</UserLevel>
  <Enable PARAMETER="configured" TYPE="boolean">1</Enable>
</i2>
```

The Zyxel stack starts at `S99` and takes 25-45 seconds; at the end it sets again its bridge rules (`ebtables` FORWARD rules that drop DHCP on the LAN and Wi-Fi ports), so a change made by `rc.local` must wait for it or keep checking.

## Settings in the configuration file

The decrypted backup follows the TR-069 data model, under `InternetGatewayDevice`. Useful entries[^backup-gist]:

| Path                                            | Setting                                                                 |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| `X_5067F0_Ext/LoginPrivilegeMgmt`               | Users of the Web GUI and of SSH; the passwords are in plain text         |
| `X_5067F0_RemoteMGMT/SSH`, `TELNET`, `HTTP`, `ICMP` | `Interface`: where the service answers, `LAN`, `WAN` or `Disable`    |
| `ManagementServer`                              | TR-069. `EnableCWMP` at `0` disables it; add the line if it is missing   |
| `WANDevice/i1/WANConnectionDevice`              | WAN connections: VLAN, PPPoE user and password                          |
| `LANDevice/i1/LANHostConfigManagement`          | LAN address and DHCP server                                             |
| `LANDevice/i1/WLANConfiguration`                | Wi-Fi networks                                                          |
| `X_5067F0_NATExt`                               | DMZ and ALGs (`SIPALGEnable` and others)                                |

With TR-069 enabled Airtel can change these settings again. The file has the passwords of the line: do not publish it.

The Web GUI is made of CGI programs in `/usr/shared/web/cgi-bin/`, served by `mini_httpd`. Among them are `remMagSSH.cgi` and `remMagTELNET.cgi` (remote access, with a lowercase `r`) and `tr69cfg.cgi` (TR-069). A page opened directly from its address answers `You must supply a local referer`[^webui-gist].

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
[^regen]: *Airtel AOT5221ZY (Zyxel PX5311-R0) Reverse Engineering & Unlock Toolkit*, REGEN-HALOGEN at bb88358 https://github.com/REGEN-HALOGEN/Airtel-Fiber-Zyxel-AOT5221ZY-router-Reverse-Engineering/tree/bb88358bb5416f6e1016239ec00fc802404b4d57
[^backup-gist]: *AOT-5221ZY Backup Analysis*, ankurpandeyvns, with the comments of ak4zh (`EnableCWMP`) and revs-engineer (second user) https://gist.github.com/ankurpandeyvns/4f8732c1c734dad238bf7f7b2c863f65
[^webui-gist]: *Zyxel AOT-5221ZY - Complete Web Interface Analysis*, ankurpandeyvns, with the comment of ak4zh https://gist.github.com/ankurpandeyvns/e4ac2e2b2bbe4a2a9ee40a5c6cfa0c33
