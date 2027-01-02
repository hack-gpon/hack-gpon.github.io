---
title: Nokia XS-010X-Q
has_children: false
parent: Nokia
sdk: Cortina Saturn SDK
kernel: 4.4
---

# Hardware Specifications

|                  |                                                                                  |
| ---------------- | -------------------------------------------------------------------------------- |
| Vendor           | Nokia                                                                            |
| Model            | XS-010X-Q (3FE48118AC)                                                           |
| ODM              | CIG                                                                              |
| ODM Product Code | XG-99YF                                                                           |
| Chipset          | [Cortina CA8271A](/chipset-cortina-access)                                       |
| CPU              | Taroko (MIPS)                                                                    |
| CPU Clock        | 500MHz                                                                           |
| Bootloader       | U-Boot 2015.04 (CIG XGS-PON Boot Version 1.0.0)                                  |
| Manufacter       | CIG                                                                              |
| Flash            | 128MB SPI NAND (Macronix MX35LF1GE4AB)                                           |
| RAM              | 128MB DDR3 (Nanya NT5CC64M16GP)                                                  |
| System           | Custom Linux by Cortina (Saturn SDK) based on Kernel 4.4                         |
| 10GBaseT         | Yes                                                                              |
| Optics           | SC/APC (Tx 1270 nm / Rx 1577 nm), laser driver MACOM M02181                      |
| IP address       | 192.168.100.1                                                                    |
| Web Gui          | ✅ Port 80 user: `admin`, password: `1234`                                       |
| SSH              | ✅ (see Enable SSH)                                                              |
| Telnet           | ✅ Port 23 user: `admin`, password: `1234` (see Telnet Full Shell)               |
| Serial           | ✅                                                                               |
| Serial baud      | 115200                                                                           |
| Serial encoding  | 8-N-1                                                                            |
| Form Factor      | ONT                                                                              |

<NokiaName name="XS-010X-Q" />

<OntDrawing name="nokia-xs-010x-q" />

## Firmware

<FirmwareList />

## Default credentials

