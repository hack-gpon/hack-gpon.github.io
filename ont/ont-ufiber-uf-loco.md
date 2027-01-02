---
title: UFiber Loco
has_children: false
parent: UFiber
sdk: Broadcom SDK
kernel: 3.4.11
---

::: danger Warning
This device is designed to be used with the Ubiquiti Fiber OLT. Third-party OLTs may be incompatible or may not reliably connect to the ONU.
:::

# Hardware Specifications

|              |                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------- |
| Vendor/Brand | UFiber                                                                                        |
| Model        | UF-LOCO (Board ID `UBNT_SFU_6848`, PCB rev `113-02449-14`)                                    |
| Chipset      | [Broadcom BCM68481](/chipset-broadcom) (`BCM68481KFBG`, BMIPS4350 dual-thread @ 250 MHz)      |
| Flash        | 128 MB SLC NAND (`Macronix MX30LF1G18AC-TI`) + 1 MB SPI NOR (`Macronix MX25L8008E`)           |
| RAM          | 128 MB DDR3L (`Winbond W631GU6NB-12`)                                                         |
| System       | Linux 3.4.11-rt19 (Broadcom SDK / BusyBox v1.17.2), CFE `1.0.38-200.302`                      |
| 2.5GBaseT    | No                                                                                            |
| Optics       | SC/APC (BOSA driver `02100G`)                                                                 |
| IP address   | 192.168.1.1                                                                                   |
| Web Gui      | ✅ user `ubnt`, password `ubnt`                                                               |
| SSH          | ✅ user `ubnt`, password `ubnt`                                                               |
| Telnet       | ✅ user `ubnt`, password `ubnt`                                                               |
| Serial       | ✅ 4-pin unpopulated header `J4` (3.3V, `115200 8N1`)                                         |
| Form Factor  | ONT                                                                                           |

<OntDrawing name="ufiber-loco" />

<ImageFigure file="ufiber-uf-loco/pcb-top.jpg" alt="UFiber Loco PCB top view" caption="UFiber Loco (UF-LOCO) PCB top view showing NAND (U9), SPI NOR (U10), BOSA driver (U6), and UART header (J4)" />
<ImageFigure file="ufiber-uf-loco/soc-bcm68481.jpg" alt="Broadcom BCM68481KFBG SoC" caption="Broadcom BCM68481KFBG SoC on the underside of the UFiber Loco PCB" />

## Serial

The serial console is available on the unpopulated 4-pin header **`J4`** (top-right of the PCB, next to `D17`/`FD2`) at **3.3V TTL, `115200 8N1`**.

Pinout (left to right, starting from the square pad):

| Pin | Pad   | Signal | Notes                                           |
| --- | ----- | ------ | ----------------------------------------------- |
| 1   | Square | `VCC` | 3.3V — leave disconnected when using USB-UART   |
| 2   | Round  | `TX`  |                                                 |
| 3   | Round  | `RX`  |                                                 |
| 4   | Round  | `GND` |                                                 |

<ImageFigure file="ufiber-uf-loco/uart-j4.jpg" alt="UFiber Loco J4 UART header" caption="Close-up of the J4 UART header (left to right from square pad: VCC, TX, RX, GND)" />

::: info Note
There is a second unpopulated 4-pin header (`J8`) near the NAND flash; use **`J4`** for the UART console.
During boot, CFE provides a 5-second countdown (`*** Press any key to stop auto run (5 seconds) ***`). After the kernel hands off to `bcm_boot_launcher`, initialization takes roughly 50–60 seconds before spawning the `consoled` login prompt (`ubnt` / `ubnt`).
:::

## Root procedure

Log in via UART (`consoled`), Telnet, or SSH using the default credentials (`ubnt` / `ubnt`).

Over UART, once `bcm_boot_launcher` finishes starting (~50–60 seconds), `consoled` presents the Broadcom CMS CLI (`>`). Type `sh` to drop into a root (`#`) shell:

```console
Start bcm_boot_launcher
starting pid 725, tty '': '-/bin/sh -l -c consoled'
starting pid 726, tty '': '-/bin/ubnt_displayd > /dev/kmsg 2>&1'
starting pid 727, tty '': '/bin/watchdog > /dev/kmsg 2>&1'
starting pid 728, tty '': '/bin/ubntwdg 60 > /dev/kmsg 2>&1'
BCM96848 Broadband Router

Login: ubnt
Password:
 > sh
#
```

