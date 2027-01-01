---
title: Zyxel PM5100-T1 
has_children: false
parent: Zyxel
kernel: 4.4.115
---

# Hardware Specifications

|                 |                                                       |
| --------------- | ----------------------------------------------------- |
| Vendor/Brand    | Zyxel                                                 |
| Model           | PM5100-T1                                             |
| Chipset         | [MediaTek/EcoNet EN7523DT](/chipset-econet)     |
| Flash           | 128 MiB SPI NAND (Winbond W25N01G)                   |
| RAM             | 256 MiB DDR3-1866                                     |
| System          | EcoNet SDK (Buildroot 2015.08.1)                      |
| Bootloader      | U-Boot 2014.04-rc1 + Zyxel zloader v2.8.6            |
| Kernel          | Linux 4.4.115                                         |
| 2.5GBaseT       | Yes (Airoha EN8811H)                                  |
| Optics          | SC/APC                                                |
| PON PHY         | EN7571 GPON                                           |
| IP address      | 192.168.1.1 (`br0`, set at boot)                     |
| Web Gui         | ✅ (port 80/443)                                      |
| SSH             | ✅ (port 22)                                          |
| Telnet          | ✅ (port 23)                                          |
| FTP             | ✅ (port 21)                                          |
| Serial          | ✅ (ttyS0, 115200 8-N-1)                             |
| Form Factor     | ONT                                                   |

<ImageFigure file="zyxel-pmg5100t1/front.jpg" alt="PM5100-T1" caption="PM5100-T1" />
<ImageFigure file="zyxel-pmg5100t1/back.jpg" alt="PM5100-T1" caption="PM5100-T1" />
<ImageFigure file="zyxel-pmg5100t1/port.jpg" alt="PM5100-T1" caption="PM5100-T1" />
<ImageFigure file="zyxel-pmg5100t1/back-board.jpg" alt="PM5100-T1 Teardown" caption="PM5100-T1 Teardown" />
<ImageFigure file="zyxel-pmg5100t1/front-board.jpg" alt="PM5100-T1 Teardown" caption="PM5100-T1 Teardown" />

# Boot Log

::: details PM5100-T1 boot log (MAC address and password removed)
<<< ./serial_dump/pm5100-t1.txt
:::

The boot log shows the following hardware and software:

- **SoC**: EcoNet EN7523 (`Machine model: econet,en7523`, `GET_PACKAGE_ID=16`, `EN7523DT`)
- **DRAM**: 256 MiB DDR3-1866 (PCDDR3 AC Timing, 240 MiB usable by U-Boot)
- **Flash**: SPI NAND Winbond W25N01G 128 MiB (`mfr_id=0xef, dev_id=0xaa`), erase size 128 KiB, page size 2048, OOB 64
- **CPU**: Dual-core ARMv7 Cortex-A53 (`CPU: ARMv7 Processor [410fd034]`, SMP with 2 CPUs)
- **Bootloader**: U-Boot 2014.04-rc1 → Zyxel zloader v2.8.6
- **Kernel**: Linux 4.4.115, SMP, SquashFS root filesystem
- **FIT Image**: `ECONET Linux kernel` (LZMA compressed, SHA1 verified)
- **PON PHY**: EN7571 GPON PHY (`EN7571 found!`, `PON PHY driver version is 230602.118.17`)
- **PON Mode**: GPON (`working_mode: 1`)
- **2.5G LAN PHY**: Airoha EN8811H (driver v1.2.4), HSGMII mode; the port is `eth2`, bridged in `br0`
- **Internal switch**: `eth0.1`-`eth0.4`, created by the driver and then removed from the bridge: the ONT has only the 2.5G port
- **PCIe**: 2 ports (both link down in this log)
- **USB**: xHCI controller of the SoC, with no USB connector on the board
- **HW NAT**: Ralink HW NAT Module (512 SRAM FOE entries, 16384 DRAM FOE entries, 64B entry size)
- **Firmware**: Zyxel ZLD-2.8 based, BusyBox v1.20.1, ZCMD management framework
- **Management**: TR-069 (cwmp), OMCI, web GUI, LED control

## NAND Partition Layout

| Partition      | Offset              | Size    |
| -------------- | ------------------- | ------- |
| bootloader     | 0x000000000000      | 512 KiB |
| romfile        | 0x000000080000      | 256 KiB |
| tclinux        | 0x0000000c0000      | 32 MiB  |
| tclinux_slave  | 0x0000020c0000      | 32 MiB  |
| wwan           | 0x0000040c0000      | 1 MiB   |
| data           | 0x0000041c0000      | 8 MiB   |
| rom-d          | 0x0000049c0000      | 1 MiB   |
| misc           | 0x000004ac0000      | 35 MiB  |
| reservearea    | 0x000006dc0000      | 2.25 MiB |

