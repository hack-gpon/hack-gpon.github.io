---
title: Statistics
has_children: false
nav_order: 6
description: Linux kernels, SDKs and chipsets of the devices documented on Hack GPON
---

# Statistics

Which Linux kernel, SDK and chipset the documented devices run, built from the `kernel`, `sdk` and `os` keys of
the device pages and from the `Chipset` row of their specifications. The kernel versions are the ones found in the
firmware images or in the boot logs, not the ones of the data sheets.

When a page does not document its kernel but names an SDK whose devices all run the same kernel branch, the
statistics use that branch and mark it as inferred. Upstream support dates are the release dates of the first and
of the last version of each branch on [kernel.org](https://www.kernel.org/category/releases.html).

To add a device, see [how to document the system of a device](https://github.com/hack-gpon/hack-gpon.github.io/blob/main/README.md#system-of-the-devices).

<SystemStats />

## SFP modules

The documented SFP and SFP+ ONTs, built from the "Hardware Specifications" table of the device pages. An empty
cell means that the page does not document the value.

<ModuleList kind="sfp" />

## ONT modules

The other documented ONTs, without Wi-Fi, built from the same table. `Ethernet` is the speed of the fastest port.

<ModuleList kind="ont" />

## Router & HGU

The devices with Wi-Fi: ONTs with an integrated router (HGU) and routers with a PON or SFP port.

<ModuleList kind="hgu" />

## Wi-Fi

The radios of the routers, HGUs and SFP cages with Wi-Fi, one row for each band. The PHY rate is the highest one of
the radio with the MIMO streams and the channel width it supports: the real throughput is lower. Click on it to see [where it comes from](/wifi-speed).

<WifiList />