| Service | Username  | Password | Notes                                                       |
| ------- | --------- | -------- | ----------------------------------------------------------- |
| Web GUI | `admin`   | `1234`   | `http://192.168.100.1/`                                     |
| Telnet  | `admin`   | `1234`   | limited `GponSLID` shell, see [Enable Telnet Full Shell](#enable-telnet-full-shell) |
| Telnet  | `ONTUSER` | generated | full shell, only after changing `admin_mask`               |
| Serial  | `ONTUSER` | generated | full shell                                                 |

The telnet and web credentials are also confirmed by [pon.wiki](https://pon.wiki/xgs-pon/ont/nokia/xs-010x-q/#telnet-credentials)[^ponwiki-xs010xq].

## ONTUSER password

The `ONTUSER` password is generated from the GPON serial number. Firmware 3FE49337BOCK28 uses a different algorithm, so pick the one that matches the active firmware (shown in the web GUI) in the [password generator](#login-and-enable):

| Firmware       | Algorithm   |
| -------------- | ----------- |
| 3FE49337AOCK80 | HMAC-MD5    |
| 3FE49337BOCK10 | HMAC-MD5    |
| 3FE49337BOCK17 | HMAC-MD5    |
| 3FE49337BOCK28 | HMAC-SHA256 |

## EEPROM

The ONT has no SFP cage, but the optical module still has a DDM EEPROM: it is handled by the MACOM M02181 laser driver[^ponwiki-xs010xq].

## Accessing the Web GUI

The ONT's web GUI is available at `192.168.100.1` on port 80. To access it, your device must be on the same subnet (`192.168.100.0/24`). If your router uses a different subnet (e.g. `10.0.0.0/20`), you have two options:

- **Direct connection**: connect your PC directly to the ONT's Ethernet port and set a static IP address (e.g. `192.168.100.2`, netmask `255.255.255.0`)
- **Via router**: add a virtual IP in the `192.168.100.0/24` range to your router's WAN interface and create the appropriate routing/NAT rules

# External/Internal Photo

<ImageFigure file="ont-nokia_xs-010x-q_front.jpg" alt="Nokia XS-010X-Q Front" caption="Nokia XS-010X-Q Front" />

<ImageFigure file="ont-nokia_xs-010x-q_rear.jpg" alt="Nokia XS-010X-Q Rear" caption="Nokia XS-010X-Q Rear" />

<ImageFigure file="ont-nokia_xs-010x-q_internal_1.jpg" alt="Nokia XS-010X-Q Internal 1" caption="Nokia XS-010X-Q Internal 1" />

<ImageFigure file="ont-nokia_xs-010x-q_internal_2.jpg" alt="Nokia XS-010X-Q Internal 2" caption="Nokia XS-010X-Q Internal 2" />

## Serial

The ONT has a TTL 3.3v UART console (configured as 115200 8-N-1) that can be accessed from the top surface: it's on the top left of the board, when the Ethernet\Power\Optical ports are facing down. TX, RX and ground pads need to be connected to a USB2TTL adapter supporting 3V3 logic.

<ImageFigure file="ont-nokia_xs-010x-q_ttl.jpg" alt="Nokia XS-010X-Q TTL Pads" caption="Nokia XS-010X-Q TTL Pads" />

::: warning Note
Some USB TTL adapters label TX and RX pins the other way around: try to swap them if the connection doesn't work.
:::

::: warning Firmware 3FE49337BOCK28
Newer firmware versions (starting from 3FE49337BOCK28) disable the serial console after the boot process completes. The boot log is still visible via UART, but no interactive shell or prompt is available.
:::

## List of software versions
- 3FE49337AOCK80 - (R4.4.17.063 CIG 25/06/2021)
- 3FE49337BOCK10 - (R4.4.27.010 CIG 10/11/2022)
- 3FE49337BOCK17 - (R4.4.32.003 CIG 20/03/2023)
- 3FE49337BOCK28 - (R4.4.41.006 CIG 06/11/2023)

## List of partitions

| dev   | size     | erasesize | name            |
| ----- | -------- | --------- | --------------- |
| mtd0  | 00400000 | 00020000  | "ssb"           |
| mtd1  | 00100000 | 00020000  | "uboot-env"     |
| mtd2  | 00100000 | 00020000  | "dtb0"          |
| mtd3  | 00600000 | 00020000  | "kernel0"       |
| mtd4  | 02800000 | 00020000  | "rootfs0"       |
| mtd5  | 00100000 | 00020000  | "dtb1"          |
| mtd6  | 00600000 | 00020000  | "kernel1"       |
| mtd7  | 02800000 | 00020000  | "rootfs1"       |
| mtd8  | 01400000 | 00020000  | "userdata"      |
| mtd9  | 00100000 | 00020000  | "mfginfo1"      |
| mtd10 | 00100000 | 00020000  | "mfginfo2"      |
| mtd11 | 00100000 | 00020000  | "uboot-env2"    |
| mtd12 | 00be1000 | 0001f000  | "squashfs_ubi"  |
| mtd13 | 01078000 | 0001f000  | "userdata"      |
| mtd14 | 00b09000 | 0001f000  | "squashfs_ubi"  |

`mtd12` and `mtd14` are the UBI volumes holding the root filesystem of the running and of the standby image; their size depends on the installed firmware. `mtd13` is the UBI volume inside `userdata`.

## Dual boot

The flash holds two firmware images:

|             | Image A | Image B |
| ----------- | ------- | ------- |
| Device tree | `mtd2`  | `mtd5`  |
| Kernel      | `mtd3`  | `mtd6`  |
| Rootfs      | `mtd4`  | `mtd7`  |

The partition names follow the running image: `dtb0`, `kernel0` and `rootfs0` are always the image that booted, `dtb1`, `kernel1` and `rootfs1` the other one. On a unit running image B, `mtd2`-`mtd4` are named `dtb1`, `kernel1` and `rootfs1`.

The active and the committed image can be read and changed in `system/misc` (`0` is image A, `1` is image B):
```console
#ONT>system
#ONT/system>misc
#ONT/system/misc>act_img get
act_img: 00
---ATECMDRESULT--- OK
#ONT/system/misc>commit_img get
commit_img: 00
---ATECMDRESULT--- OK
#ONT/system/misc>act_img set 1
```

After `act_img set`, the next boot starts the other image once, as a trial. If it comes up, the firmware commits it by itself; if it doesn't, the following boot goes back to the committed image. `commit_img set` commits an image by hand.

`image_copy a b` (or `image_copy b a`) copies one image over the other. The copy runs at the next boot, takes about half a minute and prints nothing: don't power off the ONT during that boot.

## Boot loader

U-Boot is signed, and the earlier boot stages check it against a key fused into the SoC, so a modified U-Boot doesn't boot. It can't be interrupted either: it ignores the serial input before the boot menu, so Ctrl+C or any other key does nothing. Firmware 3FE49337BOCK10, BOCK17 and BOCK28 ship the same boot loader. If an image doesn't boot, the only way back is the other image.

Before booting, U-Boot checks that the kernel and the root filesystem of the active image are intact (CRC and UBI headers), but it doesn't check signatures. If the check fails, it boots the other image.

## Boot log and system information

The following dumps were taken by the pon.wiki contributors[^ponwiki-xs010xq].

::: details Boot log
<<< ./serial_dump/nokia-xs-010x-q/bootlog.txt
:::

::: details /proc/cpuinfo
<<< ./serial_dump/nokia-xs-010x-q/procfs_cpuinfo.txt
:::

::: details /proc/meminfo
<<< ./serial_dump/nokia-xs-010x-q/procfs_meminfo.txt
:::

::: details /proc/mtd
<<< ./serial_dump/nokia-xs-010x-q/procfs_mtd.txt
:::

<!--@partial: ./_partials/ont-nokia-use.md
sha256: true
-->

<!--@partial: ./_partials/ont-nokia-useful-command.md-->

## Enable SSH (not persistent)

Port 22 is filtered by default and the SSH daemon can be only enabled in runtime. Here is the procedure but it's not persistent and will need to be done again after each reboot:

Access UART with `ONTUSER`, then enter `system\misc`.

Set `ssh_en` to `1` with the command:
```console
#ONT>system
#ONT/system>misc
#ONT/system/misc>ssh_en set 1
---ATECMDRESULT--- OK
```

Go back to `system`, then `shell` and run this command:
```console
#ONT/system/misc>exit
#ONT/system>shell
#ONT/system/shell>iptables -F
```
## Enable Telnet Full Shell

When using the default credentials to access telnet (`admin`\\`1234`), the prompt is limited to the `GponSLID` shell that only permits modifying or displaying the `PLOAM` password.
If you change the `admin_mask` to `255.255.255.255`, default credentials stop working but you can login as `ONTUSER` using the generated password to have full shell like when using UART.

Here is the procedure to change `admin_mask`:

Access UART with `ONTUSER`, then enter `system\misc`.

Set `admin_mask` to `255.255.255.255` with the command:
```console
#ONT>system
#ONT/system>misc
#ONT/system/misc>admin_mask set 255.255.255.255
normal load eep datat
---ATECMDRESULT--- OK
```

Now reboot the ONT and you can access telnet with `ONTUSER` and full power :)

## Fix upload speed

Switching the upstream buffer from the default dynamic size to a fixed size fixes slow upload. The ONT keeps the setting across reboots. Why a small buffer makes the upload slow: [Slow upload to far servers](/slow-upload).

Log in as `ONTUSER` (UART or telnet), then:
```console
#ONT>traffic
#ONT/traffic>omci
#ONT/traffic/omci>debug
#ONT/traffic/omci/debug>switch static 0x7800
```

The size can be anything from `0xe00` to `0x7800`.

To go back to the default dynamic buffer, delete the saved setting and reboot:
```console
#ONT>system
#ONT/system>shell
#ONT/system/shell>rm /userdata/nbi
#ONT/system/shell>reboot
```

::: warning
Don't run `switch normal` or `switch` without arguments: both crash the CLI, which closes the telnet session and stops the serial console until the next reboot.
:::

# Miscellaneous Links

- [pon.wiki: Nokia XS-010X-Q](https://pon.wiki/xgs-pon/ont/nokia/xs-010x-q/)

[^ponwiki-xs010xq]: [pon.wiki: XS-010X-Q (3FE48118AC) / CIG XG-99YF](https://pon.wiki/xgs-pon/ont/nokia/xs-010x-q/), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); boot log and `procfs` dumps imported from the [PONwiki repository](https://github.com/up-n-atom/PONwiki/tree/main/docs/xgs-pon/ont/nokia/xs-010x-q).
