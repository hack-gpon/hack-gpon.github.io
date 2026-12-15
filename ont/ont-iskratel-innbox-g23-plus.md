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

The Hyperoptic unit with hardware revision V1.0 reported the following versions on the JP1 serial console.

| Component  | Version                   |
| ---------- | ------------------------- |
| Firmware   | `V1.9.3-240919`            |
| Preloader  | Bismarck 3.5              |
| Bootloader | U-Boot 2011.12.NA-svn3180 |
| BusyBox    | 1.12.4                    |

# Miscellaneous Links

- [Iskratel Innbox G23+](https://kontron-slovenia.com/products/gpon-ftth-home-gateways/)
