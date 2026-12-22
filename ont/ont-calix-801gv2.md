---
title: Calix GigaPoint 801Gv2
has_children: false
parent: Calix
---

# Hardware Specifications

|                 |                                  |
| --------------- | -------------------------------- |
| Vendor/Brand    | Calix                            |
| Model           | GigaPoint 801Gv2                 |
| Chipset         | Bootloader identifies `5VT2511B`; exact chip marking unconfirmed |
| CPU             | MIPS, 400 MHz                    |
| Flash           | 32 MiB SPI NOR, Winbond JEDEC ID `EF4019` |
| RAM             | DDR2 at 325 MHz; Linux configured for 63 MiB, physical capacity unconfirmed |
| System          | OpenWrt-derived vendor firmware, Linux `2.6.30.9-5VT`, Luna SDK V1.8.0 |
| Bootloader      | U-Boot `2011.12.NA` (2017-06-12)  |
| Ethernet        | 1 × RJ45, 10/100/1000BASE-T      |
| 2.5GBaseT       | No                               |
| Optics          | SC/APC, single-mode fibre        |
| IP address      | `192.168.100.100/24` on the tested unit |
| Web Gui         | ✅ HTTP, authenticated Smart Activate interface |
| SSH             | Not verified                     |
| Telnet          | ✅ Authenticated shell on the tested unit |
| Serial          | CON3407; output verified, input unverified |
| Serial baud     | 115200                           |
| Serial encoding | 8-N-1                            |
| Form Factor     | Indoor ONT                       |

::: info Scope of the observations
The boot, firmware and management details below were recorded from one 801Gv2 with fibre disconnected on 20 December 2026. The authenticated web interface identifies it as `801Gv2`; the firmware's shared target profile is `Calix_800GPv2`. Management access and firmware can differ between operators and hardware revisions. These observations do not establish behaviour on an active PON.
:::

## Power, dimensions and optics

