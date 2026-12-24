---
title: Zyxel PM5100-T0 
has_children: false
parent: Zyxel
---

# Hardware Specifications

|                 |                                                       |
| --------------- | ----------------------------------------------------- |
| Vendor/Brand    | Zyxel                                                 |
| Model           | PM5100-T0                                             |
| Chipset         | [MediaTek/EcoNet EN7523OT](/chipset/chipset-econet)   |
| Flash           | 128 MiB SPI NAND (Winbond W25N01G)                   |
| RAM             | 256 MiB DDR3-1866 (Winbond W623GU6MB)                |
| System          | EcoNet SDK (Buildroot 2015.08.1)                      |
| Bootloader      | U-Boot 2014.04-rc1 + Zyxel zloader v2.8.6            |
| Kernel          | Linux 4.4.115                                         |
| 2.5GBaseT       | Yes (Airoha EN8811H)                                  |
| Optics          | SC/APC                                                |
| PON PHY         | EN7571 GPON                                           |
| IP address      | 192.168.0.1/24                                        |
| Web Gui         | ✅                                                    |
| SSH             | ✅                                                    |
| Telnet          | ✅                                                    |
| Serial          | ✅ (ttyS0, 115200 8-N-1)                             |
| Form Factor     | ONT                                                   |


<ImageFigure file="zyxel-pmg5100/front.jpg" alt="PM5100-T0" caption="PM5100-T0" />
<ImageFigure file="zyxel-pmg5100/back.jpg" alt="PM5100-T0" caption="PM5100-T0" />
<ImageFigure file="zyxel-pmg5100/port.jpg" alt="PM5100-T0" caption="PM5100-T0" />
<ImageFigure file="zyxel-pmg5100/back-board.jpg" alt="PM5100-T0 Teardown" caption="PM5100-T0 Teardown" />
<ImageFigure file="zyxel-pmg5100/front-board.jpg" alt="PM5100-T0 Teardown" caption="PM5100-T0 Teardown" />

## List of software versions
- V5.42-ACEQ-0b10 (Cetin)
- V5.42-ACBF.1.1-C0 (Zyxel)

## Unlock bootloader and root shell
Full linux shell can be accessed if the current firmware allows it, this ONT has per-device password burned into flash.

Depending on Z-Loader version bootloader access might be protected with supervisors password until `EngDebugFlag` is enabled.

Default passwords can be obtained with normal ATEN/ATSE unlock process.

```sh
# Generate unlock seed
ATSE PM5100-T0
# Generate ATEN key with https://github.com/cjdelisle/ATENv3
ATEN 1,RESULT
# Allow nvram write
ATBT 1
# Write EngDebugFlag to nvram
ATSB
# Dump passwords from nvram
ATCK
```

If network upgrade isn't disabled by ISP branding [zyeng](https://github.com/bmork/zyxel-hacks) tool can be used to write EngDebugFlag it over the network.

When both methods fail only option is to desolder the SPI flash and locate passwords inside U-Boot ENV.

