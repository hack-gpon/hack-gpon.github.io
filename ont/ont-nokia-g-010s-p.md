---
title: Nokia / Alcatel-Lucent G-010S-P
has_children: false
parent: Nokia
sdk: Lantiq FALC ON SDK
kernel: 3.10.12
redirect_from: /ont-nokia-g-s010s-p
---

# Hardware Specifications

|                  |                                          |
| ---------------- | ---------------------------------------- |
| Vendor/Brand     | Nokia / Alcatel-Lucent                   |
| Model            | G-010S-P                                 |
| ODM              | SourcePhotonics                          |
| ODM Product Code | SPS-34-24T-HP-TDFO                       |
| Chipset          | [Lantiq FALC ON-S PEB 38035 ET (PEB98035)](/chipset-lantiq-falc-on) |
| Flash            | 16 MB SPI NOR (Spansion S25FL128P)       |
| RAM              | 64 MB                                    |
| CPU              | MIPS 34Kc interAptiv                     |
| CPU Clock        | 400MHz                                   |
| Bootloader       | U-Boot 2011.12-lantiq-gpon-1.2.24        |
| System           | OpenWRT (Kernel 3.10.12)                 |
| SFP interfaces   | HSGMII                                   |
| Optics           | SC/APC                                   |
| IP address       | 192.168.1.10                             |
| Web Gui          | Can be enabled                           |
| SSH              | ✅ user `ONTUSER`, password `SUGAR2A041` |
| Telnet           |                                          |
| Serial           | ✅ on SFP                                |
| Serial baud      | 115200                                   |
| Serial encoding  | 8-N-1                                    |
| Form Factor      | miniONT SFP                              |

<NokiaName name="G-010S-P" />

<SfpDrawing name="nokia-g-010s-p" />
<ImageFigure file="g-010s-p.jpg" alt="G-010S-P" caption="G-010S-P" />
<br/>
<ImageFigure file="g-010s-p-and-ma5671a.jpg" alt="G-010S-P and MA5671A Teardown" caption="G-010S-P and MA5671A Teardown" />
<br/>

The [Alcatel-Lucent O-010S-P](/ont-alcatel-lucent-o-010s-p) is another device, with a Broadcom chipset.

