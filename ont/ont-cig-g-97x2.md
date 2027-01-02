---
title: CIG G-97X2
has_children: false
parent: CIG
alias: Frontier FOG421
kernel: 2.6.30.9
sdk: Realtek Luna SDK 1.9
---

# Hardware Specifications

|                 |                                                     |
| --------------- | --------------------------------------------------- |
| Vendor/Brand    | CIG                                                 |
| Model           | G-97X2                                              |
| ODM             | ✅                                                  |
| Chipset         | [Realtek RTL9606](/chipset-realtek-rtl960x)         |
| DRAM            | 128 MB (Nanya NT5CC64M16GP-DI)                       |
| Flash Size      | 128 MB (MXIC MX30LF1G18AC)                          |
| CPU Arch        | MIPSBE Realtek Lexra                                |
| CPU Clock       | 700MHz                                              |
| Bootloader      | U-Boot CIG custom RSDK 2011                         |
| System          | Linux 2.6.30.9-cig-sfu-1 (Luna SDK 1.9.0, RSDK-1.5.6p2) |
| Ethernet ports  | 4x 1000Base-T                                       |
| Voice           | 2x POTS                                             |
| Optics          | SEMTECH 25L95 SC/APC                                |
| IP address      | GE1 Port - 192.168.100.1/24                         |
| Web Gui         | ❌                                                  |
| SSH             | ❌                                                  |
| Telnet          | ✅                                                  |
| FTP             | ✅(Basic ftpput/ftpget)                             |
| Serial          | ✅                                                  |
| Serial baud     | 115200                                              |
| Serial encoding | 8-N-1                                               | 
| Form Factor     | ONT                                                 |

<OntDrawing name="cig-g-97x2" />

The case is the same as the one of the [Alcatel-Lucent I-240G-D](/ont-alcatel-lucent-i-240g-d).

<ImageFigure file="cig/ont-cig-g-97x2-pcb.jpg" alt="G-97X2 PCB" caption="G-97X2 PCB" />

<ImageFigure file="cig/ont-cig-g-97x2-power.png" alt="G-97X2 power connector" caption="G-97X2 power connector" />


## List of software versions
- R4.2.114.054 (Frontier FOG421)

## List of partitions

```console
#ONT/system/fs>show flash
dev:    size   erasesize  name
mtd0: 000c0000 00020000 "Boot1"
mtd1: 00200000 00020000 "Config1"
mtd2: 01c00000 00020000 "ImageA"
mtd3: 01c00000 00020000 "ImageB"
mtd4: 00300000 00020000 "KernelA"
mtd5: 000c0000 00020000 "Boot2"
mtd6: 00200000 00020000 "Config2"
mtd7: 00e00000 00020000 "Imagec1"
mtd8: 00e00000 00020000 "Imagec2"
mtd9: 00100000 00020000 "eeprom1"
mtd10: 00100000 00020000 "eeprom2"
mtd11: 00300000 00020000 "KernelB"
mtd12: 01600000 00020000 "rsv"
mtd13: 00800000 00020000 "MidWare"
```

`ImageA`/`ImageB` are the two root filesystems (dual boot), selected from U-Boot with
`eeprom set activeimage`.

## Enable telnet (not persistent)
The login password can be generated using the following form:

<CigPassword xgspon :password-len="8" />

```py
#!/usr/bin/python3
import sys
from scapy.all import Ether, Raw, sendp, get_if_list

if len(sys.argv) != 2:
    print(f"{sys.argv[0]} GPONSN")
    sys.exit(1)

gpon_sn = sys.argv[1]
# Convert to GPONabc12345 format - this will also be username for telnet
gpon_sn = gpon_sn[0:4].upper() + gpon_sn[4:12].lower()
load = (
#        | enable bytes                            |
         b'\xee\xee\x00\x00\x00\x00\xff\xff\xff\xff' + 
#        | GPON SN (reversed)       | 
         bytes(gpon_sn, "utf8")[::-1] + 
#        | Null bytes to XOR SN with itself      |
         bytes.fromhex("000000000000000000000000") +
#        | padding |
         b'a' * 32 
)

pkt = Ether(dst="ff:ff:ff:ff:ff:ff", type=0xC199) / Raw(load=load)
for i in get_if_list():
    if i != "lo":
        sendp(pkt, iface=i, count=1, verbose=False)

print(f"Login at 192.168.100.1 with username:\n{gpon_sn}")

```


## U-Boot access
```
# When U-Boot prints:
**************************************
*                                    *
*  KEY -- Enter console terminal     *
*                                    *
**************************************
waiting for your select ...

# Send unlock sequence from terminal
echo -en "\x1B\x1D\x0F\x0B" > /dev/ttyUSB0
# Or with Tera Term
send $1B $1D $0F $0B
```

## Enable LAN access

The GE1 management port is enabled with `admin_en`:

```console
#ONT/system/misc>admin_en set 1
# or, from U-Boot:
[ONT Loader] eeprom set adminen 1
# Reboot afterwards.
```

## Modify the firmware

The root filesystems are big-endian CramFS images with a 4-byte CRC32 appended.

```sh
# Byte-swap BE -> LE
cramfsswap ImageB ImageB.le
# Extract as root
pycramfs extract -d ImageB_out ImageB.le
# Repack as root (big-endian)
mkfs.cramfs -N big ImageB_out ImageB.mod
# Append the 4-byte CRC32 expected by U-Boot (see CIG_CramFS_CRC.py in the CTN_GPON repo)
```

Load the modified image over TFTP and swap the active bank:

```console
[ONT Loader] upgdimage imageb <filename>
[ONT Loader] eeprom set activeimage imageb
```

Use `imagea` for testing and `imageb` for running.

# Miscellaneous Links

- [Frontier FOG421 dump, filesystem and telnet-enable tooling](https://github.com/Troll338cz/CTN_GPON/tree/main/Frontier_FOG421)



