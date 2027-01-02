---
title: Comtrend GRG-4284
has_children: false
parent: Comtrend
kernel: 3.18.24
sdk: Realtek Luna SDK 3.3
---

# Hardware Specifications

|                 |                                                                            |
| --------------- | -------------------------------------------------------------------------- |
| Vendor/Brand    | Comtrend                                                                   |
| Model           | GRG-4284                                                                   |
| ODM             | [Comnect GP601R-V3](https://comnect.com/products/info.html?id=107)         |
| Chipset         | [Realtek RTL9601D](/chipset-realtek-rtl960x)                               |
| DRAM            | 32 MB                                                                      |
| Flash Size      | 16 MB                                                                      |
| CPU Arch        | MIPSBE Realtek Lexra                                                       |
| CPU Clock       | 300MHz                                                                     |
| Bootloader      | U-Boot RSDK 2011                                                           |
| System          | Linux 3.18.24 (Luna SDK 3.3.0)                                             |
| 2.5GBaseT       | No                                                                         |
| Optics          | SC/APC                                                                     |
| IP address      | 192.168.1.1/24                                                             |
| Web Gui         | ✅  user: `root`, password: `12345`                                        |
| SSH             | ✅                                                                         |
| Telnet          | ✅                                                                         |
| FTP             | ✅                                                                         |
| Serial          | ✅                                                                         |
| Serial baud     | 115200                                                                     |
| Serial encoding | 8-N-1                                                                      | 
| Form Factor     | ONT                                                                        |

<OntDrawing name="comtrend-grg-4284" />

## Hardware Revisions

- V1.0 
# External/Internal Photo

<ImageFigure file="comtrend_grg-4284/comtrend_grg-4284_teardown_3.jpg" alt="Comtrend GRG-4284 Front cover" caption="Comtrend GRG-4284 Front cover" />
<ImageFigure file="comtrend_grg-4284/comtrend_grg-4284_teardown_2.jpg" alt="Comtrend GRG-4284 Back Cover" caption="Comtrend GRG-4284 Back Cover" />
<ImageFigure file="comtrend_grg-4284/comtrend_grg-4284_teardown_1.jpg" alt="Comtrend GRG-4284 PCB" caption="Comtrend GRG-4284 PCB" />

## List of software versions

- CTN-1.0.2b51 (Cetin)
- CTN-1.1.4b6 (Cetin)
 
<!--@partial: ./_partials/ont-luna-sdk-useful-commands.md
flash: "flash"
ploam: "asciiAndHex"
-->

## Unlocking full shell
Although the option to enter linux shell is displayed in help command, it silently fails until per-firmware password is provided.

This string is stored plaintext and hardcoded into `/bin/cli` and can be easily dumped.

```sh
# Example commands for firmware CTN-1.1.4b6
version --debug 23KcykMddk
factorymode --password y0S4QbPhAD96GYp
shell
```

## Extracting and repacking the rootfs
::: danger Warning
Make sure you run both commands as root, otherwise you might get a damaged rootfs image
:::

```console
# unsquashfs mtd5.bin
# mksquashfs squashfs-root rootfs -b 131072 -comp lzma -no-recovery
```

## Firmware patch
Simple change with a hex editor can be done to enable full shell, inside /lib/libmib.so, change `/bin/cli` to `/bin/ash`

Then add /bin/ash to /etc/shells to enable normal shell.

In case device contains locked default configuration `/etc/config_default.xml` can be modified to undo any unwanted restrictions.

## Flashing new firmware

U-Boot has working network and commands provided to load kernel and rootfs over TFTP.

It's recommended you preserve old firmware with md.b, SPI base address and size can be found in env.

TFTP requested filenames:
- uImage - U-Boot OS Kernel image
- rootfs - SquashFS root 


```sh
# Update image0
run upk;run upr;
# Update image1
run upk1;run upr1
```

Or from linux system

```console
# tftp <IP>
tftp> mode octet
tftp> get rootfs.img /tmp/rootfs.new 
tftp> quit
# flash_eraseall /dev/mtd7
# cat /tmp/rootfs.new > /dev/mtd7
```

# Miscellaneous Links

- [Modded firmware for GRG4284](https://github.com/Troll338cz/CTN_GPON/tree/main/Comtrend_GRG-4284/)
