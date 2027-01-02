---
title: FiberTwist G2110C-2.5G
has_children: false
parent: Genexis
sdk: Realtek Luna SDK 3.3
kernel: 3.18.24
---

# Hardware Specifications

|                 |                                                              |
| --------------- | ------------------------------------------------------------ |
| Vendor/Brand    | Genexis FiberTwist                                           |
| Model           | G2110C-2.5G                                                  |
| Chipset         | [Realtek RTL9601D](/chipset-realtek-rtl960x)                 |
| Flash           | 128MB                                                        |
| RAM             | 32MB                                                         |
| System          | Linux 3.18.24 (Luna SDK 3.3.0)                                    |
| LAN             | 2.5GBaseT                                                    |
| Optics          | SC/APC                                                       |
| IP address      | 192.168.100.1/24 or 192.168.1.1/24                           |
| Web Gui         | Can be enabled, locked down by iptables rule and missing CSS |
| SSH             |                                                              |
| Telnet          | ✅ user `company`, password `amyM77yY`                        |
| Serial          | ✅                                                            |
| Serial baud     | 115200                                                       |
| Serial encoding | 8-N-1                                                        |
| Form Factor     | ONT                                                          |

<OntDrawing name="genexis-g2110c-2.5g" />

<ImageFigure file="ft-g2110c-2.5g-front.jpg" alt="FiberTwist G2110C-2.5G Front" caption="FiberTwist G2110C-2.5G Front" />

<ImageFigure file="ft-g2110c-2.5g-back.jpg" alt="FiberTwist G2110C-2.5G Back" caption="FiberTwist G2110C-2.5G Back" />

## Optical Header installation backplate
<ImageFigure file="ft-g2110c-2.5g-optical-header-1.jpg" alt="FiberTwist G2110C-2.5G Optical Header installation backplate" caption="FiberTwist G2110C-2.5G Optical Header installation backplate" />

<ImageFigure file="ft-g2110c-2.5g-optical-header-2.jpg" alt="FiberTwist G2110C-2.5G Optical Header installation backplate" caption="FiberTwist G2110C-2.5G Optical Header installation backplate" />

<ImageFigure file="ft-g2110c-2.5g-optical-header-3.jpg" alt="FiberTwist G2110C-2.5G Optical Header installation backplate" caption="FiberTwist G2110C-2.5G Optical Header installation backplate" />

## Serial

The ONT has a TTL 3.3v UART console (configured as 115200 8-N-1) that can be accessed from the top surface. To accept TX line commands, the GND of the TTL adapter should be attached to the ONT's shield:

<ImageFigure file="ft-g2110c-2.5g-internal.jpg" alt="FiberTwist G2110C-2.5G Internal" caption="FiberTwist G2110C-2.5G Internal" />

::: warning Note
Some USB TTL adapters label TX and RX pins the other way around: try swapping them if the connection doesn't work.
:::

## List of software versions
- C-5.6.1-R
- C-5.7.0-R
- C-5.7.1-DEV3
- C-5.7.1-EFT1

## List of partitions

| dev   | size     | erasesize | name            |
| ----- | -------- | --------- | --------------- |
| mtd0  | 000c0000 | 00020000  | "boot"          |
| mtd1  | 00020000 | 00020000  | "env"           |
| mtd2  | 00020000 | 00020000  | "env2"          |
| mtd3  | 01800000 | 00020000  | "config"        |
| mtd4  | 00800000 | 00020000  | "k0"            |
| mtd5  | 02a40000 | 00020000  | "r0"            |
| mtd6  | 00800000 | 00020000  | "k1"            |
| mtd7  | 02a40000 | 00020000  | "r1"            |
| mtd8  | 00001000 | 00020000  | "Partition_008" |
| mtd9  | 00001000 | 00020000  | "Partition_009" |
| mtd10 | 00001000 | 00020000  | "Partition_010" |
| mtd11 | 00001000 | 00020000  | "Partition_011" |
| mtd12 | 00800000 | 00020000  | "linux"         |
| mtd13 | 02a40000 | 00020000  | "rootfs"        |

