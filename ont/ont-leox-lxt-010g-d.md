---
title: LEOX LXT-010G-D
has_children: false
parent: LEOX
sdk: Realtek Luna SDK 3.3
kernel: 3.18
---

# Hardware Specifications

|                 |                                      |
| --------------- | ------------------------------------ |
| Vendor/Brand    | LEOX                                 |
| Model           | LXT-010G-D                           |
| Chipset         | [Realtek RTL9601D](/chipset-realtek-rtl960x) |
| Flash           | SPI NOR 16MB                         |
| RAM             | 32MB                                 |
| System          | Linux 3.18 (Luna SDK 3.3)            |
| 2.5GBaseT       | No                                   |
| Optics          | Bosa on Board (BoB)                  |
| IP address      | 192.168.100.1/24                     |
| Web Gui         | yes                                  |
| SSH             |                                      |
| Telnet          | ✅ user `leox`, password `leolabs_7` |
| Serial          | ✅                                   |
| Serial baud     | 115200                               |
| Serial encoding | 8-N-1                                |
| Form Factor     | ONT                                  |

<OntDrawing name="leox-lxt-010g-d" />

# Serial

The ONT has a TTL 3.3v UART console (configured as 115200 8-N-1) that can be accessed from the top surface.

<!--@partial: ./_partials/ont-luna-sdk-useful-commands.md
ploam: "ascii"
flash: "/etc/scripts/flash"
customSwVersionAlert: "This needs the `OMCI_OLT_MODE` value to be set to `21`. This will force the stick to use your own settings from the XML file, but this is a hack and causes sigsegv of `/bin/checkomci`."
omciOLT21: "true"
-->
