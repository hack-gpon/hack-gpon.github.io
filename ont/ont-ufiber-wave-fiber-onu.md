---
title: UFiber WaveFiber ONU
has_children: false
parent: UFiber
sdk: Realtek Luna SDK 3.3
kernel: 3.18.24
---

::: danger Warning
This device is built specifically for Ubiquiti Fiber OLTs. On the stock firmware, there is no known way to set a custom GPON Serial Number, PLOAM password, or third-party OLT parameters (not even from the U-Boot environment). Using this ONU with third-party OLTs requires custom firmware such as [ReefOS](/firmware-reefos).
:::

# Hardware Specifications

|              |                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------- |
| Vendor/Brand | UFiber                                                                                    |
| Model        | Wave Fiber ONU (`Wave-Fiber-ONU`, PCB `11-10382-03`, UBNT BOM `10382-4`)                  |
| Chipset      | [Realtek RTL9601D](/chipset-realtek-rtl960x) (`RTL9602C` / Lexra LX5281 @ 300/600 MHz)    |
| Flash        | 16 MB SPI NOR (`Macronix MX25L12833F`, JEDEC `C22018`, 4 KB erase sectors)                |
| RAM          | 64 MB DDR2 (embedded)                                                                     |
| System       | Linux 3.18.24 (Realtek Luna SDK V3.3.0, BusyBox v1.36.1), U-Boot `2011.12.NA` (`143-9bf`) |
| 2.5GBaseT    | Yes (`Realtek RTL8221B-VB-CG` PHY, MDIO addr `5`)                                         |
| Optics       | SC/APC (`Realtek RTL8290C` / Europa BOSA, I2C `0x50`/`0x51`)                              |
| IP address   | 192.168.1.1                                                                               |
| Web Gui      | ✅ user `ubnt`, password `ubnt`                                                           |
| SSH          | ✅ user `ubnt`, password `ubnt` (Dropbear)                                                |
| Telnet       | ✅ user `ubnt`, password `ubnt`                                                           |
| Serial       | ✅ 4-pin unpopulated header `J2` (3.3V TTL, `115200 8N1`, `ttyS0`)                        |
| Form Factor  | ONT                                                                                       |

<OntDrawing name="ufiber-wave" />

<ImageFigure file="ufiber-wave-fiber-onu/pcb-top.jpg" alt="Wave Fiber ONU PCB top view" caption="Wave Fiber ONU PCB top (LED) side showing Realtek RTL9601D SoC (U1) and RTL8290C BOSA driver (U10)" />
<ImageFigure file="ufiber-wave-fiber-onu/pcb-bottom.jpg" alt="Wave Fiber ONU PCB bottom view" caption="Wave Fiber ONU PCB underside showing J2 UART header, MX25L12833F SPI NOR flash (U3), RTL8221B 2.5GbE PHY (U8), and SC/APC pigtail" />
<ImageFigure file="ufiber-wave-fiber-onu/soc-rtl9601d.jpg" alt="Realtek RTL9601D SoC" caption="Close-up of the Realtek RTL9601D SoC (U1)" />
<ImageFigure file="ufiber-wave-fiber-onu/bosa-rtl8290c.jpg" alt="Realtek RTL8290C BOSA driver" caption="Close-up of the Realtek RTL8290C optical transceiver driver (U10)" />

## Serial

The serial console (`ttyS0`) is available on the 4-pin header **`J2`** (underside of the PCB, next to `U3` SPI NOR flash and `U8` RTL8221B PHY) at **3.3V TTL, `115200 8N1`**.

Pinout (top to bottom starting from the `J2` silkscreen / square pad):

| Pin | Pad    | Signal | Notes                                         |
| --- | ------ | ------ | --------------------------------------------- |
| 1   | Square | `VCC`  | 3.3V — leave disconnected when using USB-UART |
| 2   | Round  | `TX`   |                                               |
| 3   | Round  | `RX`   |                                               |
| 4   | Round  | `GND`  |                                               |

<ImageFigure file="ufiber-wave-fiber-onu/uart-j2.jpg" alt="Wave Fiber ONU J2 UART header" caption="Close-up of the J2 UART header (top to bottom from J2 silkscreen: VCC, TX, RX, GND), alongside MX25L12833F (U3) and RTL8221B (U8)" />

During boot, `U-Boot 2011.12.NA` (loaded by `PRELOADER Bismarck 3.5`) provides a 1-second autoboot countdown (`bootdelay=1`) to drop into the `9601D#` U-Boot prompt:

