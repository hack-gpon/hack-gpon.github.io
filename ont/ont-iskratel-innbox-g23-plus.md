---
title: Innbox G23+
has_children: false
parent: Iskratel
sdk: Realtek Luna SDK 1.9
kernel: 2.6.30.9
uni: PPTP, VEIP
---

# Hardware Specifications

|                   |                                                                     |
| ----------------- | ------------------------------------------------------------------- |
| Vendor/Brand      | Iskratel                                                            |
| Model             | Innbox G23+                                                         |
| Product Code      | SBB3185A0                                                           |
| Hardware Version  | V1.0                                                                |
| Manufacturer      | Kontron d. o. o.                                                    |
| PCB               | GP601R-V3 R1V1                                                      |
| Matching ODM code | [Comnect GP601R-V3](https://comnect.com/products/info.html?id=107)  |
| Chipset           | [Realtek RTL9601D](/chipset-realtek-rtl960x)                        |
| CPU Clock         | 300 MHz                                                             |
| RAM               | 32 MB DDR2                                                          |
| Flash             | 16 MB SPI NOR (Macronix, JEDEC ID 0xC22018)                         |
| Optical driver IC | Semtech GN25L95                                                     |
| System            | Linux 2.6.30.9 (BusyBox 1.12.4, Luna SDK 1.9.3)                     |
| IP address        | `192.168.150.1/24` on `br0` (Hyperoptic firmware)                   |
| Web GUI           | Boa daemon present in firmware, not confirmed to respond            |
| SSH               | Not present in the local process list                              |
| Telnet            | inetd daemon present in firmware, not confirmed to respond          |
| LAN               | 1 × Gigabit Ethernet (RJ-45)                                        |
| 2.5GBaseT         | No                                                                  |
| Power Supply      | 12 V DC, 0.5 A                                                      |
| LEDs              | GE LAN, PON, LOS, Power                                             |
| Serial            | ✅                                                                   |
| Serial baud       | 115200                                                              |
| Serial encoding   | 8-N-1                                                               |
| Form Factor       | GPON ONT                                                            |

<OntDrawing name="iskratel-innbox-g23-plus" />

<ImageFigure file="innbox-g23-plus/top.jpg" alt="White vented cover with the Hyperoptic logo and four LED labels along the edge" caption="Innbox G23+ (Hyperoptic)" />

<ImageFigure file="innbox-g23-plus/ports.jpg" alt="Barrel power socket, reset pinhole and yellow RJ-45 socket labelled GE" caption="Power, Reset and GE LAN" />

<ImageFigure file="innbox-g23-plus/underside.jpg" alt="Underside of the Innbox G23+ with two keyhole slots and a partially redacted label" caption="PON cover, wall-mount slots and product label" />

<ImageFigure file="innbox-g23-plus/pcb-reverse-side.jpg" alt="Reverse of the board with GP601R-V3 R1V1 printed below the exposed copper area" caption="GP601R-V3 R1V1, 21500733, 2020-08-26" />

## Serial

The ONT has a UART console (configured as 115200 8-N-1) on header JP1, accessible from the component side of the board: VCC, GND, TX, RX starting from the square pad. A USB-TTL serial adapter worked for both monitoring the boot log and logging in afterwards.

<ImageFigure file="innbox-g23-plus/pcb-component-side.jpg" alt="Component side with the Realtek chip to the left of the optical assembly and four serial pads on the right" caption="Realtek RTL9601D, internal fibre routing and UART pads at JP1" />

U-Boot accepted the autoboot interrupt during its countdown and dropped to the `9601D#` prompt with no further unlocking needed. After a normal boot, this account logged in at the kernel's `login:`/`Password:` prompt:

::: info Root console login
`xponadmin` / `xponre@1t3k`
:::

::: warning Note
This is a fixed account, not specific to this unit. The web GUI and Telnet accounts are ordinary (non-root) logins that appear to be generated per device, so they are not listed here.
:::

## List of software versions
- `V1.9.3-240919`

## List of partitions

The first eight entries in `/proc/mtd` account for the 16 MiB SPI NOR flash.

| dev    | size     | name     | contents                           |
| ------ | -------- | -------- | ----------------------------------- |
| mtd0   | 256 KiB  | `boot`   | Bootloader                          |
| mtd1   | 8 KiB    | `env`    | U-Boot environment                  |
| mtd2   | 8 KiB    | `env2`   | Second U-Boot environment           |
| mtd3   | 240 KiB  | `config` | Persistent configuration (JFFS2)    |
| mtd4   | 3 MiB    | `k0`     | Kernel 0                            |
| mtd5   | 4864 KiB | `r0`     | Root filesystem 0                   |
| mtd6   | 3 MiB    | `k1`     | Kernel 1                            |
| mtd7   | 4864 KiB | `r1`     | Root filesystem 1                   |

This ONT supports dual boot. `k0` and `r0` respectively contain the kernel and root filesystem of the first image, `k1` and `r1` the kernel and the root filesystem of the second one. Both OMCI software image entries (ME 7) reported `V1.9.3-240919`; image 0 was active, committed and valid, image 1 had all three flags cleared.

The root filesystem is a read-only SquashFS image. At boot the ONT mounts `/dev/mtdblock3` at `/var/config` and loads `lastgood_hs.xml` and `lastgood.xml` from there.

# Boot Information

The Hyperoptic unit (hardware revision V1.0) reported these versions over JP1.

| Component  | Version                   | Build date |
| ---------- | ------------------------- | ---------- |
| Firmware   | `V1.9.3-240919`            | —          |
| Preloader  | Bismarck 3.5              | —          |
| Bootloader | U-Boot 2011.12.NA-svn3180 | 2024-09-27 |
| Kernel     | Linux 2.6.30.9 (MIPS)     | 2024-09-27 |
| Userspace  | BusyBox 1.12.4            | 2024-09-27 |

# OMCI

The local OMCI tables reported these values before registration with an OLT.

## ONU-G (256)

| Attribute | Value |
| --- | --- |
| Vendor ID | `ISKT` |
| Version | `ISKTG23V1.0-P` |
| Traffic management option | 2 (priority and rate controlled) |

## ONU2-G (257)

| Attribute | Value |
| --- | --- |
| Equipment ID | `G23` |
| OMCC version | `0x80` |
| Vendor product code | 3 |
| Traffic schedulers | 16 |
| GEM ports | 64 |

The Equipment ID contains `G23` followed by 17 zero bytes. The plus sign on the case label is absent from this field.

## ANI-G (263)

| Attribute | Value |
| --- | --- |
| T-CONTs | 16 |

## Ethernet UNI (11)

| Attribute | Value |
| --- | --- |
| Entity ID | `0x0101` (administratively enabled) |

## VEIP (329)

| Attribute | Value |
| --- | --- |
| Entity ID | `0x0601` (administratively disabled) |

# Advanced settings

## Management

On the Hyperoptic firmware above, the LAN bridge included `eth0.2`. A directly connected host on the same subnet received an ARP reply from `192.168.150.1`. TCP connections to the Telnet and Boa ports timed out with the fibre disconnected.

The listening ports were identified locally through the serial console: TCP 23 via inetd, TCP 8044 and 18182 via Boa. No SSH listener was observed. LAN access and the protocols served by each Boa port remain unconfirmed.

# Miscellaneous Links

- [Iskratel Innbox G23+](https://kontron-slovenia.com/products/gpon-ftth-home-gateways/)
