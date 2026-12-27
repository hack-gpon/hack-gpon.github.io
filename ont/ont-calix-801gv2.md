---
title: Calix GigaPoint 801Gv2
has_children: false
parent: Calix
kernel: 2.6.30.9
---

# Hardware Specifications

|                 |                                  |
| --------------- | -------------------------------- |
| Vendor/Brand    | Calix                            |
| Model           | GigaPoint 801Gv2                 |
| Chipset         | [5VT2511B](/chipset-realtek-rtl960x) (U3414), probably a Realtek RTL9601C1 or RTL9601D |
| CPU             | MIPS, 400 MHz                    |
| Flash           | 32 MiB SPI NOR, Winbond JEDEC ID `EF4019` |
| RAM             | DDR2, 325 MHz (`mem=63M`, fitted capacity unconfirmed) |
| System          | OpenWrt-derived vendor firmware, Linux `2.6.30.9-5VT`, Luna SDK V1.8.0 |
| Bootloader      | U-Boot `2011.12.NA` (2017-06-12)  |
| Ethernet        | 1 × RJ45, 10/100/1000BASE-T      |
| 2.5GBaseT       | No                               |
| Optics          | SC/APC, single-mode fibre        |
| IP address      | `192.168.100.100/24` on the tested unit |
| Web GUI         | ✅ HTTP, authenticated Smart Activate interface |
| SSH             | Dropbear installed, disabled by default |
| Telnet          | ✅ Authenticated shell on the tested unit |
| Serial          | Available on CON3407 (see top view below) |
| Serial baud     | 115200                           |
| Serial encoding | 8-N-1                            |
| Power           | 12 V DC nominal                 |
| Form Factor     | Indoor ONT                       |

