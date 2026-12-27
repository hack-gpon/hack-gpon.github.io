---
title: Zyxel
has_children: false
alias: EX5601-T0
---

# Hardware Specifications

|          | EX5601-T0                                |
| -------- | ---------------------------------------- |
| Vendor   | Zyxel                                    |
| Model    | EX5601-T0                                |
| SoC      | MT7986a (filogic 830)                    |
| CPU      | 4x Cortex-A53 @ 2 GHz                    |
| Ram      | 1G DDR4                                  |
| Flash    | 512 MB SPI-NAND                          |
| Switch   | MediaTek MT7531AE                        |
| 2.5G PHY | 2x MaxLinear GPY211B (LAN, WAN)          |
| SFP      | 1 2.5 GbE [^xor]                         |
| Ethernet | 3 1GbE, 1 2.5GbE LAN, 1 2.5GbE WAN[^xor] |
| XGMII    | No                                       |
| HSGMII   | ✅                                        |
| SGMII    | ✅                                        |
| USB      | 1 USB 3.0                                |
| FXS      | 2                                        |
| Power    | 12 V, 3 A                                |
| Type     | Router                                   |

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset                     |
| ------- | ------------------ | ---- | ------------ | --------------------------- |
| 2.4 GHz | Wi-Fi 6 (802.11ax) | 4x4  | 1148 Mbps    | MediaTek MT7986a + MT7976GN |
| 5 GHz   | Wi-Fi 6 (802.11ax) | 4x4  | 4804 Mbps    | MediaTek MT7986a + MT7976AN |

