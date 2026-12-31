---
title: OpenWrt-Ponstick
has_children: false
badge: foss
platform: MaxLinear PRX126, Cortina CA8271S / CA8271A (OpenWrt, Linux 6.18)
source: https://github.com/wackejohn/OpenWrt-Ponstick
devices: xgs/ont-bfw-solutions-was-110:untested, xgs/ont-potron-technology-x-onu-sfpp:untested, xgs/ont-wintop-optical-technology-wt-onu-stick:untested, xgs/ont-ECIN-EN-XGSFPP-OMAC-v2:untested, xgs/ont-nokia-xs-010s-q:reported, xgs/ont-nokia-xs-010x-q:untested
---

[OpenWrt-Ponstick](https://github.com/wackejohn/OpenWrt-Ponstick), by [@wackejohn](https://github.com/wackejohn), is a fork of [Peter-Pon](/firmware-peter-pon) that adds two 10G platforms: the XGS-PON / XG-PON SFP+ sticks built on the [MaxLinear PRX126](/chipset-maxlinear-prx) and the Nokia ONTs built on the [Cortina CA8271](/chipset-cortina-access) (Saturn). Like Peter-Pon, it replaces the vendor's old system with the current OpenWrt and Linux 6.18, with the `omci-utils-ng` OMCI engine, the LuCI pages and the `omng` tool of Peter-Pon. On both 10G platforms a mainline U-Boot 2026.10 with a recovery web page can be installed as well.

::: danger Unofficial port
OpenWrt-Ponstick is not part of Peter-Pon: the Peter-Pon project does not build, test or support it, and the 10G ports have no official Peter-Pon counterpart. Report its problems to [the fork's issues](https://github.com/wackejohn/OpenWrt-Ponstick/issues), not to Peter-Pon. The fork merges the Peter-Pon releases by hand (on 31 December 2026 the source of its three branches carried the label `dev r711`), so a fix of Peter-Pon may reach it later or not at all.

Hack GPON has not tested any of these builds. Have a full backup and a way to reach the U-Boot prompt before trying them.
:::

- [Source code on GitHub](https://github.com/wackejohn/OpenWrt-Ponstick)
- [Builds](https://github.com/wackejohn/OpenWrt-Ponstick/releases)
- [Wiki](https://github.com/wackejohn/OpenWrt-Ponstick/wiki) (in Chinese)

# Branches and builds

| Branch | SoC | PON | Devices | Rolling build |
| --- | --- | --- | --- | --- |
| `prx300` | MaxLinear PRX126 | XGS-PON, XG-PON | PRX126 SFP+ sticks | [`beta-prx300`](https://github.com/wackejohn/OpenWrt-Ponstick/releases/tag/beta-prx300) |
| `saturn` | Cortina CA8271S, CA8271A | XGS-PON, XG-PON, GPON, EPON, 10G-EPON | [Nokia XS-010S-Q](/xgs/ont-nokia-xs-010s-q), [Nokia XS-010X-Q](/xgs/ont-nokia-xs-010x-q) | [`beta-saturn`](https://github.com/wackejohn/OpenWrt-Ponstick/releases/tag/beta-saturn) |
| `lantiq` | Lantiq FALC ON | GPON | the sticks supported by Peter-Pon | [`beta-lantiq`](https://github.com/wackejohn/OpenWrt-Ponstick/releases/tag/beta-lantiq) |

The `beta-*` builds are replaced at every push to their branch and may contain untested changes. They take the place of the old `latest-prx300` and `latest-lantiq` builds. The build workflow also provides for stable releases, with a tag like `v2026.12.28-saturn`, but at the end of December 2026 the repository had no such tag. Every release has a `sha256sums` file: check the downloads with `sha256sum -c sha256sums`.

# Compatibility

<FirmwareCompatibility />

- **PRX126**: one image, `maxlinear_prx126-sfp-pon`, for the SFP+ sticks whose flash has the `system_sw` UBI partition of the MaxLinear SDK (the [BFW Solutions WAS-110](/xgs/ont-bfw-solutions-was-110) and its clones). It installs from the vendor firmwares based on the MaxLinear SDK and from the [8311 community firmware](/firmware-8311-community). The author checks the builds on a PRX126 stick without naming its model, so the single models stay untested here.
- **Nokia XS-010S-Q**: the author reports it on a Huawei XG-PON OLT, and a contributor on a symmetric 10G-EPON OLT (registration, PPPoE, IPTV). 1G-EPON and asymmetric 10G-EPON (10G/1G) were never tried on a real line.
- **Nokia XS-010X-Q**: added on 31 December 2026, with a driver for the Marvell 88X3310 of its 10G RJ45 port. No test on a real unit is documented, and the [mainline U-Boot](#mainline-u-boot-2026-10) is not available for it.
- **Lantiq FALC ON** (Huawei MA5671A, FS.com GPON-ONU-34-20BI, Nokia G-010S-P, Nokia G-010S-A, Zyxel PMG3000-D20B): on these sticks use [Peter-Pon](/firmware-peter-pon) itself, whose installers and converters are the documented ones.

# What changes from Peter-Pon

| | Peter-Pon | OpenWrt-Ponstick |
| --- | --- | --- |
| SoCs | Lantiq FALC ON | Lantiq FALC ON, MaxLinear PRX126, Cortina CA8271S and CA8271A |
| PON | GPON | GPON (FALC ON), XG-PON and XGS-PON (PRX126), XGS-PON, XG-PON, GPON, EPON and 10G-EPON (Cortina) |
| Root filesystem | EROFS (microLZMA) | EROFS (microLZMA on FALC ON, ZSTD on PRX126), also SquashFS on Cortina |
| Boot loader | The original one | The original one, or mainline U-Boot 2026.10 (PRX126 and Nokia XS-010S-Q) |
| Vendor binaries | Not shipped: taken from the stick's own firmware at install | Committed in the repository: the FALC ON packet engine firmware (`gpon-stack-firmware`), the PRX126 PON and I2C firmwares (`/lib/firmware/prx_*.bin`) and the firmware of the Marvell 88X3310 of the Nokia XS-010X-Q (`mvl_10gphy_fw.hdr`) |
| Additions | | TR-069 client (`tr069d`), VoIP (H.248 / SIP), IPTV multicast to HTTP relay (`msd_lite`), N:1 VLAN (`gpon.onu.nto1_vlan`), extended `mc_vlan` syntax, authentication with ME 332 (also in the Huawei variant), Simplified Chinese translation |
| Web UI | GPON pages of Peter-Pon | The same pages, partly reorganised (the ONT profile and MIB pages are tabs of *ONU Configuration*) |

On the PRX126 the fork also includes:

- a clean-room open-source `bootcore`, the program of the MIPS 4Kec core of the SoC that the vendor firmware ships as a binary, built from source and written with every upgrade;
- the MPE hardware offload (`kmod-prx300-mpe`), with the last CPU thread reserved to it;
- the two UBI banks of the MaxLinear SDK (`Bank A`, `Bank B`), each with kernel, `bootcore` and EROFS root filesystem, and the settings in the shared `rootfs_data` volume.

On the Cortina CA8271 it includes:

- PON, Ethernet and SFP drivers written for Linux 6.18, with hardware forwarding, instead of the vendor's `ca-app`;
- `oamd`, an EPON OAM daemon (CTC 3.0, with LOID) that takes the place of `omcid` in the EPON modes;
- the original flash layout, with two slots of 6 MiB of kernel and 40 MiB of root filesystem;
- on the XS-010S-Q, a compatibility mode for the network cards that refuse the original SFP EEPROM, see [Intel X710](#nokia-xs-010s-q-and-intel-x710).

# Installing

::: warning
The steps below are those of the fork's own instructions, not tested by Hack GPON. Make a backup of every MTD partition first, and keep a 3.3 V serial adapter at hand.
:::

Once OpenWrt-Ponstick runs, the next upgrades are made with `sysupgrade` or from LuCI with the `*-erofs-sysupgrade.bin` file: they write the other bank or slot and keep the settings.

## PRX126 sticks

The release contains:

| File | Use |
| --- | --- |
| `openwrt-lantiq-prx300-maxlinear_prx126-sfp-pon-erofs-sysupgrade.bin` | First install and upgrades |
| `openwrt-lantiq-prx300-maxlinear_prx126-sfp-pon-erofs-fullimage.img` | `run update_fullimage` from U-Boot |
| `prx126_upgrade.sh`, `prx126_upgrade.txt` | First install, with instructions also in English |
| `u-boot-prx300.uimg`, `install_uboot_prx126.sh`, `prx126_uboot_guide.txt` | [Mainline U-Boot](#mainline-u-boot-2026-10), optional |

The first install from the vendor or the 8311 firmware is made by `prx126_upgrade.sh`, not by the stock `sysupgrade`:

```sh
scp -O prx126_upgrade.sh root@<module>:/tmp/
scp -O openwrt-lantiq-prx300-maxlinear_prx126-sfp-pon-erofs-sysupgrade.bin root@<module>:/tmp/sysupgrade.bin
ssh root@<module> 'sh /tmp/prx126_upgrade.sh --dry-run /tmp/sysupgrade.bin'
ssh -t root@<module> 'sh /tmp/prx126_upgrade.sh /tmp/sysupgrade.bin'
ssh root@<module> reboot
```

`--dry-run` writes nothing and prints the running bank, the target bank and the free UBI space. The script writes only the inactive bank, enlarging its volumes if needed (at least 6 MiB of kernel and 10 MiB of root filesystem), reads it back, removes `ubi remove rootfs_data` from the `bootcmd` of the 8311 firmware, then arms the U-Boot A/B trial (`img_activate`): the bank is committed (`commit_bank`) only when the new system reaches user space, otherwise the next reset starts the old bank again. `--no-activate` writes the bank without switching to it.

If the script reports `Insufficient free UBI PEBs`, the `rootfs_data` volume in use takes all the free space: install the full image from the U-Boot prompt over TFTP instead. This rewrites **both banks**, so the original firmware is lost:

```sh
setenv serverip 192.168.11.20
setenv ipaddr 192.168.11.30
setenv fullimage openwrt-lantiq-prx300-maxlinear_prx126-sfp-pon-erofs-fullimage.img
run update_fullimage
reset
```

::: info The old installer
The source also has an earlier script, `target/linux/lantiq/prx300/prx126-upgrade.sh`, which is not in the releases. It is the one with `--validate` and with `--migrate-pon`, which copies the `8311_*` U-Boot variables (serial number, Vendor ID, Equipment ID, versions, LOID, LCT VLAN, MIB file) to `/etc/config/gpon`. With `prx126_upgrade.sh` the identity has to be set by hand after the install.
:::

## Nokia XS-010S-Q and XS-010X-Q

The release contains an `*-erofs-sysupgrade.bin` and a `*-squashfs-sysupgrade.bin` for each model (`nokia_xs-010s-q` and `nokia_xs-010x-q`): use the EROFS one, the SquashFS one is only for the early OpenWrt builds that could not read EROFS. With them come `saturn_upgrade.sh`, `nokia_saturn_passwd.py`, `FLASH_GUIDE.txt` (also in English) and the files of the [mainline U-Boot](#mainline-u-boot-2026-10).

1. Get the `ONTUSER` password from the GPON serial number, with `python3 nokia_saturn_passwd.py ALCLxxxxxxxx` on the PC or with the [password generator](/xgs/ont-nokia-xs-010x-q#login-and-enable), and open the root shell of the original firmware (`enable`, `login`, `ONTUSER`, then `system` and `shell`).
2. Copy `saturn_upgrade.sh` and the image of your model to `/tmp` (about 18 MiB free).
3. Check, then write the slot that is not running, with the checksum taken from `sha256sums`:

```sh
cd /tmp
IMG=openwrt-cortina-saturn-nokia_xs-010s-q-erofs-sysupgrade.bin
SUM=<SHA-256 of the image>
sh saturn_upgrade.sh --dry-run --sha256 "$SUM" "$IMG"
sh saturn_upgrade.sh --no-activate --sha256 "$SUM" "$IMG"
```

The script recognises the model, refuses the image of the other one, and never writes the boot loader (`mtd0`), the factory data (`mfginfo1`, `mfginfo2`) or `userdata`. On the XS-010X-Q, if it stops because the standby image is mounted on `/tmp/upg`, run `umount /tmp/upg` first.

With `--no-activate`, the default, the original firmware still starts by itself: the script prints the commands that start OpenWrt once from the U-Boot prompt. With `--activate` it changes `bootcmd`, so OpenWrt starts at every boot.

::: danger No automatic way back after `--activate`
With the original U-Boot, `--activate` has no rollback: if OpenWrt does not start, only the U-Boot prompt can restore the old `bootcmd`. On the XS-010X-Q the original U-Boot [cannot be interrupted](/xgs/ont-nokia-xs-010x-q#boot-loader), so there `--no-activate` leaves no way to start OpenWrt, and a failed start after `--activate` may leave the ONT unrecoverable without rewriting the flash chip.
:::

OpenWrt answers on `https://192.168.1.1`, with a self-signed certificate. After the first `sysupgrade`, `saturn-slot status` shows the slot of the next boot, and `saturn-slot A` or `saturn-slot B` selects the slot that is not running, only if it holds OpenWrt too: it cannot select the original firmware.

# Mainline U-Boot 2026.10

It is optional, and available for the PRX126 sticks and the Nokia XS-010S-Q. It adds:

- a recovery web page with its own DHCP server, which writes the firmware and U-Boot itself without a serial adapter;
- the return to the other bank or slot after three failed starts (`upgrade_available`, `bootcount`, `bootlimit`).

The recovery page answers on the `ipaddr` of the U-Boot environment (`192.168.1.1` if not set) and opens in one of these ways:

- from OpenWrt, with `prx-slot web && reboot` (PRX126) or `saturn-slot web && reboot` (Nokia);
- by opening `http://<ipaddr>/` within 3 seconds of the link coming up at power-on;
- by itself, when neither bank starts;
- from the serial console, with `prxboot web` (PRX126) or `httpd` (Nokia).

## PRX126

::: danger The first 62 KiB of `mtd0` belong to your stick
They hold the first boot stage (SPL) with the RAM calibration of that single stick. Never write the `mtd0` of another stick, and never write `u-boot-prx300.uimg` at offset 0: use only `install_uboot_prx126.sh` or the recovery page, which keep them.
:::

```sh
scp -O install_uboot_prx126.sh u-boot-prx300.uimg root@<module>:/tmp/
ssh -t root@<module> 'sh /tmp/install_uboot_prx126.sh /tmp/u-boot-prx300.uimg'
scp -O root@<module>:/tmp/prx126_mtd0_backup.bin root@<module>:/tmp/prx126_new_mtd0.bin .
```

On OpenWrt-Ponstick `mtd0` is read-only, so the script only saves the backup and prepares `prx126_new_mtd0.bin`. Keep both files on the PC, then write the second one from the original U-Boot prompt over TFTP. Go on with `nand erase` only if `tftpboot` succeeded:

```sh
tftpboot 0x82000000 prx126_new_mtd0.bin
nand erase 0 0x100000
nand write 0x82000000 0 ${filesize}
reset
```

Where `mtd0` is writable, the script can write it directly after a confirmation: copy the backup to the PC before answering. The next U-Boot updates are made from the recovery page. To go back to the original U-Boot, upload `prx126_mtd0_backup.bin` there, choosing *U-Boot (mtd0)*.

## Nokia XS-010S-Q

The original U-Boot is not replaced: it starts the new one, kept in two copies in a new partition, `mtd12` (`uboot2`). On the sticks with the original U-Boot of 1 February 2023 the fork asks to have the serial console working first, because its jump to the second U-Boot may differ.

`--enable` accepts only the `bootcmd` written by `sysupgrade`, not the original one nor the one of `saturn_upgrade.sh --activate`: after the first install make one `sysupgrade` before it, which also writes over the slot of the original firmware.

From OpenWrt, with `install_uboot2.sh` and `bl33.uimage` in `/tmp`:

```sh
# only if /proc/mtd has no mtd12 "uboot2"; after the reboot copy the files to /tmp again
sh /tmp/install_uboot2.sh --update-dtb && reboot

sh /tmp/install_uboot2.sh --sha256 <SHA-256 of bl33.uimage> /tmp/bl33.uimage --enable && reboot
```

`sh /tmp/install_uboot2.sh --disable` goes back to the original U-Boot alone.

# Nokia XS-010S-Q and Intel X710

The Intel X710 cards (`i40e` driver) refuse the original SFP EEPROM of the stick (`unsupported SFP module type`) and switch the port off. With the stick in another port or in a switch, open the *SFP EEPROM* page of LuCI and change the SFP+ compatibility mode to `10gbase_lr`, or to `intel_x710` if that is not enough, then plug the stick in again. `factory` restores the original content, saved before the first change.

# Going back to the original firmware

## PRX126

After an install with `prx126_upgrade.sh` the original firmware stays in the other bank until the next upgrade, but OpenWrt-Ponstick formats the shared `rootfs_data` volume as UBIFS version 5, which the Linux 4.9 kernel of the vendor and 8311 firmwares cannot mount. Switch bank, then clear the volume so the old firmware formats it again:

```sh
fw_setenv img_activate
fw_setenv commit_bank A   # the bank of the old firmware
fw_setenv active_bank A
reboot
```

If the old firmware stops in failsafe with a UBIFS format version error, run `ubiupdatevol -t /dev/ubi0_3` and `reboot -f` (or `run reset_sysconfig` from the U-Boot prompt): the settings of the old firmware are lost.

## Nokia XS-010S-Q

After `--no-activate` nothing has to be undone: the original firmware still starts by itself. After `--activate`, restore the original command from the U-Boot prompt:

```sh
setenv bootcmd 'run setparts process setbootargs setdtbargs b'
saveenv
reset
```

The original firmware stays in its slot until the first upgrade of OpenWrt, which writes over it: after that only the backup can bring it back.

# Peter-Pon and the third-party builds

A FALC ON stick that runs the `lantiq` build of OpenWrt-Ponstick can be moved to Peter-Pon with the `install.sh` of Peter-Pon: since `r703` it recognises a third-party build based on an older Peter-Pon and installs into the free slot instead of using that build's own upgrade.
