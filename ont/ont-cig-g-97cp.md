---
title: CIG G-97CP
has_children: false
parent: CIG
sdk: Realtek Luna SDK 1.9
---

# Hardware Specifications

|                  |                                                                          |
| ---------------- | ------------------------------------------------------------------------ |
| Vendor/Brand     | CIG                                                                      |
| Model            | G-97CP                                                                   |
| ODM              | ✅                                                                       |
| Chipset          | [Realtek RTL9601D](/chipset-realtek-rtl960x)                             |
| Flash            |                                                                          |
| RAM              |                                                                          |
| System           | Linux (Luna SDK 1.9.0)                                                   |
| 2.5GbaseT        | Yes                                                                      |
| Optics           | SC/APC                                                                   |
| IP address       | 192.168.100.1                                                            |
| Web Gui          |                                                                          |
| SSH              | ✅ user ```root```, password same as [enable](#enable-password) password |
| Telnet           |                                                                          |
| Serial           | ✅                                                                       |
| Form Factor      | ONT                                                                      |

<ImageFigure file="cig/cig-1.jpg" alt="CIG G-97CP Unidata" caption="CIG G-97CP Unidata <a href='https://forum.fibra.click/u/papin'>@papin</a>" /> 
<ImageFigure file="cig/cig-2.jpg" alt="CIG G-97CP Unidata" caption="CIG G-97CP Unidata <a href='https://forum.fibra.click/u/papin'>@papin</a>" />

<!--@partial: ./_partials/ont-realtek-rtl960x-cig-g97cp-architecture.md-->

<!--@partial: ./_partials/ont-nokia-use.md
username: "ont"
alertEnablePassword: "The following enable password is used to enter GponCLI via serial connection in in firmware where it is not disabled."
-->

<!--@partial: ./_partials/ont-nokia-useful-command.md-->

# Firmware image format

The U-Boot of CIG does not start a normal Realtek image. Each of the two images, at `0x200000` and at `0x900000`, is a **big-endian cramfs** that holds the kernel and the root filesystem together. This is what the U-Boot of the [ZTE F6005](/ont-zte-f6005) wants[^cig-openwrt][^cig-f6005]:

- the volume is named `UCIG`, and the kernel is the file `/uImage`;
- the last 4 bytes are the CRC of all the rest, in big endian. It is a CRC-32/BZIP2, not the CRC-32 of `zip` and not the one in the header of the cramfs: tools like `binwalk` show a wrong checksum also on a good image;
- `/etc/sys.info` and `/etc/sys.cfg` are read before the start of the kernel, and only give a warning if they are missing. The `supgrade` command of the firmware also wants `/etc/hwInfo.cfg`;
- the kernel is copied to `0x80400000` and unpacked to `0x80000000`: over 4 MiB it overwrites itself, and a second loader is needed.

Without the right CRC, the U-Boot stops with this error:

```output
Root Filesystem crc check error! srcCrc = ffffffff calcCrc = e52ae918
### CRAMFS LOAD ERROR<ffffffff> for uImage!
```

To make an image from a folder and add the CRC:

```sh
mkfs.cramfs -N big -n UCIG rootfs/ cramfs.img
python3 - cramfs.img <<'EOF'
import sys, struct
crc = 0xFFFFFFFF
for byte in open(sys.argv[1], "rb").read():
    crc ^= byte << 24
    for _ in range(8):
        crc = ((crc << 1) ^ 0x04C11DB7 if crc & 0x80000000 else crc << 1) & 0xFFFFFFFF
open(sys.argv[1], "ab").write(struct.pack(">I", crc ^ 0xFFFFFFFF))
EOF
```

The boot log of the [Nokia G-010S-Q](/ont-nokia-g-010s-q) shows the same cramfs, the same CRC check and the same address `0x80400000`.

[^cig-openwrt]: *OpenWrt for the Realtek Luna ONTs*, simonebortolin/openwrt https://github.com/simonebortolin/openwrt/commits/ccr-7c1ca0bb-bfed80/

[^cig-f6005]: *ZTE F6005 GPON ONT Modding*, giorgiomess/ZTE-F6005-Modding https://github.com/giorgiomess/ZTE-F6005-Modding

# Note

This ONT has the same internal hardware as the [Nokia G-010G-T](/ont-nokia-g-010g-t) and even the same plastic shell of the [ZTE F6005](/ont-zte-f6005).