The following ratings are from the [Calix 801Gv2 datasheet, 250-00368 Rev.10](https://tele-a.ru/wp-content/uploads/2016/05/801Gv2_GP.pdf), rather than bench measurements.

| Parameter | Specification |
| --------- | ------------- |
| Supply | 12 V DC nominal; 10–15 V DC input range |
| Consumption | 5 W typical, 7 W peak |
| Dimensions (W × H × D) | 76 × 102 × 32 mm |
| Weight | Approximately 100 g |
| Operating temperature | 0–40 °C |
| Relative humidity | 10–95%, non-condensing |
| Optical receive wavelength | 1490 ± 10 nm |
| Optical receive range | −27 to −8 dBm |
| Optical transmit wavelength | 1310 ± 20 nm |
| Optical transmit power | +0.5 to +5 dBm |
| ODN budget | Class B+, 28 dB |
| Maximum listed split | 1:64 |

The Ethernet port negotiates 10, 100 or 1000 Mbps. The datasheet's 2.5 Gbps GPON description does not indicate a 2.5GbE LAN port. Listed features include VLANs, Q-in-Q, traffic prioritisation, rate limiting, IGMPv2/v3 snooping and dying-gasp reporting. The enclosure supports desktop and wall mounting.

## Hardware details

The bootloader reports `Board: 5VT2511B CPU:400MHz LX:200MHz DDR2:325MHz`. The Ethernet driver identifies itself as `RTL-8686`; this driver name alone does not establish the exact SoC model. The CPU's userspace executables are 32-bit big-endian MIPS.

The kernel initially prints a 32 MiB detected memory map, followed by a user-defined 63 MiB map supplied through `mem=63M`. Neither value independently confirms the fitted RAM capacity.

<ImageFigure file="calix-801gv2/pcb.jpg" alt="Calix 801Gv2 PCB showing the shield, Ethernet and optical connectors, and CON3407 serial pads" caption="801Gv2 PCB. CON3407 is the four-pad footprint near the board edge; pin 1 has a square pad." />

## Serial

CON3407 is on the component side of the PCB. With the Ethernet and fibre connectors facing up and the LEDs facing down, it is near the right edge. Pins below are listed from top to bottom in that orientation; signal directions are relative to the ONT.

| Pin | Signal | Observation |
| --- | ------ | ----------- |
| 4 | GND | Ground used for the successful boot capture |
| 3 | RX candidate | Host-to-ONT input remains unverified |
| 2 | TX | Readable boot output at 115200 baud, 8-N-1 |
| 1 (square pad) | Unknown | Left disconnected |

::: warning UART voltage and input
The logic voltage has not been measured. Do not connect the adapter's power pin. The verified result is boot-output reception using ONT pin 2 and ground on pin 4; subsequent input attempts did not establish reliable interactive access.
:::

::: details Boot log excerpts
This extract retains hardware identification, memory and partition information. Omitted sections are marked; it is not a complete boot log.

<<< ./serial_dump/calix-801gv2.txt
:::

## LEDs

[Andrews & Arnold's CityFibre guide](https://support.aa.net.uk/CityFibre_ONT#LEDs) describes the following indications for its Calix 801G GigaPoint v2 installations. These states were not all exercised on the disconnected bench unit.

| LED | Indication |
| --- | ---------- |
| Power | Green: boot completed; amber: upgrade in progress; red: boot failure |
| Broadband | Solid green: optical connection established; off: no optical connection detected |
| Service | Solid green: service established |
| Ethernet | Green: Ethernet device connected; off: no Ethernet device detected |

## List of software versions

| Version | Image build date | Observation |
| ------- | ---------------- | ----------- |
| `1.0.5.3.100` | 2020-04-30 | Running in slot 0; confirmed by the web interface and `/root/version` |
| `1.0.1.660` | 2018-02-27 | Present in the alternate slot's `/root/version`; booting this slot on hardware was not tested |

Both images use target profile `Calix_800GPv2` and model string `800GPv2`. The running firmware's banner identifies OpenWrt Attitude Adjustment. This is a vendor firmware with platform-specific drivers, not evidence of compatibility with current upstream OpenWrt images.

Both kernels are LZMA-compressed MIPS uImages. Both root filesystems are SquashFS 4 with LZMA compression; their little-endian filesystem metadata is independent of the big-endian MIPS executables. Userspace includes BusyBox and uClibc `0.9.30.3`.

## List of partitions

The boot log supplies the offsets, and the running kernel's `/proc/mtd` confirms the names and sizes. End offsets below are exclusive. Every entry reports a 4 KiB erase size.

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

`mtd0` through `mtd11` cover the 32 MiB chip without gaps. `Whole` is an overlapping view of the same flash, not additional capacity.

The captured boot selects `active=0`, loading `Kimage` and mounting `Rimage` as the root filesystem (`root=31:4`). `Cimage` is mounted as JFFS2 at `/overlay`, with `mini_fo` providing writes over the read-only root. `NVRAM`, `NVRAM1` and `Storage` are also mounted as JFFS2. The paired kernel, root, configuration and NVRAM partitions describe two firmware slots; the presence of the second slot does not establish a working recovery procedure.

# Management and diagnostics

## Local management

The disconnected bench unit was reachable over a direct Ethernet connection at `192.168.100.100/24`, with the computer using `192.168.100.10/24`. HTTP and an authenticated Telnet shell were available. This address is an observed configuration, not a confirmed default for every deployment.

The authenticated Smart Activate page displayed the model, firmware version and GPON state. It also offered activation, firmware upgrade and factory reset actions; those actions were not tested. Other captured read-only pages exposed status and advanced information. Local management availability on an operator-provisioned ONT may differ from this bench setup.

## Optical readings and GPON state

From an already authenticated shell, the following read-only commands worked on firmware `1.0.5.3.100`:

```sh
omcicli -c 'misc anig'
diag gpon get onu-state
```

`misc anig` reports temperature, supply voltage, laser bias and optical receive/transmit power. With fibre disconnected, one sample reported 42.972 °C, 3.234 V, 0.000 mA bias and 0 µW RX/TX (`-inf dBm`). The GPON state was Initial State (O1). A later sample reported 0.003 µW RX (−55.229 dBm), illustrating that near-zero readings can fluctuate below the specified receive range; these are not measurements of a connected optical link.

The firmware's web status wrapper uses `omcicli` and `/etc/init.d/bosa.sh report`. The latter returned a negative TX value in µW during the disconnected test, so its power output needs care when interpreting it. Active-link optical accuracy and readings in O5 have not been verified on this unit.

# Miscellaneous

## Regional part numbers and lifecycle

[Calix bulletin CAB-21-052](https://www.calix.com/content/dam/calix/mycalix-misc/archive/prem/bulletins/cabs/cab-21-052/CAB-21-052_End-of-Sale_800G-GPv2_GHv2.pdf), dated 16 August 2021, lists these 801Gv2 packages:

| Part number | Included regional adapter |
| ----------- | ------------------------- |
| `100-04796` | Americas, Type A |
| `100-04919` | Europe, Type C |
| `100-04923` | UK, Type G |
| `100-04925` | Australia/New Zealand, Type I |

The bulletin gives 16 August 2021 as end of sale, 30 December 2022 as end of software development and 30 December 2024 as end of support. It lists 803G packages as replacements; this does not establish firmware or hardware interchangeability.

# Miscellaneous Links

- [Calix GigaPoint ONTs](https://www.calix.com/platforms/premises-systems.html)
- [Calix 801Gv2 datasheet, 250-00368 Rev.10 (third-party mirror)](https://tele-a.ru/wp-content/uploads/2016/05/801Gv2_GP.pdf)
- [Calix CAB-21-052: 800G, GPv2 and GHv2 end-of-sale bulletin](https://www.calix.com/content/dam/calix/mycalix-misc/archive/prem/bulletins/cabs/cab-21-052/CAB-21-052_End-of-Sale_800G-GPv2_GHv2.pdf)
- [Andrews & Arnold: CityFibre ONT and LED guide](https://support.aa.net.uk/CityFibre_ONT)