::: details Available Broadcom CMS CLI commands (`?`)
```text
?
help
logout
exit
quit
reboot
brctl
cat
virtualserver
df
loglevel
logdest
dumpcfg
dumpmdm
dumpeid
mdm
meminfo
kill
dumpsysinfo
exitOnIdle
dnsproxy
syslog
echo
ifconfig
ping
ps
pwd
sysinfo
tftp
showOmciStats
laser
omci
omcipm
dumpOmciVoice
dumpOmciEnet
dumpOmciGem
arp
defaultgateway
dhcpserver
dns
lan
lanhosts
passwd
ppp
restoredefault
route
save
swversion
uptime
cfgupdate
swupdate
wan
mcpctl
eponcfg
btrmcfg
services
```
:::

Passing a command directly over SSH (for example, `ssh ubnt@192.168.1.1 "cat /proc/mtd"`) also executes directly in `/bin/sh` as root.

## Changing GPON SN and Parameters

### Persistent via CFE Bootloader (Recommended)

While [UFiber.Configurator](https://github.com/Unifi-Tools/UFiber.Configurator#supported-ufiber-devices) was only listed as tested up to firmware `v4.3.1`, the GPON Serial Number, PLOAM password, and OLT Vendor ID can be modified directly in the CFE bootloader over UART on newer firmware (tested on `v4.11.1`) without external tools, and changes persist across reboots:

1. Connect to **`J4`** at `115200 8N1` and press any key during the 5-second countdown to enter the `CFE>` prompt.
2. Run `b` to step through the board parameters (`<Enter>` keeps the current value, `-` goes back, `.` clears, `x` exits):
   ```console
   CFE> b
   ...
   OLT Vendor Id                     :  2
   ONU Work Mode                     :  2
   ...
   GPON Serial Number                :  HWTC12345678
   GPON Password                     :
   ```
   - `GPON Serial Number`: 12 characters (4 ASCII vendor characters + 8 hex digits).
   - `GPON Password`: PLOAM password.
3. Run `r` (or `reset`) to boot with the saved NVRAM parameters.

### Runtime via `gponctl` (Non-Persistent)

The stock firmware includes Broadcom's `gponctl` utility for inspecting or temporarily changing GPON parameters at runtime:

```sh
gponctl getState
gponctl getSnPwd
gponctl setSnPwd --sn <xx-xx-xx-xx-xx-xx-xx-xx> --pwd <xx-xx-xx-xx-xx-xx-xx-xx-xx-xx>
```

::: warning Warning
Most changes made via `gponctl` do **not** persist across reboots. Use the CFE `b` command above for persistent GPON SN / PLOAM changes.
:::

## Recovery Mode

- **CFE Web Recovery:** Stopping at the `CFE>` prompt over UART automatically starts a built-in HTTP recovery server on `http://192.168.1.1/` (no DHCP server — configure the host Ethernet interface with a static IP such as `192.168.1.254/24`).
- **Dual-Image Slot Selection:** From `CFE>`, run `c` to change `Boot image (0=latest, 1=previous)`.
- **Factory Reset:** While booted, hold the physical reset button for more than 5 seconds and release (`btnHook_RestoreToDefault`).

## List of partitions

From `/proc/mtd` (128 MB NAND on `brcmnand.0` + 1 MB SPI NOR on `spi1.0`):

| dev   | size       | erasesize  | name            | Flash   |
| ----- | ---------- | ---------- | --------------- | ------- |
| mtd0  | `039a0000` | `00020000` | `rootfs`        | NAND    |
| mtd1  | `039a0000` | `00020000` | `rootfs_update` | NAND    |
| mtd2  | `00400000` | `00020000` | `data`          | NAND    |
| mtd3  | `00100000` | `00020000` | `nvram`         | NAND    |
| mtd4  | `03d00000` | `00020000` | `image`         | NAND    |
| mtd5  | `03d00000` | `00020000` | `image_update`  | NAND    |
| mtd6  | `00360000` | `00020000` | `bootfs`        | NAND    |
| mtd7  | `00360000` | `00020000` | `bootfs_update` | NAND    |
| mtd8  | `036db000` | `0001f000` | `rootfs_ubifs`  | UBI     |
| mtd9  | `00010000` | `00010000` | `sec`           | SPI NOR |
| mtd10 | `000e0000` | `00010000` | `oops`          | SPI NOR |
| mtd11 | `00010000` | `00010000` | `rr`            | SPI NOR |

## Firmware is interchangeable with

## List of software versions

- `v4.3.1` (last version listed as tested with `UFiber.Configurator`)
- `v4.11.0`
- `v4.11.1` (`UF-ONU.UF-LOCO.v4.11.1.4013-022.261118.0914`, bundled in UF-OLT `v4.11.1.7033`)

## Miscellaneous Links

- [Ubiquiti Store Page](https://store.ui.com/us/en/category/fiber-gpon/products/ufiber-loco)
- [Installation Guide](https://ui.com/qig/uf-loco)
- [UFiber Configuration Tool](https://github.com/Unifi-Tools/UFiber.Configurator)
