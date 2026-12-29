---
title: Skyworth GN256
has_children: false
parent: Skyworth
sdk: EcoNet TCLinux
kernel: 3.18.21
pon: GPON
---

# Hardware Specifications

|                 |                                                  |
| --------------- | ------------------------------------------------ |
| Vendor/Brand    | Skyworth                                         |
| Model           | GN256                                            |
| Chipset         | [EcoNet EN7528](/chipset-econet)                 |
| Flash           | SPI NAND 128MB                                   |
| RAM             | 256MB                                            |
| CPU             | MIPS 1004Kc V2.15                                |
| CPU Clock       | 900MHz                                           |
| BogoMIPS        | 591.87MHz                                        |
| System          | Linux 3.18.21 (GCC 4.6.3, Buildroot 2015.08.1)   |
| Ethernet ports  | 2x1G                                             |
| Optics          | SC/APC                                           |
| IP address      | 192.168.1.1                                      |
| Web Gui         | ✅ user `user`, password `user`                  |
| Telnet          | ✅ user `admin`, password `$kyw0rTH%`            |
| Serial          | ✅                                               |
| Serial baud     | 115200                                           |
| Serial encoding | 8-N-1                                            |
| Form Factor     | ONT                                              |

::: details GN256 boot dump
<<< ./serial_dump/Skyworth-GN256.txt
:::

# List of partitions (MTD)

| dev   | size     | erasesize | name            |
| ----- | -------- | --------- | --------------- |
| mtd0  | 00040000 | 00020000  | "bootloader"    |
| mtd1  | 00040000 | 00020000  | "romfile"       |
| mtd2  | 003db16c | 00020000  | "kernel"        |
| mtd3  | 00c10000 | 00020000  | "rootfs"        |
| mtd4  | 02000000 | 00020000  | "tclinux"       |
| mtd5  | 003db16c | 00020000  | "kernel_slave"  |
| mtd6  | 00c10000 | 00020000  | "rootfs_slave"  |
| mtd7  | 02000000 | 00020000  | "tclinux_slave" |
| mtd8  | 00800000 | 00020000  | "config"        |
| mtd9  | 01400000 | 00020000  | "ubifs"         |
| mtd10 | 00240000 | 00020000  | "reservearea"   |

::: info Note
Despite its name, `mtd9` (`ubifs`) is not a UBIFS volume: it is JFFS2.
:::

# Hidden pages and endpoints

## Closing telnet

Visiting `byeBye.cgi` closes telnet by running:

```sh
ret=`/userfs/bin/tcapi set Account_TelnetEntry Active No`
ret=`/userfs/bin/tcapi commit Account_TelnetEntry`

echo "Bye"
```

## Enabling telnet

The page `sky_onu_tel1net.asp` can open telnet. It only works with the user ID 0 account (superuser), and only if
`?permission=lil1IloO0` is appended to the URL.

## Hidden web terminal

The page `skyw_cmder.asp` is a hidden web terminal in the web interface. Like `sky_onu_tel1net.asp`, it is only
reachable using the user ID 0 account.
