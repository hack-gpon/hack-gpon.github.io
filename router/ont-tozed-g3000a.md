---
title: ZLT G3000A
has_children: false
parent: Tozed
kernel: 4.4.115
redirect_from: /ont-tozed-g3000a
pon: GPON, EPON
---

The Tozed Kangwei G3000A is a dual-band AX3000 Wi-Fi 6 xPON Optical Network Terminal (ONT) / Home Gateway Unit (HGU) widely deployed by Globe Telecom for its GFiber residential broadband plans in the Philippines. Powered by an EcoNet EN7529CT dual-core ARMv7 SoC with 256 MB of RAM, 128 MB of SPI NAND flash, and an EcoNet EN7571 dual-mode GPON/EPON optical front-end, it delivers multi-gigabit hardware-accelerated routing alongside EasyMesh R2 support. For local connectivity, the gateway pairs a MediaTek MT7916/MT7976 Wi-Fi 6 radio subsystem (supporting 160 MHz channels on 5 GHz) with four Gigabit Ethernet LAN ports and an FXS port for VoIP.

# Hardware Specifications

|                 |                                                                                                |
| --------------- | ---------------------------------------------------------------------------------------------- |
| Vendor/Brand    | Tozed Kangwei                                                                                  |
| Model           | G3000A                                                                                         |
| Chipset         | [MediaTek/EcoNet EN7529CT](/chipset-econet)                                                    |
| DRAM            | 256 MB                                                                                         |
| Flash Size      | 128 MB                                                                                         |
| CPU Arch        | 32-bit ARMv7-A                                                                                 |
| CPU Clock       | 1.0GHz                                                                                         |
| Ethernet Switch | EcoNet EN7529CT SoC                                                                            |
| Bootloader      | U-Boot 2014.04-rc1                                                                             |
| System          | Linux version 4.4.115                                                                          |
| Ethernet ports  | 4x1G                                                                                           |
| Optics          | SC/APC                                                                                         |
| IP address      | 192.168.254.254/24                                                                             |
| Web Gui         | ✅ user `admin`, password `Globe@{LAST_4_MAC}` / user `gztzadmin`, password `YmML@Hnx52ynHyYb` |
| SSH             | ❌                                                                                             |
| Telnet          | ✅                                                                                             |
| FTP             | ✅                                                                                             |
| Serial          | ✅                                                                                             |
| Serial baud     | 115200                                                                                         |
| Serial encoding | 8-N-1                                                                                          |
| Form Factor     | ONT(Can be change to EPON)                                                                     |

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset                      |
| ------- | ------------------ | ---- | ------------ | ---------------------------- |
| 2.4 GHz | Wi-Fi 6 (802.11ax) | 2x2  | 574 Mbps     | MediaTek MT7916AN + MT7976CN |
| 5 GHz   | Wi-Fi 6 (802.11ax) | 2x2  | 2402 Mbps    | MediaTek MT7916AN + MT7976CN |

::: details G3000A boot dump
<<< ./serial_dump/g3000a.txt
:::

# List of partitions

| Partition       | Start            | End              | Size        |
| --------------- | ---------------- | ---------------- | ----------- |
| `bootloader`    | `0x000000000000` | `0x000000080000` | `0x80000`   |
| `romfile`       | `0x000000080000` | `0x0000000c0000` | `0x40000`   |
| `kernel`        | `0x0000000c0000` | `0x0000003446fc` | `0x2846fc`  |
| `rootfs`        | `0x0000003447f4` | `0x0000013c47f4` | `0x1080000` |
| `tclinux`       | `0x0000000c0000` | `0x000001ec0000` | `0x1e00000` |
| `kernel_slave`  | `0x000001ec0000` | `0x0000021446fc` | `0x2846fc`  |
| `rootfs_slave`  | `0x0000021447f4` | `0x0000031c47f4` | `0x1080000` |
| `tclinux_slave` | `0x000001ec0000` | `0x000003cc0000` | `0x1e00000` |
| `config`        | `0x000003cc0000` | `0x000003dc0000` | `0x100000`  |
| `data`          | `0x000003dc0000` | `0x0000047c0000` | `0xa00000`  |
| `productinfo`   | `0x0000047c0000` | `0x0000049c0000` | `0x200000`  |
| `tzconf`        | `0x0000049c0000` | `0x0000051c0000` | `0x800000`  |
| `roback`        | `0x0000051c0000` | `0x0000052c0000` | `0x100000`  |
| `backup`        | `0x0000052c0000` | `0x0000056c0000` | `0x400000`  |
| `reservearea`   | `0x000006dc0000` | `0x000007000000` | `0x240000`  |

This ONT supports dual-bank booting:

- Bank 0 (tclinux): The primary/fallback firmware partition.
- Bank 1 (tclinux_slave): The target partition for standard firmware upgrades.

If Bank 1 becomes corrupted, the device automatically reverts to Bank 0.

# Advanced Configuration

## Enabling/Accessing Telnet

1. Log in to the web interface using the **gztzadmin** account.
2. Navigate to **Advanced Settings -> UPnP** and toggle **Telnet** on.
3. Wait **5 seconds** for `telnetd` to start.
4. Connect to the device on port **9876**:

   ```bash
   telnet 192.168.254.254 9876
   ```

5. Log in using the **`gztzadmin`** credentials.

## Changing PON mode

Run the commands below in the root shell depending on your target PON standard (`1` = GPON, `2` = EPON):

```bash
prolinecmd xponmode set {TARGET}
tcapi set XPON_LinkCfg Mode {TARGET_NUM}
tcapi commit XPON
tcapi save
reboot
```

To verify

```bash
prolinecmd xponmode display # Should show {TARGET}
tcapi get XPON_LinkCfg Mode # Should show {TARGET_NUM}
grep "Mode" /var/romfile.cfg
```

## Managing the Bootflag

You can check or switch the active boot bank using the following commands:

- **Check the current bootflag:**

  ```bash
  sys bootflag read
  ```

- **Switch to the other boot bank:**

  ```bash
  sys bootflag swap
  ```

Note: The changes will take affect on the next boot
