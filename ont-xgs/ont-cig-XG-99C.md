---
title: CIG XG-99C
has_children: false
alias: Actiontec XG-99C
parent: CIG
---

# Hardware Specifications

|                 |                                                |
| --------------- | ---------------------------------------------- |
| Vendor/Brand    | CIG                                            |
| Model           | XG-99C (XG-99C1, XG-99C2)                      |
| ODM             | CIG                                            |
| Chipset         |                                                |
| Flash           |                                                |
| RAM             |                                                |
| System          |                                                |
| 10GBaseT        | Yes (1x 10GBase-T, compatible with 5G/2.5G/1G) |
| Optics          | SC/APC                                         |
| IP address      |                                                |
| Web Gui         |                                                |
| SSH             |                                                |
| Telnet          |                                                |
| Serial          |                                                |
| Serial baud     |                                                |
| Serial encoding |                                                |
| Form Factor     | ONT                                            |

<OntDrawing name="cig-xg-99c" />

The XG-99C is the XGS-PON SFU ONT of the CIG XG-99 series (the SFP+ version is the [CIG XG-99S](/xgs/ont-cig-XG-99S)).

| Product | 10GBase-T | 10/100/1000Base-T |
| ------- | --------- | ----------------- |
| XG-99C1 | 1         | 1                 |
| XG-99C2 | 1         | 0                 |

The datasheet of AMT says the opposite: only the XG-99C2 has the second port. The model on the label is not enough, look at the ports.

## Specifications

From the Actiontec datasheet (version 2.0, Nov 2023):

|                        |                                                                        |
| ---------------------- | ---------------------------------------------------------------------- |
| PON                    | XGS-PON (ITU-T G.9807.1), Class N1, on-board optics                    |
| Wavelengths            | US 1260 ~ 1280 nm, DS 1575 ~ 1580 nm                                   |
| Launch power           | +4 ~ +9 dBm                                                            |
| Sensitivity            | -28 dBm                                                                |
| Overload               | -9 dBm                                                                 |
| Management             | OMCI (ITU-T G.988), dual image with integrity check and rollback       |
| Power supply           | +12 V (external AC/DC adapter), dying gasp, power switch               |
| Power consumption      | < 10 W                                                                 |
| Operating temperature  | -5 °C ~ 45 °C                                                          |
| Dimensions (H x W x D) | 150 x 110 x 30 mm (without bracket), 215 x 110 x 40 mm (with bracket)  |

# Miscellaneous Links

- [XG-99C Datasheet (Actiontec)](https://newserv.actiontec.com/wp-content/uploads/2024/10/AEI-XG-99C_DataSheet_V2.pdf)
- [DSLReports: AT&T Fiber XGS-PON SFP modules](https://www.dslreports.com/forum/r33665048-AT-T-Fiber-XGS-PON-SFP-Modules-for-AT-T-Fiber)
