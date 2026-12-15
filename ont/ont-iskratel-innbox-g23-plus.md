---
title: Innbox G23+
has_children: false
parent: Iskratel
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
| System            | Linux 2.6.30.9 (BusyBox 1.12.4)                                     |
| IP address        | `192.168.150.1/24` on `br0` (Hyperoptic firmware)                   |
| Web GUI           | Boa on TCP 8044 and 18182, see [Management](#management)            |
| SSH               | No listener on TCP 22 observed                                      |
| Telnet            | TCP 23 via inetd, see [Management](#management)                     |
| LAN               | 1 × Gigabit Ethernet (RJ-45)                                        |
| 2.5GBaseT         | No                                                                  |
| Power Supply      | 12 V DC, 0.5 A                                                      |
| LEDs              | GE LAN, PON, LOS, Power                                             |
| Serial            | JP1 (VCC, GND, TX, RX starting from the square pad)                 |
| Serial baud       | 115200                                                              |
| Serial encoding   | 8N1                                                                 |
| Form Factor       | GPON ONT                                                            |

<ImageFigure file="innbox-g23-plus/top.jpg" alt="White vented cover with the Hyperoptic logo and four LED labels along the edge" caption="Innbox G23+ (Hyperoptic)" />

<ImageFigure file="innbox-g23-plus/ports.jpg" alt="Barrel power socket, reset pinhole and yellow RJ-45 socket labelled GE" caption="Power, Reset and GE LAN" />

<ImageFigure file="innbox-g23-plus/underside.jpg" alt="Underside of the Innbox G23+ with two keyhole slots and a partially redacted label" caption="PON cover, wall-mount slots and product label" />

<ImageFigure file="innbox-g23-plus/pcb-component-side.jpg" alt="Component side with the Realtek chip to the left of the optical assembly and four serial pads on the right" caption="Realtek RTL9601D, internal fibre routing and UART pads at JP1" />

<ImageFigure file="innbox-g23-plus/pcb-reverse-side.jpg" alt="Reverse of the board with GP601R-V3 R1V1 printed below the exposed copper area" caption="GP601R-V3 R1V1, 21500733, 2020-08-26" />

# Boot Information

The Hyperoptic unit (hardware revision V1.0) reported these versions over JP1.

| Component  | Version                   | Build date |
| ---------- | ------------------------- | ---------- |
| Firmware   | `V1.9.3-240919`            | —          |
| Preloader  | Bismarck 3.5              | —          |
| Bootloader | U-Boot 2011.12.NA-svn3180 | 2024-09-27 |
| Kernel     | Linux 2.6.30.9 (MIPS)     | 2024-09-27 |
| Userspace  | BusyBox 1.12.4            | 2024-09-27 |

With a CH340 USB-to-TTL adapter at 115200 baud, 8N1, U-Boot accepted input during its five-second countdown and displayed the `9601D#` prompt. After a normal reboot, the tester successfully logged in at the serial `login:` prompt.

The optical driver (`rtkbosa`) detected the Semtech GN25L95 and completed initialisation. The same boot log also contained repeated `Error (0x10): The chip is not found` messages. Their cause remains unclear.

# Flash Layout

The first eight entries in `/proc/mtd` account for the 16 MiB SPI NOR flash.

| MTD | Name | Size | Contents |
| --- | --- | ---: | --- |
| `mtd0` | `boot` | 256 KiB | Bootloader |
| `mtd1` | `env` | 8 KiB | U-Boot environment |
| `mtd2` | `env2` | 8 KiB | Second U-Boot environment |
| `mtd3` | `config` | 240 KiB | Persistent configuration (JFFS2) |
| `mtd4` | `k0` | 3 MiB | Kernel 0 |
| `mtd5` | `r0` | 4864 KiB | Root filesystem 0 |
| `mtd6` | `k1` | 3 MiB | Kernel 1 |
| `mtd7` | `r1` | 4864 KiB | Root filesystem 1 |

Both OMCI software image entries (ME 7) reported `V1.9.3-240919`. Image 0 was active, committed and valid. Image 1 had all three flags cleared.

The running system used a read-only SquashFS root filesystem. At boot, the ONT mounted `/dev/mtdblock3` at `/var/config` and loaded `lastgood_hs.xml` and `lastgood.xml` from that directory.

# Management

On the Hyperoptic firmware above, the LAN bridge included `eth0.2`. A directly connected host on the same subnet received an ARP reply from `192.168.150.1`. TCP connections to the Telnet and Boa ports timed out with the fibre disconnected.

The listening ports were identified locally through the serial console. LAN access and the protocols served by each Boa port remain unconfirmed.

# OMCI

The local OMCI tables reported these values before registration with an OLT.

| Managed entity | Attribute | Value |
| --- | --- | --- |
| ONU-G (256) | Vendor ID | `ISKT` |
| ONU-G (256) | Version | `ISKTG23V1.0-P` |
| ONU-G (256) | Traffic management option | 2 (priority and rate controlled) |
| ONU2-G (257) | Equipment ID | `G23` |
| ONU2-G (257) | OMCC version | `0x80` |
| ONU2-G (257) | Vendor product code | 3 |
| ONU2-G (257) | Traffic schedulers | 16 |
| ONU2-G (257) | GEM ports | 64 |
| ANI-G (263) | T-CONTs | 16 |
| Ethernet UNI (11) | Entity ID | `0x0101` (administratively enabled) |
| VEIP (329) | Entity ID | `0x0601` (administratively disabled) |

The Equipment ID contains `G23` followed by 17 zero bytes. The plus sign on the case label is absent from this field.

# Miscellaneous Links

- [Iskratel Innbox G23+](https://kontron-slovenia.com/products/gpon-ftth-home-gateways/)
