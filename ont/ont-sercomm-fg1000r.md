---
title: Sercomm FG1000R
has_children: false
parent: Sercomm
---

# Hardware Specifications

|                 |                                |
| --------------- | ------------------------------ |
| Vendor/Brand    | Sercomm                        |
| Model           | FG1000R                        |
| ODM             | ✅                             |
| Chipset         | [Realtek RTL9602C](/chipset-realtek-rtl960x) |
| Flash           | 128MB (MXIC MX35LF1GE4AB)      |
| RAM             | 64MB                           |
| CPU             |                                |
| CPU Clock       | 625 MHz                        |
| Bootloader      | U-Boot RSDK 2011.12.NA-svn5    |
| Load addr       |                                |
| 2.5GBaseT       | ✅                             |
| PHY Ethernet    | Realtek RTL8221B               |
| Optics          | LC/APC                         |
| IP address      | 192.168.1.1/24                 |
| Web Gui         | ✅, User: Tech Password: ftth@! |
| SSH             |                                |
| Telnet          |                                |
| Serial          | ✅, only TX                    |
| Serial baud     | 115200                         |
| Serial encoding | 8-N-1                          |
| Form Factor     | ONT                            |


<ImageFigure file="fg1000r_rear.jpg" alt="Sercomm FG1000R" caption="Sercomm FG1000R rear" />
<ImageFigure file="fg1000r_inside.jpg" alt="Sercomm FG1000R inside" caption="Sercomm FG1000R inside" />
<ImageFigure file="fg1000r_front.jpg" alt="Sercomm FG1000R front" caption="Sercomm FG1000R front" />
<ImageFigure file="fg1000r_device.jpg" alt="Sercomm FG1000R device" caption="Sercomm FG1000R device" />
<ImageFigure file="fg1000r_pon.jpg" alt="Sercomm FG1000R PON" caption="Sercomm FG1000R PON" />

# Advanced Configuration

::: warning Secure boot
This device uses secure boot and a locked-down firmware. There is no supported way to edit
OMCI parameters or get a persistent shell without hardware work, and reflashing a dumped
image is **not** recommended. For most people it is easier to replace it with an open device.
:::

## Firmware dump

A full SPI NAND dump is available (read twice, with the `-I` and `-d` options of SNANDer).
The device has a dedicated JFFS2 partition mounted at `/var/protect/` and exposes an
encrypted configuration download; the 128 MB flash mostly holds padding, as the MIPS
firmware fits comfortably in 16 MB even with dual boot.

## Possible root methods

Both of the following require desoldering the flash and a fair amount of work:

- Replace `/var/protect/scftmgr` with a shell script that runs your payload and then launches
  the renamed original binary.
- Append a payload to `/var/config/run_customized_sdk.sh`, a stock feature present on most
  Realtek devices.

# Miscellaneous Links

- [FG1000R flash dump and root notes](https://github.com/Troll338cz/CTN_GPON/tree/main/Sercomm/FG1000R)
