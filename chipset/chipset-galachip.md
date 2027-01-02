---
title: Faraday / GalaChip
has_children: false
---

The GPON and EPON SoCs of Faraday Technology (GalaChip): GC1601. The sticks are managed with the `gccli` commands.

::: danger Warning
Do not use `gccli image switch` or `gcImageSwitch`: on many devices the second image is only a small recovery system, and at least one stick did not start any more[^issue]. At the start the boot loader waits 3 seconds for a new firmware sent in multicast, but the tool to send it is made for the C-Data ONTs.
:::

# Devices

<ChipsetDevices />

# Firmware

<ChipsetFirmwares />

There are also two projects in development, both by [@AliLostInTheDark](https://github.com/AliLostInTheDark) and developed on the [TP-Link XZ000-G7](/ont-tplink-xz000-g7): [OpenWrt](https://github.com/AliLostInTheDark/openwrt-galachip) and [U-Boot](https://github.com/AliLostInTheDark/galachip-uboot). The sticks are not tested.

[^issue]: *Faraday / Galachip chipsets*, issue 424 https://github.com/hack-gpon/hack-gpon.github.io/issues/424