::: info Tested configuration
One 801Gv2 running `1.0.5.3.100` with fibre disconnected (O1). Both saved boot environments had `massproduct=1` (manufacturing mode). [Local access can differ in O5](#management-in-o5).
:::

## PCB layout

U3414 carries the same `5VT2511B` marking that U-Boot reports as the board ID. The Ethernet driver reports `RTL-8686` and the Realtek SDK contains `rtl9601b_*` symbols. The equivalent RTL part number is probably RTL9601C1 or RTL9601D, not RTL9601B: the symbol names alone do not identify the chip, and the CPU revision `0000dc02` is the same as on the [Nokia G-010G-R](/ont-nokia-g-010g-r#boot-log), whose boot log prints `RTL9602C PLL`, the [die shared by those variants](/chipset-realtek-rtl960x#chip-names-and-dies). The exact model remains unconfirmed.

Select a drawing to enlarge it. Traces are illustrative. The drawings omit obscured markings and the unit-specific barcode value.

<ImageFigure file="calix-801gv2/pcb-top.svg" alt="801Gv2 top view with Ethernet at upper left, fibre at upper right and four CON3407 serial pads at lower right" caption="Top · 801G/803G REV:1.00D. The square pad at the bottom of CON3407 is pin 1." />

<ImageFigure file="calix-801gv2/pcb-bottom.svg" alt="801Gv2 underside with the four serial pads at lower left and test points TP1 and TP2 on opposite sides" caption="Bottom · The board is flipped left to right. CON3407 is now at the lower left." />

## Serial

CON3407 is on the right edge in the top view. Pins run from top to bottom, with directions relative to the ONT.

| Pin | Signal | Observation |
| --- | ------ | ----------- |
| 4 | GND | Ground used for the successful boot capture |
| 3 | RX candidate | Pin assignment unconfirmed |
| 2 | TX | Readable boot output at 115200 baud, 8-N-1 |
| 1 (square pad) | Unknown | Left disconnected |

::: warning UART voltage and input
The logic voltage is unknown. Leave the adapter's power lead disconnected. U-Boot accepted commands in one session, but later attempts to interrupt boot failed.
:::

::: details Boot log excerpts
The kernel initially reports 32 MiB of RAM. The boot arguments override the memory map with `mem=63M`.

<<< ./serial_dump/calix-801gv2.txt
:::

# Firmware

## Software versions

| Version | Image build date |
| ------- | ---------------- |
| `1.0.5.3.100` | 2020-04-30 |
| `1.0.1.660` | 2018-02-27 |

Both images identify the target as `Calix_800GPv2` and the model as `800GPv2`. Smart Activate reports the specific model, `801Gv2`.

## Partition table

Offsets come from the boot log. End addresses are exclusive. `/proc/mtd` reports a 4 KiB erase size throughout.

| MTD | Name | Start | End | Size (KiB) |
| --- | ---- | ----- | --- | ---------: |
| mtd0 | Uimage | `0x00000000` | `0x00040000` | 256 |
| mtd1 | Uenv1 | `0x00040000` | `0x00042000` | 8 |
| mtd2 | Uenv2 | `0x00042000` | `0x00044000` | 8 |
| mtd3 | Kimage | `0x00044000` | `0x001c4000` | 1536 |
| mtd4 | Rimage | `0x001c4000` | `0x00784000` | 5888 |
| mtd5 | Cimage | `0x00784000` | `0x00804000` | 512 |
| mtd6 | NVRAM | `0x00804000` | `0x00822000` | 120 |
| mtd7 | Kimage1 | `0x00822000` | `0x009a2000` | 1536 |
| mtd8 | Rimage1 | `0x009a2000` | `0x00f62000` | 5888 |
| mtd9 | Cimage1 | `0x00f62000` | `0x00fe2000` | 512 |
| mtd10 | NVRAM1 | `0x00fe2000` | `0x01000000` | 120 |
| mtd11 | Storage | `0x01000000` | `0x02000000` | 16384 |
| mtd12 | Whole | `0x00000000` | `0x02000000` | 32768 |

`Whole` spans the same 32 MiB as `mtd0`–`mtd11` combined.

## Firmware architecture

Each firmware slot contains an LZMA-compressed MIPS uImage, a SquashFS 4 root filesystem with LZMA compression, a configuration partition and NVRAM. The captured boot mounted `Rimage` read-only and used `mini_fo` with `Cimage` at `/overlay` for writes. The overlay, both NVRAM partitions and `Storage` use JFFS2.

The `1.0.5.3.100` banner identifies OpenWrt Attitude Adjustment. Userspace is 32-bit big-endian MIPS with BusyBox and uClibc `0.9.30.3`. GPON depends on vendor components including `ifomci.ko` and `librtk.so`.

# Management

## Local access

With a computer at `192.168.100.10/24` connected directly by Ethernet, the ONT served Smart Activate at `http://192.168.100.100/` and an authenticated BusyBox shell over Telnet. Operator settings may differ.

## Web interface

The two SquashFS images contain identical web defaults in `/etc/wwwctrl/userpwd.cfg`. Both accounts opened Smart Activate on `1.0.5.3.100`. The older image was checked offline only.

| Username | Default password |
| -------- | ---------------- |
| `admin` | `fiber1ttx` |
| `support` | `support` |

Smart Activate shows the model, firmware, FSAN serial and GPON state. Its JavaScript disables the registration ID field and **Apply** in O5.

After login, the following pages returned data on the bench unit. None of the captured pages displayed optical power.

| Path | Information |
| ---- | ----------- |
| `/cgi-bin/wwwctrl.cgi?action=sysinfo` | Uptime, CPU load, memory usage and network settings |
| `/cgi-bin/wwwctrl.cgi?action=main_status` | **Status → Connection → IF-MIB Stats** shows Ethernet link state and speed. RX/TX rate and packet count fields lacked values. |
| `/cgi-bin/wwwctrl.cgi?action=main_advanced_log` | System log settings |

::: details Other page names in the same interface
The remaining captured actions were `home` (same template as `main_status`), `stun_status`, `main_advanced`, `main_advanced_ping`, `main_advanced_upgrade`, `main_advanced_bonding`, `main_quick`, `main_quick_8021x`, `main_advanced_8021x`, `main_advanced_8021d`, `main_advanced_cfm_mepmip`, `main_advanced_cfm_lbmltm` and `main_advanced_cfm_ccm`. Some templates cover other models. Only page retrieval was tested.
:::

## Management in O5

In an offline replay of both firmware versions with production settings, the board script requested an IPv4 firewall rule on entering O5 (operational state). The rule drops LAN traffic addressed to the ONT itself, including HTTP, Telnet and ping. The script requested removal on leaving O5.

The replay simulated GPON states and recorded firewall commands. Actual packet filtering on a registered ONT and the effect on bridged traffic were outside the test.

# Useful files and binaries

| Path | Purpose |
| ---- | ------- |
| `/root/version` | Firmware version, target profile and build date |
| `/etc/wwwctrl/pagectrl.cfg` | Maps web actions to HTML templates and controller scripts |
| `/etc/init.d/gpio.sh.801Gv2` | GPON state checks, local access policy and optical monitoring |
| `/usr/bin/diag` | Realtek diagnostics, including ONU state |
| `/usr/bin/omcicli` | OMCI queries, including optical readings |
| `/usr/sbin/gn25L98_5vt` | GN25L98 optical sensor utility |
| `/opt/wwwctrl/status_pon_link.sh` | Combines OMCI optical power with temperature, voltage and bias from `/etc/init.d/bosa.sh report` |

# GPON ONU status

## Operational state

The following read-only shell commands were tested on `1.0.5.3.100`. With fibre disconnected, the first reported O1 (Initial State).

```sh
diag gpon get onu-state
```

## Optical diagnostics

```sh
omcicli -c 'misc anig'
```

| Measurement | Example with fibre disconnected |
| ----------- | ------------------------------- |
| Temperature | 42.972 °C |
| Supply voltage | 3.234 V |
| Laser bias | 0.000 mA |
| RX and TX power | 0 µW (`-inf dBm`) |

A later RX sample read 0.003 µW (−55.229 dBm), well below the specified −27 to −8 dBm receive range. Neither sample indicates a usable optical signal.

## Interpreting readings

- **TX power.** The BOSA report returned negative µW on the disconnected unit. Treat this as invalid. With simulated sensor inputs, the GN25L98 utility produced −21.323 µW at zero raw TX count, which OMCI reported as 0 µW (`-inf dBm`).
- **Polling.** In offline tests, both OMCI daemons reused readings within the same clock second. Space samples more than a second apart to avoid this cache. Physical sensor refresh timing and O5 accuracy remain unverified.

# Miscellaneous Links

- [Calix GigaPoint ONTs](https://www.calix.com/products/platform/unlimited-subscriber/gigapoint-ont-onu.html)
- [Calix 801Gv2 datasheet, 250-00368 Rev.10 (third-party mirror)](https://tele-a.ru/wp-content/uploads/2016/05/801Gv2_GP.pdf)
- [Calix CAB-21-052](https://www.calix.com/content/dam/calix/mycalix-misc/archive/prem/bulletins/cabs/cab-21-052/CAB-21-052_End-of-Sale_800G-GPv2_GHv2.pdf) lists 30 December 2024 as the end of support for the 801Gv2.
- [Andrews & Arnold: CityFibre ONT and LED guide](https://support.aa.net.uk/CityFibre_ONT)
