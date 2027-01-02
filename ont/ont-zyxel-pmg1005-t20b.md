---
title: Zyxel PMG1005-T20B
has_children: false
parent: Zyxel
---

# Hardware Specifications

|                 |                                 |
| --------------- | ------------------------------- |
| Vendor/Brand    | Zyxel                           |
| Model           | PMG1005-T20B                    |
| Chipset         |                                 |
| Flash           |                                 |
| RAM             |                                 |
| System          |                                 |
| 2.5GBaseT       | No (1x GbE LAN)                 |
| Optics          | SC/APC                          |
| IP address      | 192.168.1.1                     |
| Web Gui         | ✅ user `admin`, password `1234` |
| SSH             |                                 |
| Telnet          | ✅ user `admin`, password `1234` |
| Serial          |                                 |
| Serial baud     |                                 |
| Serial encoding |                                 |
| Power           | 12 V DC, 0.5 A                  |
| Form Factor     | ONT                             |

<OntDrawing name="zyxel-pmg1005-t20b" />

It has the same case as its successor, the [PMG1005-T20C](/ont-zyxel-pmg1005-t20c), where the meaning of the LEDs is explained. Logins and power come from the user guide[^guide] and from the application note[^note].

Holding the reset button for more than 3 seconds restores the factory settings, a shorter press only restarts the ONT. The web interface does not work while somebody is using Telnet.

## List of software versions

## List of partitions

# Miscellaneous Links

- [Openreach FTTP deployment](https://www.openreach.com/fibre-broadband)

[^guide]: *PMG1005-T20B User's Guide*, Zyxel https://www.studerus.ch/fr/support/download/204149_1
[^note]: *PMG1005-T20B Application Note*, Zyxel, 2018 https://www.studerus.ch/fr/support/download/204151_1
