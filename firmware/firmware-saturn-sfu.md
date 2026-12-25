---
title: saturn-sfu
has_children: false
badge: foss
platform: Cortina CA8271A (OpenWrt, mainline Linux)
source: https://github.com/abeljouve/saturn-sfu
devices: epon/free_iliad_F-MDCONU5A:works
---

[saturn-sfu](https://github.com/abeljouve/saturn-sfu), by [@abeljouve](https://github.com/abeljouve), is an open replacement for the stock firmware of the Free F-MDCONU5A, built from source: BL2, U-Boot, a mainline Linux 7.4 kernel with its own drivers for the network engine and the 10G-EPON MAC, its own OAM daemon, and OpenWrt. It contains no vendor binary.

With OpenWrt the unit is an ONU and a router in one box: registration on the line, DHCPv6, IPv4 tunnel, NAT and hardware offload.

# What changes from the original firmware

| | Original firmware (factory image) | saturn-sfu with OpenWrt |
| --- | --- | --- |
| Kernel | Linux 4.4.198 | Linux 7.4 |
| Boot loader | BL2 (Trusted Firmware-A), U-Boot 2015.04 | BL2 in Rust, upstream U-Boot |
| Root filesystem | initramfs, nothing kept | SquashFS and a UBIFS overlay |
| PON software | `ca-app`, closed source | OAM daemon and MAC driver, open source |
| Role | ONU, no routing | ONU and router |
| Web interface | none | LuCI, with the pages of the PON line |
| SSH | public keys only, no known key | root, password or key |
| PON registration | by itself at every boot | once the MAC address of the line is entered |
| Laser stuck on | no watch started | the driver cuts the supply of the module after 3 s |
| System that crashes at boot | started again at every boot | recovery system after three starts |

# Compatibility

<FirmwareCompatibility />

Tested on a live 10G-EPON line of Free over several days. Only 10G/1G-EPON is supported.

# Flash layout

The two image partitions of the original firmware become `ubi`, `kernel` and `recovery`. The content of every partition is replaced.

<svg viewBox="0 0 740 206" width="100%" role="img" aria-label="Flash layout before and after. Original firmware: ssb 4 MiB, uboot-env 1 MiB, image0 47 MiB, image1 47 MiB, userdata 20 MiB, fbxserial 1 MiB. saturn-sfu: ssb 4 MiB, u-boot-env 1 MiB, ubi 47 MiB, kernel 24 MiB, recovery 23 MiB, userdata 28.5 MiB" style="font-family:var(--vp-font-family-mono);font-size:13px">
  <text x="10" y="16" style="fill:var(--vp-c-text-1);font-weight:600">Original firmware</text>
  <rect x="10.00" y="28" width="22.50" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <rect x="32.50" y="28" width="5.62" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="38.12" y="28" width="264.38" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <text x="170.3" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">image0</text>
  <text x="170.3" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">47 MiB</text>
  <rect x="302.50" y="28" width="264.38" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <text x="434.7" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">image1</text>
  <text x="434.7" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">47 MiB</text>
  <rect x="566.88" y="28" width="112.50" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <text x="623.1" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">userdata</text>
  <text x="623.1" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">20 MiB</text>
  <rect x="679.38" y="28" width="5.62" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <rect x="685.00" y="28" width="45.00" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <text x="10.0" y="94" style="fill:var(--vp-c-text-2)">ssb, uboot-env</text>
  <text x="730.0" y="94" text-anchor="end" style="fill:var(--vp-c-text-2)">fbxserial, spare</text>
  <text x="10" y="122" style="fill:var(--vp-c-text-1);font-weight:600">saturn-sfu with OpenWrt</text>
  <rect x="10.00" y="134" width="22.50" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <rect x="32.50" y="134" width="5.62" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="38.12" y="134" width="264.38" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <text x="170.3" y="156" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">ubi</text>
  <text x="170.3" y="173" text-anchor="middle" style="fill:var(--vp-c-text-2)">47 MiB</text>
  <rect x="302.50" y="134" width="135.00" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <text x="370.0" y="156" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">kernel</text>
  <text x="370.0" y="173" text-anchor="middle" style="fill:var(--vp-c-text-2)">24 MiB</text>
  <rect x="437.50" y="134" width="129.38" height="50" style="fill:var(--vp-c-success-soft);stroke:var(--vp-c-success-1)" />
  <text x="502.2" y="156" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">recovery</text>
  <text x="502.2" y="173" text-anchor="middle" style="fill:var(--vp-c-text-2)">23 MiB</text>
  <rect x="566.88" y="134" width="160.31" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <text x="647.0" y="156" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">userdata</text>
  <text x="647.0" y="173" text-anchor="middle" style="fill:var(--vp-c-text-2)">28.5 MiB</text>
  <rect x="727.19" y="134" width="2.81" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <text x="10.0" y="200" style="fill:var(--vp-c-text-2)">ssb, u-boot-env</text>
</svg>

| Start address | Original firmware | saturn-sfu with OpenWrt |
| --- | --- | --- |
| 0x0000000 | `ssb`: signed BL2 and U-Boot, two copies | `ssb`: BL2 and U-Boot of saturn-sfu |
| 0x0400000 | `uboot-env`: empty, never read | `u-boot-env`: empty |
| 0x0500000 | `image0`: signed factory image | `ubi`: `rootfs` (SquashFS) and `rootfs_data` (settings) |
| 0x3400000 | `image1`: empty on a new unit | `kernel`: FIT image, written by `sysupgrade` |
| 0x4C00000 | (inside `image1`) | `recovery`: OpenWrt running from RAM |
| 0x6300000 | `userdata`: empty | `userdata`: free |
| 0x7700000 | `fbxserial`: serial number and MAC addresses, signed | (inside `userdata`) |

The flash images do not hold the `fbxserial` data: the dump of the original flash is its only copy.

# Releases

Every [release](https://github.com/abeljouve/saturn-sfu/releases) comes with a `SHA256SUMS` file. The `flash-*.bin.gz` images hold the whole flash:

| Image | Content |
| ----- | ------- |
| `flash-bl2.bin.gz` | BL2 |
| `flash-bl2-uboot.bin.gz` | BL2 and U-Boot |
| `flash-bl2-uboot-linux.bin.gz` | BL2, U-Boot and a bare Linux with the OAM daemon |
| `flash-bl2-uboot-openwrt.bin.gz` | BL2, U-Boot and OpenWrt |

The same images are built from the sources with one command, `./build-all.sh out`.

# Installing

The first installation needs an external programmer: the flash cannot be written from the console of the stock firmware.

The images start through the [partition table parser](/epon/free_iliad_F-MDCONU5A#partition-table-parser) of the boot ROM. The steps are in the [build and install guide](https://github.com/abeljouve/saturn-sfu/blob/main/docs/building.md).

::: danger
Keep a dump of the flash before overwriting it.
:::

OpenWrt is then updated with `sysupgrade`. After three starts without a confirmation, or with the button held at power-on, U-Boot starts a recovery system.

# Going back to the original firmware

Write the dump of the original flash back with the external programmer.

# Usage

The web interface is on `http://192.168.1.1`, on the user port. The settings of the line are in *Network → PON line → Settings*. Nothing is transmitted before the MAC address is entered.

For a Free line, [this guide](https://github.com/abeljouve/saturn-sfu/blob/main/docs/free-line.md) gives the values and where to find them. The IPv4 tunnel is described on the [router page](/router/free_iliad).

<ImageFigure file="saturn-sfu/luci-pon-status.png" alt="Status page of the PON line in LuCI" caption="Status page of the PON line" />

The same from a shell, over SSH:

```sh
# set the address, then start the service again
uci set pon.identity.mac='<MAC address of the line>'
uci commit pon
/etc/init.d/pon restart

pon-line status        # service, registration, laser watch
pon-line json          # the same with the optical levels and the counters
logread -e pon-line    # log of the line
sysupgrade -v /tmp/openwrt-*-sysupgrade.bin
```
