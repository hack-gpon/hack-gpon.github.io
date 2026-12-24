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
| Ram      | 1G                                       |
| SFP      | 1 2.5 GbE [^xor]                         |
| Ethernet | 3 1GbE, 1 2.5GbE LAN, 1 2.5GbE WAN[^xor] |
| XGMII    | No                                       |
| HSGMII   | ✅                                       |
| SGMII    | ✅                                       |
| Type     | Router                                   |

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

The router has been supported by upstream OpenWrt since [this commit](https://github.com/openwrt/openwrt/commit/1c05388ab04c934ec240e8362321908f91381a90). The same images also work on the **EX5601-T1** and the **T-56**, which OpenWrt lists as alternative names of the EX5601-T0.

Official images, from the OpenWrt firmware selector:
- [EX5601-T0 (stock layout)](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=mediatek%2Ffilogic&id=zyxel_ex5601-t0-stock)
- [EX5601-T0 (OpenWrt U-Boot layout)](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=mediatek%2Ffilogic&id=zyxel_ex5601-t0-ubootmod)

The links open the SNAPSHOT builds; choose a stable release in the selector if you prefer one.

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

### Installation methods

What you can do depends mostly on the Zyxel firmware installed on the router:

| Situation | Possible methods |
| --------- | ---------------- |
| Root shell on the Zyxel firmware (old firmware where `EngDebugFlag` still works, or the [no-brand firmware](#firmware-version-v5-70-acdz-0-c0-no-brand) above) | [Zyxel web interface](#installing-from-the-zyxel-web-interface-stock-layout), [UART-free installer](#uart-free-installer-layout-converter-and-oem-restore), [serial console](#installing-via-serial-console-ubootmod) |
| Firmware 34.0 or newer, or no root shell | [Root with zyeng or ZySH](#getting-root-on-newer-firmware), then one of the methods above |
| Unlocked BootROM (the boot log shows `BP: 2400 0041`) | [mtk_uartboot via serial](#installing-via-serial-console-ubootmod), whatever the Zyxel firmware |
| Locked BootROM (the boot log shows `BP: 2400 0209`) | mtk_uartboot does not work: zyeng and the ZHAL/U-Boot route |

| Method | Pros | Cons |
| ------ | ---- | ---- |
| Zyxel web interface | No serial, no tools on the PC; the Zyxel firmware stays in `ubi2` | Stock layout only; needs root or admin access, `zyfwinfo` in the image and the router running from `ubi2` |
| UART-free installer | No serial; stock or ubootmod; it can also convert layouts and restore the Zyxel firmware | Needs root ssh; third-party scripts; some users needed several attempts or a serial recovery |
| Serial console | Works without root on the Zyxel firmware (with mtk_uartboot); full control and a way to recover | The case must be opened; needs a USB-TTL adapter and a TFTP server |

### Installing from the Zyxel web interface (stock layout)

This is the procedure from the original OpenWrt commit. It keeps the Zyxel firmware in `ubi2`.

::: danger Warning
Before flashing, make sure the router is **running from `ubi2`** (`cat /proc/cmdline` shows `rootubi=ubi2`). The Zyxel web interface writes the new firmware to the inactive partition, and OpenWrt must end up in `ubi`. If you flash while running from `ubi`, OpenWrt is written to `ubi2`, it will not boot, and you will need the serial console. Use [Manually swapping the boot partition](#manually-swapping-the-boot-partition) to move to `ubi2` first.
:::

1. Check that the router is running from `ubi2`, as above.
2. Log in via ssh or telnet with the admin user and disable the checks (do not reboot afterwards):
```sh
zycli fwidcheck off
zycli modelcheck off
```
3. Get a stock-layout sysupgrade image **that contains a `zyfwinfo` file**:
   - the official `zyxel_ex5601-t0-stock-squashfs-sysupgrade.bin` does **not** contain it. You have to add it to the sysupgrade tar yourself, for example with [gen_zyfwinfo.sh](https://raw.githubusercontent.com/pameruoso/OpenWRT-Zyxel-EX5601-T0/main/gen_zyfwinfo.sh) (zloader only checks the `EXYZ` magic and the CRC of the 256-byte file);
   - or flash the [EX5601-T0_Openwrt-v23.05.0-stable_fixedlink](#openwrt-23-05-fixed-link-image) image below, which already contains it, and then upgrade from OpenWrt to a recent stock-layout image.
4. In the web interface, go to the firmware upgrade page, select "Restore Default Settings After Firmware Upgrade", choose the file and upload it.
5. The router reboots into OpenWrt from `ubi`, at 192.168.1.1.

::: info Info
If the Zyxel web interface refuses the official OpenWrt image even after `zycli fwidcheck off` and `zycli modelcheck off`, the image is missing `zyfwinfo`. Use one of the two options in step 3.
:::

To go back to the Zyxel firmware, swap the boot partition to `ubi2` from ZHAL (`atbt 1`, `atsw`, `atsr`), then flash a Zyxel firmware from its web interface to overwrite OpenWrt in `ubi`.

### UART-free installer, layout converter and OEM restore

A set of scripts by majad00 (presented on the OpenWrt forum by krys1, see [this thread](https://forum.openwrt.org/t/zyxel-ex5601-t0-openwrt-uart-free-installer-layout-converter-and-oem-restore/250338)) installs OpenWrt from a root ssh shell on the Zyxel firmware, without a serial adapter:

| Tool | What it does |
| ---- | ------------ |
| [ex5601_openwrt_loader](https://github.com/majad00/ex5601_openwrt_loader) | Zyxel firmware → OpenWrt, stock or ubootmod layout. Also restores the Zyxel firmware (OEM bundle) |
| [openwrt-stock-layout-to-ubootmod-ex5601-t0](https://github.com/majad00/openwrt-stock-layout-to-ubootmod-ex5601-t0) | OpenWrt stock layout → ubootmod |
| [ex5601-openwrt-ubootmod-to-stock-layout](https://github.com/majad00/ex5601-openwrt-ubootmod-to-stock-layout) | OpenWrt ubootmod → stock layout or Zyxel firmware |
| [zyxel-ex5601-openwrt-to-OEM-converter](https://github.com/majad00/zyxel-ex5601-openwrt-to-OEM-converter) | OpenWrt ubootmod → Zyxel firmware |
| [EX5601-De-Bricker](https://github.com/majad00/EX5601-De-Bricker) | Recovery via serial (BootROM download mode) |

The author reports support for all the generic ACDZ firmware versions and most ISP firmwares (ACEA, ACQQ, ACEN, ACID). On the forum it was used, among others, on Elisa (ACDZ.2), Odido T-56 (ACEA) and WindTre (ACEN) units.

1. Get a root ssh shell on the Zyxel firmware (see [Getting root on newer firmware](#getting-root-on-newer-firmware)).
2. Copy `loader.sh` and `openwrt_chroot_rootfs.tar.gz` to `/tmp` (not to a USB stick) and run the loader:
```sh
scp -O openwrt_chroot_rootfs.tar.gz loader.sh root@192.168.1.1:/tmp/
ssh root@192.168.1.1
cd /tmp
chmod +x loader.sh
./loader.sh
```
3. A temporary OpenWrt (LuCI, user `root` without password) starts on port 8080: `http://192.168.1.1:8080/cgi-bin/luci/admin/system/matrix`. From there you can back up the partitions (System, Backup / Flash Firmware) and choose the layout to install.

How the two installations work, according to the author:
- **stock**: OpenWrt is written to the inactive Zyxel partition and the boot flag (`zyfwinfo`) is switched. On firmwares that check RSA signatures, zloader and FIP are patched.
- **ubootmod**: the dual bank is removed, the NAND is repartitioned and the bootloader (BL2 and FIP) is replaced. The script boots the recovery and completes the installation by itself; it takes more than a minute.

Notes from the forum thread:
- Logs are in `/tmp` on the Zyxel firmware: on failure, save them before rebooting.
- Before converting to ubootmod, the author suggests a reset to defaults; a failed conversion should not be repeated blindly.
- The author prefers converting from the Zyxel firmware rather than from OpenWrt stock layout, because the stock → ubootmod converter depends on the kernel modules of the installed OpenWrt.
- To restore partition backups: use `nandwrite` (not `mtd write`), never restore `mtd0` (`spi0.1`, the whole flash), restore `Factory` only from the same router, and work from a RAM-booted OpenWrt.
- On some units (for example a UK ACDZ.5.1) the de-bricker could not reach the BootROM download mode.

### Getting root on newer firmware

Starting from firmware 34.0 the `fw_setenv EngDebugFlag 0x1` trick no longer works, and the JavaScript tricks to get root from the web interface do not work on all versions.

**From ZySH (admin ssh)**: enable ssh in the web interface (Maintenance, Remote Management), log in with `admin` and the password on the label, then:
```
sys atsh              # note the "First MAC Address"
sys atwz <MAC> 0 1
sys atck              # prints the supervisor password, also valid for root over ssh
```
On some firmwares the commands need the `z` prefix (`z sys atsh`), and on an Elisa ACDZ.2 unit the working form was `z sys atwz <MAC> 10 1`.

**With zyeng**: [zyeng](https://github.com/bmork/zyxel-hacks) sets `EngDebugFlag` over the zloader *multiboot* protocol from a PC connected by Ethernet, without any password. The procedure is described in [this guide](https://github.com/ndandanov/zyxel-ex5601-t0-openwrt/blob/main/guide/guide.md):
```sh
gcc -Wall -o zyeng zyeng.c
sudo ip route add 225.0.0.0/32 dev lo
# power off the router, start zyeng on the interface connected to the router, then power the router on
sudo ./zyeng enp0s25
```
`Network is unreachable` messages can be ignored; run it again. Then use the ZySH commands above from the serial console.

### Installing via serial console (ubootmod)

With a USB-TTL adapter (3.3 V, 115200 baud) you can boot an OpenWrt initramfs in RAM and install the ubootmod layout. There are two ways to reach the initramfs:

- **mtk_uartboot**: if the BootROM is not locked (`BP: 2400 0041` in the boot log), [mtk_uartboot](https://github.com/981213/mtk_uartboot) loads BL2 and U-Boot through the serial port, whatever the Zyxel firmware. Then you boot the OpenWrt initramfs from RAM.
- **ZHAL / Zyxel U-Boot**: after unlocking zloader (`EngDebugFlag`, see above or zyeng), type `atgu` in ZHAL until you get the `MT7986>` prompt, then load the initramfs via TFTP:
```
setenv serverip 192.168.1.2
tftpboot openwrt-mediatek-filogic-zyxel_ex5601-t0-ubootmod-initramfs-recovery.itb
bootm 0x46000000
```

::: info Info
Use the `.itb` initramfs-recovery image, not the `-initramfs-kernel.bin`: with the `.bin`, writing the mtd partitions fails with "Could not open mtd device".
:::

From the running initramfs, **make a backup of all the mtd partitions first**, especially `Factory` (MAC addresses and Wi-Fi calibration), with LuCI (System, Backup / Flash Firmware, "Save mtdblock contents") or `nanddump`. The UBI cannot be reformatted while OpenWrt runs from it, which is why this is done from the RAM-booted image. Then install the OpenWrt U-Boot (from the [OpenWrt commit](https://github.com/openwrt/openwrt/commit/b5df398a36) that added the ubootmod layout):

```sh
insmod /lib/modules/$(uname -r)/mtd-rw.ko i_want_a_brick=1
ubidetach -p /dev/mtd5; ubiformat /dev/mtd5 -y; ubiattach -p /dev/mtd5
ubimkvol /dev/ubi0 -n 0 -N ubootenv -s 128KiB
ubimkvol /dev/ubi0 -n 1 -N ubootenv2 -s 128KiB
ubimkvol /dev/ubi0 -n 2 -N recovery -s 12MiB
ubiupdatevol /dev/ubi0_2 /tmp/openwrt-mediatek-filogic-zyxel_ex5601-t0-ubootmod-initramfs-recovery.itb
mtd write /tmp/openwrt-mediatek-filogic-zyxel_ex5601-t0-ubootmod-preloader.bin bl2
mtd write /tmp/openwrt-mediatek-filogic-zyxel_ex5601-t0-ubootmod-bl31-uboot.fip fip
sysupgrade -n /tmp/openwrt-mediatek-filogic-zyxel_ex5601-t0-ubootmod-squashfs-sysupgrade.itb
```

- The `recovery` volume must be larger than the recovery image. The original commit uses 10 MiB, but recent recovery images are close to that size: check the file size and make the volume bigger if needed (12 MiB above).
- The `mtd write` of `bl2` and `fip` is the critical step: if it is interrupted, the router can only be recovered with external tools.
- After this, always upgrade with **OpenWrt U-Boot layout** images (`zyxel_ex5601-t0-ubootmod-squashfs-sysupgrade.itb`).

### What changed in recent OpenWrt releases

::: warning Warning
**The WAN interface was renamed from `eth1` to `wan`** in OpenWrt 25.12 ([commit](https://github.com/openwrt/openwrt/commit/f26260c7e751)). OpenWrt 24.10 and older still use `eth1`. If you upgrade from 24.10 or older and keep the settings, check `/etc/config/network`: any reference to `eth1` (for example `option device 'eth1'` or a VLAN such as `eth1.835`) must become `wan` (`wan.835`). Otherwise the WAN interface does not come up. A fresh configuration (`firstboot`, or "keep settings" unchecked) avoids the problem.
:::

Other changes:
- The same images are now listed as **EX5601-T0, EX5601-T1 and T-56**.
- Upgrading in place on the stock layout no longer shows the red "image not compatible" warning ([commit](https://github.com/openwrt/openwrt/commit/74f0c95154)).
- The OpenWrt U-Boot of the ubootmod layout has a boot menu entry to boot from USB, and its SPI flash access was fixed to use quad mode.

#### Upgrading from the first OpenWrt snapshots (2023)

The first builds (2023, before the stock/ubootmod split) used the board name `zyxel,ex5601-t0`, and called the 2.5 Gbit LAN port `lan4` and the WAN `eth1`. Current stock-layout images use `zyxel,ex5601-t0-stock`, `lan1` and `wan`. The partitions are the same, so you can upgrade with:

```sh
sysupgrade -F -n /tmp/openwrt-mediatek-filogic-zyxel_ex5601-t0-stock-squashfs-sysupgrade.bin
```

- `-F` is needed because the board name changed.
- `-n` discards the old configuration. If you keep it, you have to fix the port names by hand (`eth1` → `wan`, `lan4` → `lan1`).

The following upgrades are normal sysupgrades, without `-F`.

### Working features

- 3 Gbit LAN ports
- Wi-Fi AX6000: 5 GHz 4x4 ax + 2.4 GHz 4x4 ax
- Zyxel partitioning, for coexistence with zloader and dual boot (stock layout)
- LEDs, reset button, serial console, USB 3 port
- 2.5 Gbit LAN RJ45 port
- 2.5 Gbit WAN RJ45 port
- VoIP (FXS ports) does not work: there are no drivers.

### WAN SFP port

The RJ45 WAN port (phy6) and the SFP cage share the same SoC interface (`gmac1`), and GPIO 10 drives the mux that selects one or the other[^xor]. **Upstream OpenWrt has no driver for this mux**: on the official images the SFP only works after setting the GPIOs by hand (GPIO 57 reads 0 when a module is in the cage, GPIO 10 must then be set to 0), and nothing switches between SFP and RJ45 automatically.

A generic *controlled MII mux* driver, which selects the SFP when a module is inserted and returns to RJ45 when it is removed, is in development by [hitech95](https://github.com/hitech95/openwrt/tree/tplink-vx830v-mii-mux) (written for the TP-Link VX830v). It is not upstream yet.

The SoC interface supports 2500base-X, but many GPON sticks advertise only 1 Gbit in their EEPROM, so Linux brings the link up at 1000base-X. Reaching 2.5 Gbit also depends on the stick:
- [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2): `LAN_SDS_MODE` set to 6. The [ZTE versions](/ont-odi-zte-dfp-34x-2c2) only support 1 Gbit and cannot be told apart from the EEPROM: on those, force 1 Gbit with `ethtool -s wan speed 1000 autoneg off` (`eth1` on 24.10 and older).
- [Huawei MA5671A](/ont-huawei-ma5671a) with peter-pon: "Link speed to the router" set to Automatic or 2.5.
- [Technicolor AFM0003](/ont-technicolor-afm0003): needs a modified firmware on the stick. [AFM0002](/ont-technicolor-afm0002) is not stable at 2.5 Gbit.

### OpenWrt 23.05 fixed-link image

Before the mux driver, the SFP was used by forcing `gmac1` to a 2500base-X fixed link, which allows hot-swapping SFP and RJ45: see the [EX5601-T0 fixed SFP link repo](https://github.com/pameruoso/openwrt-ex5601t0-porting/tree/ex5601-t0-fixedlink) and its [patch](https://github.com/openwrt/openwrt/compare/main...pameruoso:openwrt-ex5601t0-porting:ex5601-t0-fixedlink.patch). This fork is no longer updated.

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