The kernel exposes 13 MTD devices: the 9 logical partitions above plus four
read-only overlays that split the firmware images into their sub-components.
`kernel` and `rootfs` overlap `tclinux`, `kernel_slave` and `rootfs_slave`
overlap `tclinux_slave`:

- **`tclinux`** = tclinux header (`HDR2`, version `7.3.267.1`) + a U-Boot FIT
  image containing the kernel (LZMA, SHA1-verified), the FDT blob and a
  SquashFS (LZMA) root filesystem. `root=/dev/mtdblock3` points at the `rootfs`
  overlay.
- **`data`** (mtd9) and **`misc`** (mtd11) are JFFS2 volumes; `data` holds the
  running configuration (`zcfg_config.json`), `misc` is empty on a fresh unit.
- **`reservearea`** (mtd12) is raw data, not a filesystem: it stores the
  **EN7570/EN7571 GPON BoB (Bi-directional Optical module) calibration table**,
  read at boot with `mtd readflash /tmp/7570_bob.conf 160 198144 reservearea`
  (the calibration matrix starts at offset `0x140000`). This is what the boot
  log refers to with `Loading bob table`, `FLASH matrix got` and
  `Start GPON Tx Calibration`.

## Kernel Command Line

```
sdram_conf=0x00108893 ethaddr=xx:xx:xx:xx:xx:xx snmp_sysobjid=1.2.3.4.5
country_code=E1 onu_type=11 qdma_init=33 root=/dev/mtdblock3 ro
console=ttyS0,115200n8 earlycon bootflag=0 serdes_sel=4
board_args=ffffffff:0a000000 fw_port=2
```

## List of software versions

- V5.42(ACOB.0)b4 (Zyxel, build 2025/04/02)

The firmware is built on the EcoNet SDK (Buildroot 2015.08.1, gcc 4.9.3,
BusyBox 1.20.1) with the Zyxel ZCMD/ZCFG management framework. OMCI is handled
by `mosapp`. Note that at the OMCI level the device identifies itself as a
**PM5100-T0** (`EquipmentId`/`ModelName = PM5100-T0`, GPON vendor ID `ZYXE`,
OUI `BC7EC3`, OMCC version `A0`); the factory LOID/password defaults are
`mtk1111` / `1111`.

## Unlock bootloader and root shell

The T1 ships the same Zyxel zloader v2.8.6 as the [PM5100-T0](/ont-zyxel-pmg5100-t0),
with the same AT command set, so the unlock procedure is identical. A full
Linux shell (accounts `root`, `supervisor` and `admin`, each with a per-device
password burned into flash) can be reached once `EngDebugFlag` is enabled.

Default passwords can be obtained with the normal ATEN/ATSE unlock process:

```sh
# Generate unlock seed
ATSE PM5100-T0
# Generate ATEN key with https://github.com/cjdelisle/ATENv3
ATEN 1,RESULT
# Allow nvram write
ATBT 1
# Write EngDebugFlag to nvram
ATSB
# Dump passwords from nvram
ATCK
```

If network upgrade isn't disabled by ISP branding, the [zyeng](https://github.com/bmork/zyxel-hacks)
tool can write `EngDebugFlag` over the network instead. When both methods fail,
the only option is to desolder the SPI flash and read the passwords from the
U-Boot environment (partition `romfile`).

The zloader exposes (among others) these commands over serial:

| Command | Purpose |
| ------- | ------- |
| `ATSE x` | show the seed of the password generator |
| `ATEN x[,y]` | set the BootExtension Debug Flag (`y` = password) |
| `ATCK [x,y,z]` | show, write or reset the PSK, admin and supervisor keys |
| `ATSH` | dump manufacturer data in ROM (MAC, serial, GPON SN) |
| `ATGS x,y` | set GPON vendor ID and serial number in flash |
| `ATSN x` | set the serial number in flash |
| `ATSW` | swap the boot image to the other partition |
| `ATMB [x,y]` | upgrade the firmware image via multiboot |
| `ATGU` / `ATGO` | drop to the U-Boot prompt / boot the system |

## Useful commands

Once a shell is available, the same tools as on the T0 are present. `moscli`
exposes the OMCI/GPON state:

```sh
moscli mibdump <classId> <instanceId>   # dump an OMCI managed entity
moscli fakeok on|off                    # OMCI_FAKE_OK equivalent
moscli ploamtrace on|off                # enable/disable PLOAM trace
moscli show counter omci                # received / sent / error counters
moscli appconfigdump                    # GPON feature info
moscli iphostinfodump
moscli tr069infodump
```

The optical BoB calibration is managed with `prolinecmd`:

```sh
prolinecmd mt7570bob get      # read the BoB table from reservearea
prolinecmd mt7570bob display  # show the current BoB calibration
prolinecmd mt7570bob save     # write the BoB table back to flash
prolinecmd xponsn display     # show / set the xPON serial number
```

Changes made this way usually do not persist across a reboot.
