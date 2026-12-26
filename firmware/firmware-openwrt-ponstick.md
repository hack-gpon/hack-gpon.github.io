---
title: OpenWrt-Ponstick
has_children: false
badge: foss
platform: MaxLinear PRX126 (OpenWrt, Linux 6.18)
source: https://github.com/wackejohn/OpenWrt-Ponstick
devices: xgs/ont-bfw-solutions-was-110:untested, xgs/ont-potron-technology-x-onu-sfpp:untested, xgs/ont-wintop-optical-technology-wt-onu-stick:untested, xgs/ont-ECIN-EN-XGSFPP-OMAC-v2:untested
---

[OpenWrt-Ponstick](https://github.com/wackejohn/OpenWrt-Ponstick), by [@wackejohn](https://github.com/wackejohn), is a fork of [Peter-Pon](/firmware-peter-pon) that adds a port to the XGS-PON / XG-PON SFP+ sticks built on the [MaxLinear PRX126](/chipset-maxlinear-prx). Like Peter-Pon, it replaces the vendor's OpenWrt and Linux 4.9 with the current OpenWrt and Linux 6.18, with the `omci-utils-ng` OMCI engine, the LuCI pages and the `omng` tool of Peter-Pon.

::: danger Unofficial port
OpenWrt-Ponstick is not part of Peter-Pon: the Peter-Pon project does not build, test or support it, and the PRX126 port has no official Peter-Pon counterpart. Report its problems to [the fork's issues](https://github.com/wackejohn/OpenWrt-Ponstick/issues), not to Peter-Pon. The fork merges the Peter-Pon releases by hand (its current source carries the label `dev r704`), so a fix of Peter-Pon may reach it later or not at all.

No device is documented as working yet: the compatibility table below lists the PRX126 sticks the installer is meant for, with no confirmed report. Have a full backup and a way to reach the U-Boot prompt before trying it.
:::

- [Source code on GitHub](https://github.com/wackejohn/OpenWrt-Ponstick) (branch `prx300` for the PRX126, branch `lantiq` for the FALC ON sticks)
- [Builds](https://github.com/wackejohn/OpenWrt-Ponstick/releases) (rolling pre-releases `latest-prx300` and `latest-lantiq`)

# Compatibility

<FirmwareCompatibility />

The `prx300` branch builds one image, `maxlinear_prx126-sfp-pon`, for the PRX126 SFP+ sticks whose flash has the `system_sw` UBI partition of the MaxLinear SDK (the [BFW Solutions WAS-110](/xgs/ont-bfw-solutions-was-110) and its clones). The installer accepts the vendor firmwares based on the MaxLinear SDK (`0.0.7`, `0.0.9`, BFW) and the [8311 community firmware](/firmware-8311-community).

The `lantiq` branch builds an image for the [Lantiq FALC ON](/chipset-lantiq-falc-on) sticks supported by Peter-Pon (Huawei MA5671A, FS.com GPON-ONU-34-20BI, Nokia G-010S-P, Nokia G-010S-A, Zyxel PMG3000-D20B): on these sticks use [Peter-Pon](/firmware-peter-pon) itself, whose installers and converters are the documented ones.

# What changes from Peter-Pon

| | Peter-Pon | OpenWrt-Ponstick |
| --- | --- | --- |
| SoCs | Lantiq FALC ON | Lantiq FALC ON (`lantiq` branch), MaxLinear PRX126 (`prx300` branch) |
| PON | GPON | GPON (FALC ON), XG-PON and XGS-PON (PRX126) |
| Root filesystem | EROFS (microLZMA) | EROFS (microLZMA on FALC ON, ZSTD on PRX126) |
| Vendor binaries | Not shipped: taken from the stick's own firmware at install | Committed in the repository: the FALC ON packet engine firmware (`gpon-stack-firmware`) and the PRX126 PON and I2C firmwares (`/lib/firmware/prx_*.bin`) |
| Additions | | TR-069 client (`tr069d`), VoIP (H.248 / SIP), IPTV multicast to HTTP relay (`msd_lite`), N:1 VLAN (`gpon.onu.nto1_vlan`), extended `mc_vlan` syntax, Simplified Chinese translation |
| Web UI | GPON pages of Peter-Pon | The same pages, partly reorganised (the ONT profile and MIB pages are tabs of *ONU Configuration*) |

On the PRX126 the fork also includes:

- a clean-room open-source `bootcore`, the program of the MIPS 4Kec core of the SoC that the vendor firmware ships as a binary, built from source and written with every upgrade;
- the MPE hardware offload (`kmod-prx300-mpe`), with the last CPU thread reserved to it;
- the two UBI banks of the MaxLinear SDK (`Bank A`, `Bank B`), each with kernel, `bootcore` and EROFS root filesystem, and the settings in the shared `rootfs_data` volume.

# Installing on the PRX126

::: warning
The steps below are those of the fork's own instructions (`target/linux/lantiq/prx300/PRX126-UPGRADE.txt`, in Chinese), not tested by Hack GPON. Make a backup of every MTD partition first, and keep a 3.3 V serial adapter at hand.
:::

The release contains `openwrt-lantiq-prx300-maxlinear_prx126-sfp-pon-erofs-sysupgrade.bin` (for the installer and the upgrades), `openwrt-lantiq-prx300-maxlinear_prx126-sfp-pon-erofs-fullimage.img` (for `run update_fullimage` from U-Boot) and `sha256sums`. The first install from the vendor or the 8311 firmware is made by `prx126-upgrade.sh`, because the stock `sysupgrade` refuses the different board name (`intel,prx126-sfp-pon` instead of `maxlinear,prx126-sfp-pon`) and the stock volumes are too small:

```sh
scp -O prx126-upgrade.sh root@<module>:/tmp/
scp -O openwrt-lantiq-prx300-maxlinear_prx126-sfp-pon-erofs-sysupgrade.bin root@<module>:/tmp/sysupgrade.bin
ssh root@<module> 'sh /tmp/prx126-upgrade.sh --validate /tmp/sysupgrade.bin'
ssh root@<module> 'sh /tmp/prx126-upgrade.sh /tmp/sysupgrade.bin'
```

`--validate` writes nothing and prints the plan: running system and bank, target bank, volume sizes (at least 6 MiB of kernel and 10 MiB of root filesystem), the change of the 8311 `bootcmd` and the management address kept. The script writes only the inactive bank, reads it back, then starts it once with the U-Boot A/B trial (`img_activate`): the bank is committed (`commit_bank`) only when the new system reaches user space, otherwise the next reset starts the old bank again. On the 8311 firmware, `-y -r --migrate-pon` also copies the `8311_*` U-Boot variables (serial number, Vendor ID, Equipment ID, versions, LOID, LCT VLAN, MIB file) to `/etc/config/gpon`. The `/tmp` of the stick needs at least 32 MiB free.

The next upgrades are made with `sysupgrade` or from LuCI, which write the other bank and keep the settings.

# Going back to the original firmware

The original firmware stays in the other bank, but OpenWrt-Ponstick formats the shared `rootfs_data` volume as UBIFS version 5, which the Linux 4.9 kernel of the vendor and 8311 firmwares cannot mount. Switch bank, then clear the volume so the old firmware formats it again:

```sh
fw_setenv img_activate
fw_setenv commit_bank A   # the bank of the old firmware
fw_setenv active_bank A
reboot
```

If the old firmware stops in failsafe with a UBIFS format version error, run `ubiupdatevol -t /dev/ubi0_3` and `reboot -f` (or `run reset_sysconfig` from the U-Boot prompt): the settings of the old firmware are lost.

# Peter-Pon and the third-party builds

A FALC ON stick that runs the `lantiq` build of OpenWrt-Ponstick can be moved to Peter-Pon with the `install.sh` of Peter-Pon: since `r703` it recognises a third-party build based on an older Peter-Pon and installs into the free slot instead of using that build's own upgrade.