```console
U-Boot 2011.12.NA (Jan 15 2025 - 08:42:35) 143-9bf

Board: RTL9601D, CPU:300MHz, LX:200MHx, MEM:325MHz, Type:DDR2
DRAM: 64 MB
SPI-F: MXIC/C22018/MMIO16-1/ModeC 1x16 MB
UBNT bom: 10382-4
Hit any key to stop autoboot:  1
9601D#
```

## Root procedure

Over UART, press `<Enter>` once `ONU BOOT FINISHED` appears and log in with `ubnt` / `ubnt` to drop directly into a root (`#`) shell:

```console
ONU BOOT FINISHED

Please press Enter to activate this console.
login: ubnt
Password:

Welcome to UFiber!
  Model:            Wave-Fiber-ONU
  Firmware version: v4.11.0.778-e79.261022.1254
...
#
```

SSH (`ubnt` / `ubnt`) also provides root shell access.

## List of partitions

The 16 MB SPI NOR flash (`physmap-flash`, memory-mapped at `0x14000000`) uses dual-bank firmware slots (`k0`/`r0` and `k1`/`r1`). From the stock kernel `mtdparts`:

| dev   | Offset     | Size        | Name     | Notes                                                       |
| ----- | ---------- | ----------- | -------- | ----------------------------------------------------------- |
| mtd0  | `0x000000` | 256 KB      | `boot`   | Preloader (Bismarck 3.5) + U-Boot (`2011.12.NA`)            |
| mtd1  | `0x040000` | 8 KB        | `env`    | U-Boot primary environment                                  |
| mtd2  | `0x042000` | 8 KB        | `env2`   | U-Boot redundant environment                                |
| mtd3  | `0x044000` | 240 KB      | `config` | Configuration storage (mounted at `/var/config`)            |
| mtd4  | `0x080000` | 2 MB        | `k0`     | Bank 0 Linux kernel (`uImage` at `0x94080000`)              |
| mtd5  | `0x280000` | 5312 KB     | `r0`     | Bank 0 root filesystem (SquashFS)                           |
| mtd6  | `0x830000` | 2 MB        | `k1`     | Bank 1 Linux kernel (`uImage` at `0x94830000`)              |
| mtd7  | `0xa30000` | 5312 KB     | `r1`     | Bank 1 root filesystem (SquashFS)                           |
| mtd8  | `0xfe0000` | 64 KB       | `hw`     | Factory per-unit `RTL8290C` optical calibration (`/var/hw`) |
| mtd9  | `0xff0000` | 64 KB       | `sec`    | Factory MAC / board security data                           |
| mtd10 | `0x7b0000` | 448 KB      | `oops`   | `mtdoops` crash log                                         |
| mtd11 | `0x820000` | 64 KB       | `rr`     | Reboot reason                                               |
| mtd12 | `0xf60000` | 512 KB      | `data`   | Persistent data (mounted at `/var/data`)                    |

::: danger Warning
Never erase or overwrite `boot` (`mtd0`), `hw` (`mtd8`), or `sec` (`mtd9`). The `hw` partition holds the unit's factory-calibrated `rtl8290c_dev0.data` optical laser calibration data.
:::

## Dual-Bank Boot and Recovery

U-Boot selects between Bank 0 (`k0`/`r0`) and Bank 1 (`k1`/`r1`) using `sw_commit` (`0` or `1`), `sw_active`, and `sw_tryactive`:

- Setting `sw_tryactive` to `0` or `1` arms a one-shot hardware watchdog trial boot (`en_wdt`), automatically falling back to `sw_commit` if the trial image fails to boot or commit.
- Built-in U-Boot recovery macros include `upgrade` (TFTP `Wave-Fiber-ONU.img` via `upimgtarh`), `upk`/`upr` and `upk1`/`upr1` (TFTP kernel/rootfs), and `yk`/`yr` (YMODEM over serial).

## Custom Firmware

<FirmwareList />

## Firmware is interchangeable with

## List of software versions

- `v4.11.0` (`v4.11.0.778-e79.261022.1254`)
- `v4.11.1` (`UF-ONU.Wave-Fiber-ONU.v4.11.1.808-e79.261118.0927`, bundled in UF-OLT `v4.11.1.7033`)

## Miscellaneous Links

- [Ubiquiti Store Page](https://store.ui.com/us/en/category/fiber-gpon/products/wave-fiber-onu)
- [Installation Guide](https://dl.ui.com/qig/wave-fiber-onu/#index)
- [ReefOS — Open-Wave-Fiber Firmware](https://github.com/micallan17/open-wave-fiber-onu-fw)