Sources: [TechInfoDepot](https://techinfodepot.shoutwiki.com/wiki/ZyXEL_EX5601-T0), [OpenWrt commit](https://github.com/openwrt/openwrt/commit/1c05388ab04c934ec240e8362321908f91381a90).

# Zyxel EX5601-T0
## List of partitions

| dev  | size     | erasesize | name         |
| ---- | -------- | --------- | ------------ |
| mtd0 | 20000000 | 00040000  | "spi0.1"     |
| mtd1 | 00100000 | 00040000  | "BL2"        |
| mtd2 | 00080000 | 00040000  | "u-boot-env" |
| mtd3 | 00200000 | 00040000  | "Factory"    |
| mtd4 | 001c0000 | 00040000  | "FIP"        |
| mtd5 | 00040000 | 00040000  | "zloader"    |
| mtd6 | 04000000 | 00040000  | "ubi"        |
| mtd7 | 04000000 | 00040000  | "ubi2"       |
| mtd8 | 15a80000 | 00040000  | "zyubi"      |

This router supports dual boot, and has two partitions for the firmware, `ubi` and `ubi2`.

To check the current active partition you can use the following command:
```sh
cat /proc/cmdline
```
The result will be something like the following:
```
console=ttyS0,115200n1 loglevel=8 earlycon=uart8250,mmio32,0x11002000 rootubi=ubi
```
If `rootubi=ubi`, the active partition is `mtd6`.

If `rootubi=ubi2`, the active partition is `mtd7`.

::: info Info
When you flash a new firmware via the web interface the router will automatically write the new firmware in the inactive partition, hence if the firmware upgrade is successfull it will automatically swap the boot partition at next reboot. If everything is ok you don't have to manually swap partitions
:::

## Serial interface

This router has the serial interface pins directly accessible on the board:

<ImageFigure file="zyxel-ex5601t0/zyxel_ex5601t0_serial.jpg" alt="EX5601T0 Serial interface" caption="EX5601T0 Serial interface" />

The serial console speed is 115200 bauds.

## ZHAL (Zloader) access

The boot process of this router has multiple stages, long story short we have both u-boot and zloader (ZHAL).

When the router is powered-up u-boot is loaded and it will load zloader, the Zyxel proprietary boot manager.

Zloader allows to manually swap boot partitions (`ubi` and `ubi2`), recover the supervisor password and many additional useful (and dangerous) things.

By default zloader access is blocked.

### Unlocking zloader 

::: danger Warning
Starting from firmware version 34.0 (released 9th May 2025), Zyxel has patched the `EngDebugFlag` security flaw. The procedure below to unlock zloader via `fw_setenv EngDebugFlag 0x1` no longer works on firmware 34.0 and newer. If your device has been updated to this firmware, the root/zloader access methods described here are not available.
:::

::: danger Warning
The following procedure is provided as-is, if you damage the device this community is not responsibile for any damage in any way.
:::

1. Open the router case and connect your usb-ttl adapter to the router as show in the picture.
2. Open putty or any other serial capable software and configure it to use your COMX port with 115200 speed.
3. Power up the router.
4. While the router is booting at some point you will read the following: `Please press Enter to activate this console.`
5. As soon as you read that press enter, type root and than press enter again (just do it, don't care about the logs scrolling).
6. Most likely the router is still printing the boot log, leave it boot until it stops.
7. If everything went ok you should have full root access: 
```
root@EX5601-T0:/#
```
8. type the following command and press enter:
```
fw_setenv EngDebugFlag 0x1
```
9. Reboot the router.
10. As soon as you read `Hit any key to stop autoboot:` press Enter.
11. If everything went ok you should have the following prompt:
```
ZHAL>
```
You have successfully unlocked zloader access, this procedure must be done only once.

::: info Info
There is an alternative procedure to achieve the same end result. Flashing the firmware which gives you root access via ssh and you give the same fw_setenv command from point 8. The USB to serial adapter is still needed to access ZHAL
:::


### Dumping supervisor password
::: danger Warning
The following procedure is provided as-is, if you damage the device this community is not responsibile for any damage in any way.
:::

::: info Info
The supervisor user is the most powerful user that can be used from the web interface. The supervisor password is written in the nand and it's encrypted. To dump the password you must first complete the **Unlocking zloader** procedure
:::

1. Open the router case and connect your usb to serial adapter.
2. Open putty or any other serial capable software and configure it to use your COMX port with 115200 speed.
3. Power up the router.
4. As soon as you read `Hit any key to stop autoboot:` press Enter.
5. Type the following command and press enter to read the supervisor password:
```
atck
```
6. The supervisor password will be printed in clear text and can be used on the zyxel webgui.
7. You can reboot the router by typing the following command and press Enter:
```
atsr
```

### Manually swapping the boot partition

::: danger Warning
The following procedure is provided as-is, if you damage the device this community is not responsibile for any damage in any way.
:::

::: info Info
To swap the boot partition you first have to complete the **Unlocking zloader** procedure
:::

1. Open the router case and connect your usb to serial adapter.
2. Open putty or any other serial capable software and configure it to use your COMX port with 115200 speed.
3. Power up the router.
4. As soon as you read `Hit any key to stop autoboot:` press Enter.
5. Type the following command sequence to swap the boot partition.
```sh
atbt 1  # unlock zhal write 
atsw    # swap boot partition
atsr    # reboot the router
```
6. The router will boot from the new active partition (ubi or ubi2 depending on the previous active partition).
7. Check if the active partition has changed with the following command:
```sh
cat /proc/cmdline
```

## Unlocking u-boot access
::: danger Warning
The following procedure is provided as-is, if you damage the device this community is not responsibile for any damage in any way.
:::

::: info Info
To unlock u-boot access you first have to complete the **Unlocking zloader** procedure
:::

::: danger Warning
Having full u-boot access can be very dangerous, with great power comes great responsibility.
:::

Up to today a strange combination of actions must be completed in a special sequence to access the u-boot CLI:

1. Open the router case and connect your usb to serial adapter.
2. Open putty or any other serial capable software and configure it to use your COMX port with 115200 speed.
3. Power up the router.
4. As soon as you read `Hit any key to stop autoboot:` press Enter to access the ZHAL command line.
5. Type the following command and press enter:
```
atgu
```
6. Apparently that command doesn't do anything and the router will reboot itself.
7. Again for the second time you will read `Hit any key to stop autoboot:`, press Enter again to access ZHAL again.
8. Type the following command again and press enter:
```
atgu
```
9. You should now have entered the u-boot command line interface:
```
MT7986>
```

## Flashing a firmware or downgrading firmware

::: danger Warning
The following procedure is provided as-is and if anything goes wrong you will likely need to open the router case and attach a USB serial adapter to the router to recover it.
This community is not responsible of any damage you cause by following these procedures.
:::

1. Access the router via ssh or telnet with admin user (admin password is printed on the back of the router).
2. Disable firmware version check and model check by running the following commands.
```
zycli fwidcheck off
zycli modelcheck off
```
3. You can close the ssh console, do not reboot the router.
4. Open the router web interface and in the maintenance/firmware upgrade section select the "Restore Default Settings After Firmware Upgrade" option.
5. Select "Choose file" to select the firmware file you want to upload and click Upload.
6. The router will automatically reboot and should get back up on 192.168.1.1

## Firmware Version V5.70(ACDZ.0)C0 no-brand

Here is a no-brand firmware compiled starting from Zyxel provided OpenSource package under GPL license (link at the bottom of this page) plus the following modifications that you can track on the following repo:
https://github.com/pameruoso/zyxel-ex5601t0

1. Added start-up script to reset and enable root access via ssh.
The script reads the device serial number and resets the root password with that. Do not try to reset the root password because that will last until next reboot.
2. the `/bin` path contains `sfp_wan.sh_wind` and `check_sfp_link.sh_wind` scripts which are very similar to the standard `sfp_wan.sh` and `check_sfp_link.sh` scripts. If everything works with the original ones do not swap them. If you want to allow 2.5gbit HSGMII with the Technicolor AFM0003 SFP stick you need to swap and enable the `_wind` scripts.
3. Additional packages installed: `mtr`, `htop`, `openvpn`, `wireguard`.

::: info Info
The OpenVPN and Wireguard functionalities will not be directly usable in the Zyxel web interface, they are not supported. If you want to setup a VPN with either protocol you must know how to use the command-line and do your own setup
:::

::: danger Warning
Do not try to install packages directly from the internet with opkg update/install, the default repositories are not working and, if you edit them, you'll most likely end up breaking the partition overlay
:::

- [Firmware Version V5.70(ACDZ.0)C0_no-brand_pa_0.1](https://mega.nz/file/OJxBCKqR#z31OiJwY6_iaDtj_yrOTrx1oKnFEdnm4Rh0pi3wRtoE)

## OpenWrt firmware

The router has been supported by upstream OpenWrt since [this commit](https://github.com/openwrt/openwrt/commit/1c05388ab04c934ec240e8362321908f91381a90) ([pull request #12580](https://github.com/openwrt/openwrt/pull/12580/commits/1c05388ab04c934ec240e8362321908f91381a90)), which also contains the original installation instructions. The same images also work on the **EX5601-T1** and the **T-56**, which OpenWrt lists as alternative names of the EX5601-T0.

Official images, from the OpenWrt firmware selector:
- [EX5601-T0 (stock layout)](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=mediatek%2Ffilogic&id=zyxel_ex5601-t0-stock)
- [EX5601-T0 (OpenWrt U-Boot layout)](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=mediatek%2Ffilogic&id=zyxel_ex5601-t0-ubootmod)

The links open the SNAPSHOT builds; choose a stable release in the selector if you prefer one. You can also build your own firmware from the OpenWrt sources.

### Stock layout and OpenWrt U-Boot layout (ubootmod)

OpenWrt builds two variants for this router. They use different partition layouts and are not interchangeable.

|                                   | Stock layout (`zyxel_ex5601-t0-stock`)                                      | OpenWrt U-Boot layout (`zyxel_ex5601-t0-ubootmod`)                    |
| --------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Bootloader                        | Zyxel BL2, U-Boot and zloader, untouched                                    | OpenWrt BL2 and U-Boot (the `bl2` and `fip` partitions are rewritten) |
| Flash for OpenWrt                 | `ubi` partition only: 64 MiB                                                 | about 474 MiB of UBI                                                  |
| Zyxel firmware                    | stays in `ubi2`, dual boot with zloader                                      | removed                                                               |
| Going back to the Zyxel firmware  | swap the boot partition from ZHAL, then flash Zyxel from its web interface  | needs the original bootloader and partitions back (backup or converter) |
| Recovery                          | Zyxel bootloader (serial, TFTP); the Zyxel firmware in `ubi2`               | OpenWrt recovery image in a UBI volume; U-Boot with TFTP and USB boot |
| Installation risk                 | no bootloader write                                                          | the bootloader is rewritten: an interrupted write needs external tools to recover |
| Firmware check by zloader         | yes: the image needs a valid `zyfwinfo` file                                | no                                                                    |

::: danger Warning
Always upgrade with an image of the **same layout** that is already installed. Flashing a stock-layout image on a ubootmod router, or the opposite, will most likely brick it and you will need the serial console to recover.
:::

### Image files

**Stock layout**

| File | Use |
| ---- | --- |
| `openwrt-mediatek-filogic-zyxel_ex5601-t0-stock-squashfs-sysupgrade.bin` | Upgrade from OpenWrt already on stock layout. Also the file for the Zyxel web interface, after adding `zyfwinfo` (see below). |
| `...-stock-squashfs-factory.bin` | Complete UBI image, for writing the `ubi` partition from the bootloader or from a RAM-booted OpenWrt. |
| `...-stock-initramfs-kernel.bin` | Boots in RAM (TFTP from the Zyxel U-Boot), for recovery or tests. |

**OpenWrt U-Boot layout**

| File | Use |
| ---- | --- |
| `...-ubootmod-squashfs-sysupgrade.itb` | Firmware: first installation and normal upgrades. |
| `...-ubootmod-initramfs-recovery.itb` | Recovery image: boots in RAM, and goes in the `recovery` UBI volume. |
| `...-ubootmod-preloader.bin` | BL2, written to the `bl2` partition. |
| `...-ubootmod-bl31-uboot.fip` | OpenWrt U-Boot, written to the `fip` partition. |
| `...-ubootmod-initramfs-factory.ubi` | UBI image with the recovery, an alternative for the installation (when present). |

### Installing the OpenWrt U-Boot layout (ubootmod)

The recommended way is [ex5601_openwrt_loader](https://github.com/majad00/ex5601_openwrt_loader) by majad00: it installs OpenWrt from a root ssh shell on the Zyxel firmware, without opening the case and without a serial adapter. It starts a temporary OpenWrt with a web page, from which you can back up the partitions and choose the layout to install (ubootmod or stock); it can also restore the Zyxel firmware. On the Zyxel firmwares that check RSA signatures, it patches zloader and FIP for the stock layout too. Follow the instructions in the repository, and see the [OpenWrt forum thread](https://forum.openwrt.org/t/zyxel-ex5601-t0-openwrt-uart-free-installer-layout-converter-and-oem-restore/250338) for the supported firmware versions and the reports of other users.

::: danger Warning
The ubootmod layout replaces the bootloader: an interrupted write can only be recovered with external tools. Back up all the partitions first, especially `Factory` (MAC addresses and Wi-Fi calibration, unique to each router), and do not repeat a failed conversion blindly.
:::

If you do not have a root shell on the Zyxel firmware (from firmware 34.0 the `EngDebugFlag` trick no longer works from the shell), [zyeng](https://github.com/bmork/zyxel-hacks) can unlock the bootloader over the network: the procedure is in [this guide](https://github.com/ndandanov/zyxel-ex5601-t0-openwrt/blob/main/guide/guide.md).

Other tools by the same author:

| Tool | What it does |
| ---- | ------------ |
| [openwrt-stock-layout-to-ubootmod-ex5601-t0](https://github.com/majad00/openwrt-stock-layout-to-ubootmod-ex5601-t0) | OpenWrt stock layout → ubootmod |
| [ex5601-openwrt-ubootmod-to-stock-layout](https://github.com/majad00/ex5601-openwrt-ubootmod-to-stock-layout) | OpenWrt ubootmod → stock layout or Zyxel firmware |
| [zyxel-ex5601-openwrt-to-OEM-converter](https://github.com/majad00/zyxel-ex5601-openwrt-to-OEM-converter) | OpenWrt ubootmod → Zyxel firmware |
| [EX5601-De-Bricker](https://github.com/majad00/EX5601-De-Bricker) | Recovery via serial (BootROM download mode) |

### Other installation methods

- **Serial console, ubootmod layout**: the manual procedure is in the [OpenWrt commit](https://github.com/openwrt/openwrt/commit/b5df398a36) that added the layout. The OpenWrt initramfs is started from the Zyxel U-Boot, as in [this guide](https://github.com/ndandanov/zyxel-ex5601-t0-openwrt/blob/main/guide/guide.md), or with [mtk_uartboot](https://github.com/981213/mtk_uartboot) if the BootROM is not locked (the boot log shows `BP: 2400 0041`; with `BP: 2400 0209` it is locked).
- **Zyxel web interface, stock layout**: the procedure is in the [original OpenWrt commit](https://github.com/openwrt/openwrt/commit/1c05388ab04c934ec240e8362321908f91381a90) and keeps the Zyxel firmware in `ubi2`. The router must be running from `ubi2` (see [Manually swapping the boot partition](#manually-swapping-the-boot-partition)), otherwise OpenWrt is written to the wrong partition and does not boot. The image must contain a valid `zyfwinfo` file, which the official one does not have: add it with [gen_zyfwinfo.sh](https://raw.githubusercontent.com/pameruoso/OpenWRT-Zyxel-EX5601-T0/main/gen_zyfwinfo.sh), or start from the [fixed-link image](#openwrt-23-05-fixed-link-image) below, which already contains it.

### What changed in recent OpenWrt releases

::: warning Warning
**The WAN interface was renamed from `eth1` to `wan`** in OpenWrt 25.12 ([commit](https://github.com/openwrt/openwrt/commit/f26260c7e751)). If you upgrade from 24.10 or older and keep the settings, the references to `eth1` in the network configuration (including VLANs such as `eth1.835`) must become `wan`, otherwise the WAN interface does not come up. A fresh configuration avoids the problem.
:::

- Upgrading in place on the stock layout no longer shows the red "image not compatible" warning ([commit](https://github.com/openwrt/openwrt/commit/74f0c95154)).
- The first builds (2023, before the stock/ubootmod split) used the board name `zyxel,ex5601-t0` and other port names. The partitions are those of the current stock layout, but the upgrade has to be forced and the settings discarded.

### Working features

- 3 Gbit LAN ports
- Wi-Fi AX6000: 5 GHz 4x4 ax + 2.4 GHz 4x4 ax
- Zyxel partitioning, for coexistence with zloader and dual boot (stock layout)
- LEDs, reset button, serial console, USB 3 port
- 2.5 Gbit LAN RJ45 port
- 2.5 Gbit WAN RJ45 port
- VoIP (FXS ports) does not work: there are no drivers.

### WAN SFP port

The RJ45 WAN port (phy6) and the SFP cage share the same SoC interface (`gmac1`), and GPIO 10 drives the mux that selects one or the other[^xor]. **Upstream OpenWrt has no driver for this mux**: on the official images the SFP only works after setting the GPIOs by hand (GPIO 57 reads 0 when a module is in the cage, GPIO 10 must then be set to 0), and nothing switches between SFP and RJ45 automatically. The two pins have to be exported first: on the first OpenWrt builds they belonged to `gpiobase411`.

On the first builds the SFP also needed a cable with an active link on the 2.5 Gbit WAN RJ45 port, because the phy-link code of the MediaTek Ethernet SoC did not support this setup. The alternatives are the [fixed-link image](#openwrt-23-05-fixed-link-image) below, or an official build with the SFP in a media converter connected to the 2.5 Gbit RJ45 port.

A generic *controlled MII mux* driver, which selects the SFP when a module is inserted and returns to RJ45 when it is removed, is in development by [hitech95](https://github.com/hitech95/openwrt/tree/tplink-vx830v-mii-mux) (written for the TP-Link VX830v). It is not upstream yet.

The SoC interface supports 2500base-X, but many GPON sticks advertise only 1 Gbit in their EEPROM, so Linux brings the link up at 1000base-X. Reaching 2.5 Gbit also depends on the stick:
- [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2): `LAN_SDS_MODE` set to 6. The [ZTE versions](/ont-odi-zte-dfp-34x-2c2) only support 1 Gbit and cannot be told apart from the EEPROM: on those, the link must be forced to 1 Gbit.
- [Huawei MA5671A](/ont-huawei-ma5671a) with peter-pon: "Link speed to the router" set to Automatic or 2.5.
- [Technicolor AFM0003](/ont-technicolor-afm0003): needs a modified firmware on the stick. [AFM0002](/ont-technicolor-afm0002) is not stable at 2.5 Gbit.

### OpenWrt 23.05 fixed-link image

Before the mux driver, the SFP was used by forcing `gmac1` to a 2500base-X fixed link, which allows hot-swapping SFP and RJ45: see the [EX5601-T0 fixed SFP link repo](https://github.com/pameruoso/openwrt-ex5601t0-porting/tree/ex5601-t0-fixedlink) and its [patch](https://github.com/openwrt/openwrt/compare/main...pameruoso:openwrt-ex5601t0-porting:ex5601-t0-fixedlink.patch). This fork is no longer updated: the official builds are recommended.

Here is a flashable stock-layout image based on OpenWrt v23.05.0 with that mod. This `sysupgrade.bin` already contains the `zyfwinfo` file, so it can also be used as the first step to install OpenWrt from the Zyxel web interface, followed by an upgrade from OpenWrt to a recent stock-layout image.

[EX5601-T0_Openwrt-v23.05.0-stable_fixedlink](https://mega.nz/file/acgy1I7b#oZ4twW1lN7ujGh0lp4bk68I8zczCscJq0vSSVcv5cXQ)

::: danger Warning
This image is stock layout: after it, use only stock-layout images (`zyxel_ex5601-t0-stock`), not the U-Boot layout ones.
:::

# Miscellaneous Links

- [Zyxel EX5601-T0 source GPL package V5.70(ACDZ.0)C0](https://github.com/ErnyTech/zyxel-ex5601t0)

- [OpenWrt forum: Adding OpenWrt support for Zyxel EX5601-T0](https://forum.openwrt.org/t/adding-openwrt-support-for-zyxel-ex5601-t0/155914)

- [Guide: ubootmod on an EX5601-T0 with locked U-Boot](https://github.com/ndandanov/zyxel-ex5601-t0-openwrt/blob/main/guide/guide.md)

- [Rollback SFP Zyxel con il W3 HUB per risolvere il problema dell'upload cappato](https://forum.fibra.click/d/36541-rollback-sfp-zyxel-con-il-w3-hub-per-risolvere-il-problema-dellupload-cappato)


<hr>

[^xor]: the Ethernet and SFP WAN ports are in XOR, i.e. either one or the other is usable, not both at the same time.
