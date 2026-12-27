---
title: Xicom XPON Stick
has_children: false
parent: Xicom
alias: XC SFP-XPON-Stick
kernel: 3.16.0
---

# Hardware Specifications

|                |                                              |
| -------------- | -------------------------------------------- |
| Vendor/Brand   | Xicom                                        |
| Model          | XPON Stick ONU, `SFP-XPON-Stick` in the EEPROM |
| Chipset        | [Faraday/GalaChip GC1601](/chipset-galachip) |
| Flash          | 8 MB                                         |
| RAM            |                                              |
| System         | Linux (Kernel 3.16.0)                        |
| SFP interfaces |                                              |
| Optics         | SC, laser driver UX3320                      |
| IP address     | 192.168.1.1                                  |
| Web Gui        | ✅                                           |
| SSH            | ✅                                           |
| Telnet         |                                              |
| Serial         | No pads found on the board                   |
| Form Factor    | miniONT SFP                                  |

<SfpDrawing name="xicom-xpon-stick" />

The information on this page comes from the reports of the users in the issue about the GalaChip chipsets[^issue]. The stick calls itself `XC SFP-XPON-Stick`, revision `A-01`. It is not a C-Data device, even if it has the same chipset.

## List of software versions

- V1.2.4 (boot loader V1.2.2)

## List of partitions

| name          | size     | Notes            |
| ------------- | -------- | ---------------- |
| `uboot`       | 256 KiB  | Boot loader      |
| `hwconfig`    | 64 KiB   |                  |
| `rootfs-1`    | 3776 KiB | First image      |
| `rootfs-2`    | 3776 KiB | Second image     |
| `userconfig`  | 320 KiB  | Settings (jffs2) |

::: warning Warning
To make a backup of the image that is not in use read `/dev/mtd3ro`: on one stick reading `/dev/mtd3` restarted the device.
:::

# GPON ONU status

## Getting the operational status of the ONU
```sh
gccli gpon status
```

The log of the kernel, since the start, is in `/dev/kmsg`.

# Known Bugs

## The laser stays off

After some hours or days the stick can go from `O5` to an endless loop between `O2` and `O3`. The received power is normal, but the EEPROM shows a laser current of 0 mA and a transmitted power of -40 dBm. A restart from the web page or from SSH does not help, only removing the stick from the cage does.

The laser driver is on the same I²C bus that the router uses to read the EEPROM. Sometimes the two collide, and the bit that turns off the laser (byte 110 of A2h) stays on. To check it:

```sh
gccli bob get 0 0x51 0 0x6e 1
```

`00` is normal, `40` means that the laser is off. To turn it on again without removing the stick:

```sh
gccli bob set 0 0x51 0 0x6e 1 0x00
```

One user reports that the stick is back in `O5` in less than a minute. The command does not prevent the problem: it helps to read the EEPROM from the router as little as possible. In a test on a MikroTik hEX S there were almost no collisions with the window of the SFP interface closed.

## Changing the image

::: danger Warning
Do not use `gccli image switch`: after it a stick answered only to a few pings and did not start any more, and no way to recover it is known.
:::

# Miscellaneous Links

- [GalaChip chipsets](/chipset-galachip)

[^issue]: *Faraday / Galachip chipsets*, issue 424 https://github.com/hack-gpon/hack-gpon.github.io/issues/424
