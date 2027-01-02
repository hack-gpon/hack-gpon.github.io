---
title: Alcatel-Lucent I-240G-D
has_children: false
parent: Nokia
pon: GPON
kernel: 2.6.34.8
---

# Hardware Specifications

|                |                                                            |
| -------------- | ---------------------------------------------------------- |
| Vendor/Brand   | Alcatel-Lucent                                             |
| Model          | I-240G-D                                                   |
| Part number    | 3FE54959ABBA                                               |
| Chipset        | BroadLight BL23570 (Lilac)                                 |
| CPU            | MIPS 74Kc V4.12                                            |
| Flash          | 128 MiB across the primary MTD partitions                  |
| RAM            | Unknown (Linux reports `MemTotal: 98260 kB`)                |
| Bootloader     | U-Boot (6 December 2016)                                   |
| System         | Linux 2.6.34.8-BCM2.1.11.0, BusyBox 1.15.3                 |
| Ethernet ports | 4 × 10/100/1000Base-T (RJ45)[^ports]                       |
| 2.5GBaseT      | No                                                         |
| POTS           | 2 × RJ11                                                   |
| Optics         | SC/APC                                                     |
| IP address     | 192.168.1.254                                              |
| Web Gui        | ✅ HTTP on port 80                                          |
| SSH            | Dropbear is present in the firmware. Access untested.       |
| Telnet         | ✅ BusyBox ash on port 23                                   |
| Serial         | Kernel console `ttyS0`, physical access untested             |
| Serial baud    | 115200                                                     |
| Power          | 12 V DC, 1.5 A                                             |
| Form Factor    | ONT                                                        |

<NokiaName name="I-240G-D" />

<OntDrawing name="alcatel-lucent-i-240g-d" />

The case is the same as the one of the [CIG G-97X2](/ont-cig-g-97x2), although the final `D` should mean that the ONT is made by Alcatel-Lucent: see [the names of the ONTs](/ont-nokia#naming).

[^ports]: Tables 33-3 and 33-9 of the [Alcatel-Lucent ONT Product Information Guide](https://fccid.io/m/11725786772840f047decafe1a7e7dab03cbffd072c9634550fa2c289be18a53.pdf#page=128) list Gigabit Ethernet. The text also mentions 10/100Base-T. The test adapter supported up to 100 Mb/s.

## List of software versions

- `3FE54869BFDB23` (tested in SFU mode)

## List of partitions

| Device | Name      |    Size |
| ------ | --------- | ------: |
| mtd0   | rootfs0   |  38 MiB |
| mtd1   | rootfs1   |  38 MiB |
| mtd2   | starter   |   1 MiB |
| mtd3   | cfg       |  12 MiB |
| mtd4   | uboot0    | 2.5 MiB |
| mtd5   | uboot1    | 2.5 MiB |
| mtd6   | linux0    |   4 MiB |
| mtd7   | linux1    |   4 MiB |
| mtd8   | logfs     |  26 MiB |

Check `/proc/cmdline` to identify the active root filesystem. On the tested unit, `ubi.mtd=1 root=/dev/ubiblock0_0` selected `rootfs1`. The root filesystem is a read-only, XZ-compressed SquashFS 4.0 image. The startup script `/etc/init.d/rcS` copies `/etc` into tmpfs. Persistent configuration resides on UBIFS at `/configs`.

# Management

Connect directly to an Ethernet port and assign the computer an address such as `192.168.1.10/24`. Both HTTP and Telnet required authentication on the tested unit. Local access worked without a PPPoE session.

## Optical diagnostics

After logging in to the web interface, open `/wan_status.cgi?gpon` for **Optics Module Status**. The SFU menu omitted this page even with the GPON link up.

The authenticated endpoint `/pon_status_app.cgi` returns optical measurements as JSON. The field names are case-sensitive.

| Field                     | Measurement             |
| ------------------------- | ----------------------- |
| `RXPower`, `TXPower`      | Receive and transmit power (dBm) |
| `TransceiverTemperature`  | Module temperature (°C) |
| `SupplyVottage`           | Supply voltage (V)      |
| `BiasCurrent`             | Laser bias current (µA) |

From the Telnet shell, run the following command and wait for the output, which can appear after the shell prompt.

```sh
omcli omciMgr showRSSI
```

The CLI reports bias current in amperes. For example, `biasCurrent=0.011992` corresponds to 11.992 mA.

## Performance counters

`omcli omciMgr pmHelp` lists `showFecPmInfo` and `showGemPmInfo`. On the tested unit, `omcli omciMgr showFecPmInfo` and `omcli omciMgr showGemPmInfo all` returned success without printing counters. The web page's `FECError`, `HECError` and packet counters stayed at zero during the test without PPPoE traffic. Whether these fields update under load is unknown.
