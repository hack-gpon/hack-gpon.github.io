---
title: Innbox G23
has_children: false
parent: Iskratel
sdk: Realtek Luna SDK 1.9
kernel: 2.6.30.9
---

# Hardware Specifications
|                 |                                                                            |
| --------------- | -------------------------------------------------------------------------- |
| Vendor/Brand    | Iskratel                                                                   |
| Model           | Innbox G23                                                                 |
| ODM             | [Comnect GP601R-V3](https://comnect.com/products/info.html?id=107)         |
| Chipset         | [Realtek RTL9601D](/chipset-realtek-rtl960x)                               |
| DRAM            | 32 MB                                                                      |
| Flash Size      | 16 MB (cFeon EN25QH128A)                                                   |
| CPU Arch        | MIPSBE Realtek Lexra                                                       |
| CPU Clock       | 300MHz                                                                     |
| Bootloader      | U-Boot RSDK 2011                                                           |
| System          | Linux 2.6.30.9 (luna SDK V1.9.0)                                           |
| 2.5GbaseT       | No                                                                         |
| Optics          | SC/APC Semtech GN25L95                                                     |
| IP address      | 192.168.150.1/24                                                           |
| Web Gui         | ✅  user: `admin`, password: `admin`                                       |
| SSH             | ✅                                                                         |
| Telnet          | ✅                                                                         |
| FTP             | ✅                                                                         |
| Serial          | ✅                                                                         |
| Serial baud     | 115200                                                                     |
| Serial encoding | 8-N-1                                                                      | 
| Form Factor     | ONT                                                                        |

<OntDrawing name="iskratel-innbox-g23" />

# External/Internal Photo

<ImageFigure file="innbox-g23/innbox-g23-top.jpg" alt="Innbox G23 Front Cover" caption="Innbox Front cover" />
<ImageFigure file="innbox-g23/innbox-g23-bottom.jpg" alt="Innbox G23 Back Cover" caption="Innbox G23 Back Cover" />
<ImageFigure file="comtrend_grg-4284/comtrend_grg-4284_teardown_1.jpg" alt="Innbox G23 PCB" caption="Innbox G23 PCB" />
<ImageFigure file="innbox-g23/innbox-g23-pcb-back.jpg" alt="Innbox G23 PCB Back" caption="Innbox G23 PCB Back" />


## List of software versions
- V1.9.0-231206 (Cetin)
- V1.9.0-231207 (Cetin)

<!--@partial: ./_partials/ont-luna-sdk-useful-commands.md
flash: "flash"
ploam: "asciiAndHex"
-->

## Editing configuration 
Configuration files in `/etc` and `/var/config` are obfuscated by shifting all bytes left by 0x01.

Default configuration in `/etc/config_default.xml` contains ISP customization (users and network access rules).

```py
import sys
if len(sys.argv) != 4:
   print(f"{sys.argv[0]} <infile> <outfile> encrypt|decrypt")
   sys.exit(1)
b = bytearray(open(sys.argv[1], 'rb').read())
for i in range(len(b)):
   if sys.argv[3] == "decrypt":
         b[i] = b[i] - 1
   if sys.argv[3] == "encrypt":
         b[i] = b[i] + 1
open(sys.argv[2], 'wb').write(b)
```

## OMCI Patch
Some of OMCI configuration gets reset by `/bin/startup`, requiring binary patch.

Remove calls to mib_set inside function startPON with numbers 918(0x396),929(0x3A1),925(0x39D).

## Flashing new firmware with U-Boot

U-Boot has working network and commands provided to load kernel and rootfs over TFTP.

TFTP requested filenames:
- uImage - U-Boot OS Kernel image
- rootfs - SquashFS root (lzma, block size 131072)

```sh
# Update image0
run upk;run upr;
# Update image1
run upk1;run upr1
```

# Miscellaneous Links

- [Unlocked firmware for G23](https://github.com/Troll338cz/CTN_GPON/tree/main/Innbox_G23/V1.9.0-231206)
