---
title: Realtek RTL8372/RTL8373 switches
has_children: false
---

# Hardware Specifications

|                      | 4 + 2                                                 | 5 + 1                                                 | 8 + 1                                                 |
| -------------------- | ----------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------- |
| Vendor               | Many                                                  | Many                                                  | Many                                                  |
| Model                | e.g. Horaco ZX-SWTG124AS, XikeStor SKS3200-4E2X       | e.g. Horaco HC-SWTGW215AS, Sodola SL902-SWTGW215AS    | e.g. Horaco ZX-SWTGW218AS, XikeStor SKS3200-8E1X      |
| SoC                  | Realtek RTL8372/RTL8373                               | Realtek RTL8372/RTL8373                               | Realtek RTL8372/RTL8373                               |
| SFP                  | 2 SFP+                                                | 1 SFP+                                                | 1 SFP+                                                |
| Ethernet             | 4 2.5GbE                                              | 5 2.5GbE                                              | 8 2.5GbE                                              |
| Type                 | Switch                                                | Switch                                                | Switch                                                |
| Open source firmware | [RTLPlayground](https://github.com/logicog/RTLPlayground) | [RTLPlayground](https://github.com/logicog/RTLPlayground) | [RTLPlayground](https://github.com/logicog/RTLPlayground) |

The same boards are sold with many names, in a managed and in an unmanaged version.

# RTLPlayground

[RTLPlayground](https://github.com/logicog/RTLPlayground) is an open source firmware (MIT licence) for these switches. It gives a web interface, VLANs, port mirroring and link aggregation also to the unmanaged ones.

- The SFP+ ports work at 1, 2.5 and 10 Gbps: `1000BASE-X`, [`2500BASE-X`](/sfp-interfaces) and `10GBASE-R`. The speed comes from the EEPROM of the module.
- The CLI and the web interface show the data of the module, with temperature and optical power.
- Look for your switch in the [supported devices](https://github.com/logicog/RTLPlayground/blob/main/doc/supported_devices.md): the same name can have different boards, and the firmware depends on the board.
- Before you install it, save the original flash with a SOIC clip: it is the way back if something goes wrong.
