---
title: Zyxel PMG5318
has_children: false
parent: Zyxel
---

# Hardware Specifications

|                 |                                 |
| --------------- | ------------------------------- |
| Vendor/Brand    | Zyxel                           |
| Model           | PMG5318                         |
| Chipset         |                                 |
| Flash           |                                 |
| RAM             |                                 |
| System          |                                 |
| 2.5GBaseT       | No                              |
| Ethernet ports  | 4x 1GbE (RJ45)                  |
| Voice           | 2x RJ11                         |
| USB             | 2x USB 2.0                      |
| Wi-Fi           | 802.11n, 2.4 GHz                |
| Optics          | SC/APC                          |
| IP address      | 192.168.1.1                     |
| Web Gui         | ✅ user `admin`, password `1234` |
| SSH             | ✅                               |
| Telnet          | ✅                               |
| Serial          |                                 |
| Serial baud     |                                 |
| Serial encoding |                                 |
| Power           | 12 V DC, 1.5 A                  |
| Form Factor     | ONT                             |

<OntDrawing name="zyxel-pmg5318" />

The full name is PMG5318-B20A. It is a router with Wi-Fi and phone ports: the data come from the user guide[^guide] and from the specifications[^spec].

The firmware 1.00AANC0b5 has known vulnerabilities: the diagnostic ping of the web interface runs the commands that it is given (CVE-2015-6018), and who has the account of a normal user can become administrator (CVE-2015-6020)[^cve].

## List of software versions

## List of partitions

# Miscellaneous Links

- [B4RN Community Broadband](https://b4rn.org.uk/)

[^guide]: *PMG5318-B20A User's Guide*, Zyxel, 2014 https://aselcom.com/Anexos%20PS/Manuales/PMG5318MAN.pdf
[^spec]: *Zyxel PMG5318-B20A* https://mcgrp.ru/files/viewer/169617/2
[^cve]: *CVE-2015-6018* https://nvd.nist.gov/vuln/detail/CVE-2015-6018 and *CVE-2015-6020* https://nvd.nist.gov/vuln/detail/CVE-2015-6020