::: warning Warning
G-010S-P and other models will not expose an ethernet interface unless the fiber cable is connected ([source](https://forum.mikrotik.com/viewtopic.php?t=116364&start=300))
:::

## EEPROM

Like the [Nokia G-010S-A](/ont-nokia-g-010s-a), the Nokia / Alcatel-Lucent G-010S-P has a physical EEPROM chip (circled in red in the picture below). The [Huawei MA5671A](/ont-huawei-ma5671a) and the [FS.com GPON ONU Stick](/ont-fs-com-gpon-onu-stick-with-mac) do not have it: on those sticks the Falcon SOC emulates the EEPROM on the I2C interface.

The chip is a Microchip 24LC02B (2 Kbit I²C EEPROM)[^ponwiki-sps].

<ImageFigure file="g-010s-p-and-ma5671a-eeprom.jpg" alt="Physical EEPROM on the G-010S-P, missing on the MA5671A" caption="Physical EEPROM on the G-010S-P (circled in red), missing on the MA5671A" />

### EEPROM conflict

Some firmwares emulate the EEPROM also on this stick, which already has a physical one: both answer at the address A0h, and the router reads garbled names (`@@B@@A` in place of `ALCATELLUCENT`). A user solved it on the OpenWrt 7.5.3 firmware, with two Cisco Catalyst switches, by turning off only the emulated A0h and leaving A2h, where the GPON values are[^eeprom_conflict].

`sfp_i2c -b 0x80`, which should do it, fails on that firmware with `Only single EEPROM 0 address allowed!`: the report has a small program that does the same, and explains how to run it at every start.

::: danger Warning
Do not do it on the sticks without the physical EEPROM, such as the [Huawei MA5671A](/ont-huawei-ma5671a) and the [FS.com GPON ONU Stick](/ont-fs-com-gpon-onu-stick-with-mac): the router would not recognise them any more.
:::

On the same firmware the first 96 bytes of A2h, with the alarm thresholds, were all zero, so the switch showed false alarms of temperature, voltage and power. The report also has the values to write, taken from the datasheet of the SourcePhotonics SPS-34-24T-HP-TDFO.

<!--@partial: ./_partials/ont-lantiq-falcon-architecture.md-->

## Firmware

::: warning Warning
Cross-flashing a firmware made for another stick is not recommended unless that firmware supports the physical EEPROM. This support is present in the [China (right.com.cn)](/firmware-right-com-cn) and [Carlito](/firmware-carlito) firmwares.
:::

<FirmwareList />

## List of software versions

- 3FE56853AOPD39

## Serial

The stick has a TTL 3.3v UART console (configured as 115200 8-N-1) that can be accessed from the SFP connector.

<SfpSerial name="Nokia G-010S-P" />

<MolexWiring name="Nokia G-010S-P" caption="How to connect the stick to the USB-TTL adapter with a Molex board" />

| USB TTL(UART) Adapter | SFP 20pins Molex connector |
| --------------------- | -------------------------- |
| 3.3V                  | pin #15 and #16            |
| TX                    | pin #2                     |
| RX                    | pin #7                     |
| GND                   | pin #14 and #10            |

::: warning Note
Try PIN 10 or other GND PINs if the connection doesn't work by using PIN 14.
:::

::: warning Note
Some USB TTL adapters label TX and RX pins the other way around: try to swap them if the connection doesn't work.
:::

## List of partitions

Partition layouts change depending on which image is booted, in particular:

When booting image0:
```
mtd2 ---> image0 (linux)
mtd5 --> image1
mtd3 --> rootfs
mtd4 --> rootfs_data
```
When booting image1:
```
mtd2 ---> image0
mtd3 --> image1 (linux)
mtd4 --> rootfs
mtd5 --> rootfs_data
```

For more info [XPONos partition layout](https://web.archive.org/web/20240925035217/https://github.com/XPONos/linux_lantiq-falcon/commit/456f68f69a84c846a542a9f0ea47c37476535dcb).


### When booting from image0

| dev  | size     | erasesize | name          |
| ---- | -------- | --------- | ------------- |
| mtd0 | 00040000 | 00010000  | "uboot"       |
| mtd1 | 00080000 | 00010000  | "uboot_env"   |
| mtd2 | 00740000 | 00010000  | "linux"       |
| mtd3 | 0061eedc | 00010000  | "rootfs"      |
| mtd4 | 00370000 | 00010000  | "rootfs_data" |
| mtd5 | 00800000 | 00010000  | "image1"      |

### When booting from image1

| dev  | size     | erasesize | name          |
| ---- | -------- | --------- | ------------- |
| mtd0 | 00040000 | 00010000  | "uboot"       |
| mtd1 | 00080000 | 00010000  | "uboot_env"   |
| mtd2 | 00740000 | 00010000  | "image0"      |
| mtd3 | 00800000 | 00010000  | "linux"       |
| mtd4 | 006d8077 | 00010000  | "rootfs"      |
| mtd5 | 00410000 | 00010000  | "rootfs_data" |

## Boot log and system information

The following dumps were taken from a G-010S-P running the stock firmware booted from image1 (Kernel 3.10.12, U-Boot 2011.12-lantiq-gpon-1.2.24)[^ponwiki-sps]. Some long lines are truncated in the original capture.

::: details Boot log
<<< ./serial_dump/sps-34-24t-hp-tdfo/bootlog.txt
:::

::: details /proc/cmdline
<<< ./serial_dump/sps-34-24t-hp-tdfo/procfs_cmdline.txt
:::

::: details /proc/cpuinfo
<<< ./serial_dump/sps-34-24t-hp-tdfo/procfs_cpuinfo.txt
:::

::: details /proc/meminfo
<<< ./serial_dump/sps-34-24t-hp-tdfo/procfs_meminfo.txt
:::

::: details /proc/mtd
<<< ./serial_dump/sps-34-24t-hp-tdfo/procfs_mtd.txt
:::

# General Settings and Useful Commands

## Web rooting

The [Huawei MA5671A browser rooting procedure](/ont-huawei-ma5671a-root-web) has been [reported to work](https://github.com/hack-gpon/hack-gpon.github.io/pull/518#discussion_r4485260237) on an Nokia / Alcatel-Lucent G-010S-P. The firmware version was not provided in that report; this does not establish compatibility with every G-010S-P firmware version.

Use this page's [serial pinout](#serial) for G-010S-P. The [Nokia G-010S-A serial-console helper](/ont-nokia-g-010s-a#enabling-serial) is a separate procedure for a different model and pinout.

## Bootloader unlock from shell
::: warning Warning
It is strongly recommended that you unlock the bootloader before making any major changes to the firmware.
:::
```sh
fw_setenv bootdelay 5
fw_setenv asc0 0
fw_setenv preboot "gpio set 3;gpio input 2;gpio input 105;gpio input 106;gpio input 107;gpio input 108"
```

::: info Info
In general, the last command is not needed because by default serial is already enabled on SFP PINs.
:::

## Getting and Setting S/N
To check the current serial number:
```sh
onu gtcsng
```

To set the current serial number:
```sh
onu gtcsns ABCD12345678
```

## Getting and Setting PLOAM Password
To check the current password (the password field contains decimal values of ASCII characters):
```sh
onu gtccg
```

To set the current password:
```sh
uci set gpon.ploam.nPassword="0x30 0x31 0x32 0x33 0x34 0x35 0x36 0x37 0x38 0x39"
uci commit 
```

::: info Info
There is also the `onu gtc_password_set` command to set the ploam password but it does not seem to work.
:::


## Getting/Setting Speed LAN Mode

The known speed values are as follows:

| Value | Speed    |
| ----- | -------- |
| 4     | 1 Gbps   |
| 5     | 2.5 Gbps |

To set the (H)SGMII Mode:

```sh
fw_setenv sgmii_mode 5
```

To remove the value (back to default):
```sh
fw_setenv sgmii_mode
```

To get the (H)SGMII Mode:

```sh
onu lanpsg 0
```

The `link_status` value shows the speed.

##  Disabling Dying Gasp
```sh
fw_setenv nDyingGaspEnable 0
```

## Rebooting the ONU
```sh
reboot
```

## Checking whether the connection with the OLT was successful (O5 state)

```sh
onu ploamsg
```

## Enabling the Web UI

To activate the web-ui you can use [this guide from dslreport forum](https://web.archive.org/web/20241205080939/https://www.dslreports.com/forum/r32458588-) archived on [archive.org](https://archive.org/).

## Transferring files to the stick

::: info Info
If you use a modern OpenSSH version (e.g. >= 8.8) you will have to use the legacy protocol and enable some deprecated algorithms: `scp -o KexAlgorithms=+diffie-hellman-group14-sha1 -o HostKeyAlgorithms=+ssh-rsa -o MACs=+hmac-sha1 [...]`
:::

```console
# scp rootfs.bin root@192.168.1.10:/tmp/
```

## Backup of all partition

Make a backup of all partitions, an easy way is:
- On the stick run:
```sh
cat /proc/mtd
```
- For each mtdX run in the lantiq shell:
```sh
cp /dev/mtdX /tmp
```

::: info Info
If you use a modern OpenSSH version (e.g. >= 8.8) you will have to use the legacy protocol and enable some deprecated algorithms: `scp -o KexAlgorithms=+diffie-hellman-group14-sha1 -o HostKeyAlgorithms=+ssh-rsa -o MACs=+hmac-sha1 [...]`
:::

And in the computer shell:
```sh
scp ONTUSER@192.168.1.10:/tmp/mtdX ./
```

## Checking the currently active image

```console
# fw_printenv committed_image
```

## Booting to a different image


```console
# fw_setenv committed_image 0|1
# fw_setenv image0|1_is_valid 1
```

## Cloning of mtd1 (image 0) into mtd5 (image 1)

::: warning Warning
Image 0 can be flashed to image 1, while image 1 cannot be flashed to image 0 because it has larger rootfs_data
:::

The following commands are used to clone image0 to image1 and then boot to it
```console
# cat /dev/mtd2 > /tmp/mtd2.bin
# mtd -e image1 write /tmp/mtd2.bin image1
# fw_setenv committed_image 1
# fw_setenv image1_is_valid 1
# reboot
```

## Flashing a new rootfs via SSH

::: info Info
Only the inactive image can be flashed
:::

The following commands are used to flash a new rootfs to image1 and then boot to it
```console
# mtd -e image1 write /tmp/rootfs.bin image1
# fw_setenv committed_image 1
# fw_setenv image1_is_valid 1
# reboot
```

::: warning Warning
Some OLTs don't like when ONTs don't boot from image 0, therefore the previous procedure must be preceded by the following procedure with inverted images, as to clone image 1 into image 0
:::

# TX Fault / Serial

The stick stays in a perpetual "TX Fault" state since the same SFP pin is used for both serial and TX Fault signaling, if that causes you issues (normally it shouldn't) you can issue the commands below to disable it. Note that it will disable both the TX Fault signal and Serial on the stick after boot.

```sh
fw_setenv asc0 1
fw_setenv preboot "gpio set 3;gpio input 100;gpio input 105;gpio input 106;gpio input 107;gpio input 108"
```

In case you need to re-enable it issue the following commands from the bootloader (FALCON)

```console
FALCON => setenv asc0 0
FALCON => saveenv
```

# Miscellaneous Links

- [Asenheim firmware repository](https://cloud.asenheim.org/s/tqGTgBDSZgoKFyg) - alternative firmware collection for ODI/HSGQ, Alcatel/Nokia and Huawei modules
- [alcatel_lucent-lantiq_falcon](https://github.com/minhng99/alcatel_lucent-lantiq_falcon)
- [uboot lantiq falcon](https://github.com/minhng99/u-boot_lantiq_falcon)
- [Usage GPON module SFP in Spain](https://forum.mikrotik.com/viewtopic.php?t=116364&start=300)
- [pon.wiki: Source Photonics SPS-34-24T-HP-TDFO](https://pon.wiki/gpon/ont/source-photonics/sps-34-24t-hp-tdfo/#alcatel-lucent-g-010s-p)

[^ponwiki-sps]: [pon.wiki: Source Photonics SPS-34-24T-HP-TDFO](https://pon.wiki/gpon/ont/source-photonics/sps-34-24t-hp-tdfo/), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); boot log and `procfs` dumps imported from the [PONwiki repository](https://github.com/up-n-atom/PONwiki/tree/main/docs/gpon/ont/source-photonics/sps-34-24t-hp-tdfo).
[^eeprom_conflict]: *Nokia G-010S-P: Physical EEPROM A0 conflict and DDM fix*, issue 584 https://github.com/hack-gpon/hack-gpon.github.io/issues/584
