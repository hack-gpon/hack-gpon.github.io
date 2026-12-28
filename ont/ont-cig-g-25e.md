---
title: CIG G-25E
has_children: false
parent: CIG
alias: Orange G-25E
kernel: 2.6
---

# Hardware Specifications

|                 |                                                     |
| --------------- | --------------------------------------------------- |
| Vendor/Brand    | CIG                                                 |
| Model           | G-25E                                               |
| ODM             | ✅ (distributed by Orange.sk)                       |
| Chipset         | BroadLight BL2338R                                  |
| DRAM            | 32 MB                                               |
| Flash Size      | 16 MB                                               |
| CPU Arch        | MIPS 4KEc V6.8                                      |
| CPU Clock       | 200 MHz                                             |
| Bootloader      | U-Boot CIG custom 2007                              |
| System          | Linux 2.6.15 (gcc 4.0.2)                            |
| Ethernet ports  | 4x 100Base-T                                        |
| PHY Ethernet    | Marvell 88E0645-TAH1                                |
| Optics          | SC/APC (OPGP-34-A4B3SL)                             |
| IP address      | 192.168.1.251/24 (U-Boot)                           |
| Web Gui         | ❌                                                  |
| SSH             | ❌                                                  |
| Telnet          | ✅                                                  |
| FTP             | ✅ (basic ftpput/ftpget)                            |
| Serial          | ✅                                                  |
| Serial baud     | 115200                                              |
| Serial encoding | 8-N-1                                               |
| Form Factor     | ONT                                                 |

::: info Note
This is an old BroadLight-based device and is mostly of archival interest. Editing OMCI parameters beyond the serial number is not worth the effort; the general [CIG unlock approach](/ont-cig-g-97x2) applies.
:::

# List of partitions

The flash is mapped by the bootloader as five regions:

| Range                   | Name     |
| ----------------------- | -------- |
| 0xbf000000 – 0xbf1fffff | config   |
| 0xbf200000 – 0xbf6fffff | ImageA   |
| 0xbf700000 – 0xbfbfffff | ImageB   |
| 0xbfc00000 – 0xbfc7ffff | bootload |
| 0xbfc80000 – 0xbfffffff | ImageC   |

`ImageA` and `ImageB` are two independent root filesystems (dual boot), `ImageC` is the factory recovery image.

# Logins

The CIG manufacturing backdoor account works on both images:

| Role        | Username / password                     |
| ----------- | --------------------------------------- |
| CIG backdoor | `ontmanuonly!` / `ontmanuonly!ontmanuonly!!` |
| Guest       | `guest` / `guest`                       |
| Normal      | `ont` / `gpon234`                       |
| Super       | `root` / `huigu309`                     |

The `#ONT/system/misc/bob>unlock` command uses `bosa(cig08)`.

# Get a shell

```console
ONT>enable
#ONT>login
User name:root
Password:huigu309
#ONT>sys
#ONT/system>shell
#ONT/system/shell>
```

# Access U-Boot

```console
# When the bootloader prints:
**************************************
*                                    *
*  KEY -- Enter console terminal     *
*                                    *
**************************************
waiting for your select ...

# Send the unlock sequence from the host:
echo -en "\x1B\x1D\x0F\x0B" > /dev/ttyUSB0
```

# Enable LAN access

```console
#ONT/system/misc>admin_en set 1
# or, from U-Boot:
[ONT Loader] eeprom set adminen 1
# Reboot afterwards.
```

# Dump the flash

From the bootloader, read the whole flash over serial:

```console
[ONT Loader] bdinfo
flashstart  = 0xBF000000
flashsize   = 0x01000000
[ONT Loader] md.b BF000000 1000000
```

This takes a long time. Capture the serial log, then clean it up and convert it back
to a binary with the [`md.b_convert.py`](https://github.com/Troll338cz/CTN_GPON/blob/main/md.b_convert.py) helper.

# Modify the firmware

The root filesystems are big-endian CramFS images with a 4-byte CRC appended.

```sh
# Strip the trailing empty flash from the ImageB dump (stock payload is 4530176 bytes)
dd if=mtd2_ImageB of=ImageB bs=4530180 count=1
# Byte-swap BE -> LE
cramfsswap ImageB ImageB.le
# Extract as root
pycramfs extract -d ImageB_out ImageB.le
# Repack as root (big-endian)
mkfs.cramfs -N big ImageB_out ImageB.mod
# Append the 4-byte CRC32 expected by U-Boot, see CIG_CramFS_CRC.py in the CTN_GPON repo
```

Flash it from U-Boot and select the modified image:

```console
[ONT Loader] upgdimage imageb <filename>
[ONT Loader] eeprom set activeimage imageb
```

Use `imagea` for testing and `imageb` for running. Upgrading from the running OS is
possible via `#ONT/system/fs>upgrade`, but it needs an ancient FTP server and is far
slower than the U-Boot path.

# U-Boot EEPROM commands

The CIG bootloader stores its configuration in an EEPROM sub-system:

```console
[ONT Loader] eeprom get activeimage
[ONT Loader] eeprom set activeimage imageb   # imagea / imageb / imagec
[ONT Loader] eeprom set adminen 1            # enable the admin LAN port
[ONT Loader] eeprom set bootpth flash        # tftp / flash
```

`eeprom get`/`eeprom set` also expose `ethaddr`, `ipaddr`, `ipmask`, `gateway`,
`serverip`, `ftpuser`, `ftppw`, `imagename` and the hardware version fields.

# Miscellaneous Links

- [CIG G-25E / Orange G-25E research and firmware dump](https://github.com/Troll338cz/CTN_GPON/tree/main/Orange_G-25E)
