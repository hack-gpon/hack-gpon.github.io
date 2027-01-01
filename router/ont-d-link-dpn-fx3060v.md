---
title: D-LINK DPN-FX3060V
has_children: false
parent: D-LINK
kernel: 5.10.70
pon: GPON
---

# Hardware Specifications

|                 |                                                                                  |
| --------------- | -------------------------------------------------------------------------------- |
| Vendor/Brand    | D-LINK                                                                           |
| Model           | DPN-FX3060V                                                                      |
| ISP             | Telekom Malaysia (Unifi)                                                         |
| Chipset         | [Realtek RTL9607DQ](/chipset-realtek-rtl960x#rtl8277c)                           |
| CPU             | 4× ARM Cortex-A55                                                                |
| CPU Clock       | 1 GHz                                                                            |
| Flash           | 256 MB SPI-NAND                                                                  |
| RAM             | 512 MB DDR3                                                                      |
| Bootloader      | U-Boot 2020.01                                                                   |
| System          | Linux 5.10.70                                                                    |
| 2.5GBaseT       | Yes, only on the B1                                                              |
| Ethernet ports  | 4x1G, the B1 also 1x2.5G                                                         |
| POTS ports      | 2 on the A1, 1 on the B1                                                         |
| USB             | Yes                                                                              |
| Optics          | Semtech GN25L95                                                                  |
| IP address      | 192.168.0.1                                                                      |
| Web Gui         | ✅ user `tmadmin`, password `Adm@{LAST_4_MAC}`                                    |
| SSH             | ✅ same user and password, see [below](#root-shell)                               |
| Serial          | ✅                                                                                |
| Serial baud     | 115200                                                                           |
| Serial encoding | 8-N-1                                                                            |
| Form Factor     | ONT                                                                              |

An AX3000 router with the ONT inside, for GPON lines with VoIP. The data on this page come from the notes of the PururinCollective project[^a1-notes][^b1-notes][^layout] and from the serial log of a B1[^uart].

`{LAST_4_MAC}` are the last four digits of the MAC address on the label, in capital letters.

## Hardware revisions

The two revisions have different firmwares, which cannot be exchanged:

|                | A1                       | B1                                                     |
| -------------- | ------------------------ | ------------------------------------------------------ |
| LAN            | 4 Gigabit ports          | 4 Gigabit ports, and a 2.5G PHY (Realtek RTL8221B)     |
| Phone ports    | 2 (Si3228x)              | 1 (DXS101)                                             |
| Stock firmware | V1.x                     | V2.x                                                   |
| Known versions | V1.0.6, V1.1.0, V1.1.2 (November 2023) | V2.0.2 (January 2024), V2.0.6 (November 2024), V2.0.7 (February 2025) |

On the B1 the RTL8221B is on the port 4 of the switch, at the MDIO address 7. To see its state from the root shell:

```sh
cat /proc/rtl8221b/link_status
```

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset           |
| ------- | ------------------ | ---- | ------------ | ----------------- |
| 2.4 GHz | Wi-Fi 6 (802.11ax) | 2x2  | 574 Mbps     | Realtek RTL8192XB |
| 5 GHz   | Wi-Fi 6 (802.11ax) | 2x2  | 2402 Mbps    | Realtek RTL8852CE |

`wlan0` is the 5 GHz radio, up to 160 MHz, and `wlan1` the 2.4 GHz one. The router supports EasyMesh.

# List of partitions

| dev  | Name          | Offset     | Size       | Content                                  |
| ---- | ------------- | ---------- | ---------- | ---------------------------------------- |
| mtd0 | `boot`        | `0x000000` | 2 MiB      | Boot loader                              |
| mtd1 | `env`         | `0x280000` | 256 KiB    | U-Boot environment                       |
| mtd2 | `env2`        | `0x2c0000` | 256 KiB    | Copy of the U-Boot environment           |
| mtd3 | `static_conf` | `0x300000` | 256 KiB    | Static configuration and calibration     |
| mtd4 | `ubi_device`  | `0x340000` | 245.75 MiB | UBI, see below                           |

::: warning Warning
`static_conf` and `ubi_Config` have data of the single unit: save them before writing the flash.
:::

## List of volumes (UBI)

| First bank       | Second bank      | Content                                                              |
| ---------------- | ---------------- | -------------------------------------------------------------------- |
| `ubi_DTB0`       | `ubi_DTB1`       | Device tree                                                          |
| `ubi_k0`         | `ubi_k1`         | Kernel (FIT image), 6 MiB                                            |
| `ubi_r0`         | `ubi_r1`         | Root filesystem (SquashFS), 25 MiB on the B1, 25 or 70 MiB on the A1 |
| `ubi_framework1` | `ubi_framework2` | Framework, 8 MiB                                                     |

`ubi_Config` (10 MiB, mounted in `/var/config`) has the settings, and `ubi_apps` is the other common volume.

# Root shell

The user of the Web GUI works on the serial port and with SSH too. SSH is enabled in the Web GUI, in `Advance > Remote Access`, with the LAN box of `Secure Shell(SSH)`.

After the login there is the D-Link command line, with the prompt `>`; `sh` opens the root shell[^uart]:

```
login: tmadmin
Password:
>sh
#
```

The SSH server of the B1 has only an old RSA host key and needs these options:

```sh
ssh -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa tmadmin@192.168.0.1
```

# GPON ONU settings

The values are read with `flash get` and written with `flash set`, as on the other Realtek ONTs. These are the values of an A1, useful to copy its identity on another ONT[^flashset]:

| Variable                   | Value                                             |
| -------------------------- | ------------------------------------------------- |
| `GPON_SN`                  | `DLKI` and 8 digits                               |
| `PON_VENDOR_ID`            | `DLNK`                                            |
| `GPON_ONU_MODEL`           | `DPN-FX3060V`                                     |
| `HW_HWVER`                 | `A1`                                              |
| `OMCI_SW_VER1`             | `V1.0.6`                                          |
| `OMCI_SW_VER2`             | `V1.1.0`                                          |
| `OMCC_VER`                 | `128`                                             |
| `OMCI_OLT_MODE`            | `0`                                               |
| `OMCI_FAKE_OK`             | `0`                                               |
| `OMCI_TM_OPT`              | `0`                                               |
| `OMCI_VENDOR_PRODUCT_CODE` | `0`                                               |
| `OMCI_VEIP_SLOT_ID`        | `14`                                              |
| `OMCI_CUSTOM_ME`           | `262400`                                          |
| `HW_CWMP_MANUFACTURER`     | `DLINK`                                           |
| `HW_CWMP_PRODUCTCLASS`     | `DPN-FX3060V`                                     |

The serial number starts with `DLKI`, while the vendor ID is `DLNK`. A B1 has `B1` as hardware version and its own V2 software versions.

# Firmware banks

The router has two firmware banks, 0 and 1. The U-Boot variables are read with `nv getenv` and written with `nv setenv`:

| Variable                     | Meaning                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------ |
| `sw_commit`                  | Bank started by default                                                        |
| `sw_active`                  | Bank in use                                                                    |
| `sw_tryactive`               | `0` or `1`: start that bank for a test, with a 60 second watchdog; `2`: no test |
| `sw_version0`, `sw_version1` | Firmware version of each bank                                                  |

To start the other bank:

```sh
nv setenv sw_commit 1
nv setenv sw_active 1
nv setenv sw_tryactive 2
reboot
```

If the router does not start, stop U-Boot on the serial port at `Hit any key to stop autoboot` and use `run b1` (bank 0) or `run b2` (bank 1): it starts the bank without writing the flash.

## Update file

The firmware is updated in the Web GUI, in `Management > Upgrade Firmware`. The update file is a tar archive with `fwu.sh`, the script that writes the bank that is not in use, `dtb`, `kimage` (kernel), `rootfs`, `fwu_ver` (version), `hw_ver` and `md5.txt`.

From V2.0.6 the Web GUI of the B1 accepts only the files signed by D-Link[^b1-notes].

[^a1-notes]: *D-Link DPN-FX3060V (A1): hardware notes*, PururinCollective/dpn-fx3060v-a1-openwrt at 1da6a2e https://github.com/PururinCollective/dpn-fx3060v-a1-openwrt/blob/1da6a2ea486c92ef0df6691810284afc3702f8e8/devices/dpn-fx3060v-a1/NOTES.md
[^b1-notes]: *D-Link DPN-FX3060V (B1): hardware notes*, PururinCollective/dpn-fx3060v-a1-openwrt at 1da6a2e https://github.com/PururinCollective/dpn-fx3060v-a1-openwrt/blob/1da6a2ea486c92ef0df6691810284afc3702f8e8/devices/dpn-fx3060v-b1/NOTES.md
[^layout]: *DPN-FX3060V (A1) flash layout and boot banks*, PururinCollective/dpn-fx3060v-a1-openwrt at 1da6a2e https://github.com/PururinCollective/dpn-fx3060v-a1-openwrt/blob/1da6a2ea486c92ef0df6691810284afc3702f8e8/docs/FLASH_LAYOUT.md
[^uart]: *D-Link DPN-FX3060V B1 UART Dump*, Anime4000 https://gist.github.com/Anime4000/94613ee7f712c2e59bf1586f9edf92e3
[^flashset]: *FlashSetTable.md*, Anime4000/RTL960x at 06d5618 https://github.com/Anime4000/RTL960x/blob/06d561854da8ce4450c6da12266c5fd3bf06d97d/Docs/FlashSetTable.md