The flash is a 128 MB SPI-NAND. The sizes come from the `mtdparts0` variable of the boot loader environment in a C-5.7.0 dump (`768K(boot),128K(env),128K(env2),24M(config),8M(k0),43264K(r0),8M(k1),43264K(r1),4K@0,4K@0,4K@0,4K@0,8M@25M(linux),43264K@33M(rootfs)`); `linux` and `rootfs` are the active bank again, `k0`/`r0` or `k1`/`r1` depending on the one booted. The erase size is the usual 128 KB block of a SPI-NAND. The update script of the firmware looks up the kernel and the root filesystem by the names `k0`/`r0` and `k1`/`r1`.

This ONT supports dual boot. 

`k0` and `r0` respectively contain the kernel and firmware of the first image, `k1` and `r1` the kernel and the firmware of the second one

# GPON/OMCI settings

::: info Info
Some variables are write-protected, you need to unlock them before proceeding
:::

Use the following command to unlock write-protected variables:

```console
# nv setenv ProtectEnv 0
```

## Getting/Setting ONU GPON Serial Number

::: info Info
If your serial number has letters after the Vendor ID (e.g. ZTEGAAA01234), put them in lower case (e.g. ZTEGaaa01234)
:::

```console
# nv setenv GponSn ZTEGaaa01234
```
Reboot the ONT to apply any changes

You can check if the serial number was correctly changed using the following command:

```console
# diag gpon get serialnumber
ZTEGaaa01234
```

## Getting/Setting ONU GPON PLOAM password

::: info Info
The PLOAM password is stored in ASCII format
:::

```console
# /etc/scripts/flash get GPON_PLOAM_PASSWD
GPON_PLOAM_PASSWD=AAAAAAAAAA
# /etc/scripts/flash set GPON_PLOAM_PASSWD AAAAAAAAAA
```
It seems Genexis has also included a U-Boot variable to store the PLOAM. On currently known firmwares (5.6.1 and 5.7.0) it is not read by the `omci_app` daemon.
For future-proofing reasons, set your PLOAM also on the before-mentioned U-Boot env using the following command in the OS shell:

```console
# nv setenv ploampwd 1234567890
ploampwd=1234567890
```
## Setting OMCI software version (ME 7)

The stock firware does not allow changing of the primary and standby software version. 
As the ONT uses the Luna SDK, the `/etc/scripts/flash` shell script can be easily modified by creating a custom firmware with the same set of patches suggested e.g. for the [Technicolor AFM0002](/ont-technicolor-afm0002) ONT.

You can then check if the software version was changed correctly with this command (take a look at the `Version` field):

```console
# omcicli mib get 7
XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
SWImage
XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
=================================
EntityID: 0x00
Active: 0
Committed: 0
Valid: 1
*Version: V6.0.10N14*
ProductCode:
ImageHash: 0x00000000000000000000000000000000
=================================
=================================
EntityID: 0x01
Active: 1
Committed: 1
Valid: 1
*Version: V6.0.10N14*
ProductCode:
ImageHash: 0x00000000000000000000000000000000
=================================
```

## Setting OMCI hardware version (ME 256)

```console
# nv setenv HV G2110CE2V1D0
```
Reboot the ONT to apply the change

## Setting OMCI equipment ID (ME 257)

```console
# nv setenv ProdName FT-G2110C-2.5G
```
Reboot the ONT to apply the change

# Advanced settings

## Setting management IP
```console
# /etc/scripts/flash get LAN_IP_ADDR
LAN_IP_ADDR=192.168.1.1
# /etc/scripts/flash set LAN_IP_ADDR 192.168.1.1
 ```

# Known Bugs
- The web UI can be enabled by modding the firmware, but the daemon will crash if no optical signal is received

# Miscellaneous Links
- [FiberTwist G2110C-2.5G](https://genexis.eu/content/uploads/2020/07/FiberTwist-G2110C-2.5G-Installation-Guide-v1.0-EN.pdf)

