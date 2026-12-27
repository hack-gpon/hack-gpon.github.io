---
title: ZLT G202
has_children: false
parent: Tozed
kernel: 4.1.25
redirect_from: /ont-tozed-g202
pon: GPON, EPON
---

The Tozed Kangwei ZLT G202 is a dual-band Wi-Fi 5 (AC1200) GPON Optical Network Terminal (ONT) / Home Gateway Unit (HGU) commonly issued for entry-level residential fiber plans in the Philippines (such as Globe GFiber Prepaid and GOMO Fiber). Designed as a cost-effective subscriber gateway, it combines a single-fiber SC/APC GPON optical transceiver with concurrent 2.4 GHz (802.11b/g/n) and 5 GHz (802.11ac) wireless radios. For wired and voice connectivity, the unit provides four Gigabit Ethernet LAN ports alongside an RJ11 FXS port for VoIP service, managed through standard OMCI and TR-069 protocols.

# Hardware Specifications

|                 |                                                                                                |
| --------------- | ---------------------------------------------------------------------------------------------- |
| Vendor/Brand    | Tozed Kangwei                                                                                  |
| Model           | G202                                                                                           |
| Chipset         | [ZTE ZX279128S](/chipset-zte-zx279)                                                            |
| DRAM            | 128 MB                                                                                         |
| Flash Size      | 128 MB                                                                                         |
| CPU Arch        | 32-bit ARMv7-A                                                                                 |
| CPU Clock       | 1.0GHz                                                                                         |
| Ethernet Switch | ZTE ZX279128S SoC                                                                              |
| Bootloader      | U-Boot 2013.04                                                                                 |
| System          | Linux 4.1.25+                                                                                  |
| Ethernet ports  | 4x1G                                                                                           |
| Optics          | SC/APC                                                                                         |
| IP address      | 192.168.254.254/24                                                                             |
| Web Gui         | ✅ user `admin`, password `Globe@{LAST_4_MAC}` / user `superadmin`, password `Super@{XOR_MAC}` |
| SSH             | ❌                                                                                             |
| Telnet          | ✅                                                                                             |
| FTP             | ✅                                                                                             |
| Serial          | ✅                                                                                             |
| Serial baud     | 115200                                                                                         |
| Serial encoding | 8-N-1                                                                                          |
| Form Factor     | ONT(Can be change to EPON)                                                                     |

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset          |
| ------- | ------------------ | ---- | ------------ | ---------------- |
| 2.4 GHz | Wi-Fi 4 (802.11n)  | 2x2  | 300 Mbps     | MediaTek MT7603E |
| 5 GHz   | Wi-Fi 5 (802.11ac) | 2x2  | 867 Mbps     | MediaTek MT7613E |

::: details G202 boot dump
<<< ./serial_dump/g202.txt
:::

# List of partitions

| MTD     | Partition Name   | Offset Range                | Size    |
| ------- | ---------------- | --------------------------- | ------- |
| `mtd0`  | `whole flash`    | `0x00000000` – `0x08000000` | 128 MiB |
| `mtd1`  | `u-boot`         | `0x00000000` – `0x00200000` | 2 MiB   |
| `mtd2`  | `parameter tags` | `0x05c00000` – `0x05e00000` | 2 MiB   |
| `mtd3`  | `kernel0`        | `0x00200000` – `0x00580000` | 3.5 MiB |
| `mtd4`  | `kernel1`        | `0x00580000` – `0x00900000` | 3.5 MiB |
| `mtd5`  | `usercfg`        | `0x00900000` – `0x00d00000` | 4 MiB   |
| `mtd6`  | `others`         | `0x00d00000` – `0x00e00000` | 1 MiB   |
| `mtd7`  | `wlan`           | `0x00e00000` – `0x01000000` | 2 MiB   |
| `mtd8`  | `rootfs0`        | `0x01000000` – `0x02e00000` | 30 MiB  |
| `mtd9`  | `rootfs1`        | `0x02e00000` – `0x04c00000` | 30 MiB  |
| `mtd10` | `framework`      | `0x04c00000` – `0x05400000` | 8 MiB   |
| `mtd11` | `framework1`     | `0x05400000` – `0x05c00000` | 8 MiB   |
| `mtd12` | `apps`           | `0x05e00000` – `0x07f00000` | 33 MiB  |
| `mtd13` | `GN25L95_datas`  | `0x07f00000` – `0x08000000` | 1 MiB   |

# Advanced Configuration

## Enabling/Accessing telnet

Telnet access on this device is restricted by the firewall's `srvcntrl` (_ServCtrl_) chain—even after enabling Telnet in the configuration, incoming connections on port `23` are still dropped.

## Temporary Access (via UART)

1. Connect to the device over **UART** (`115200 8N1`) and log in using the default credentials (these same credentials are used for Telnet):
   - **Username:** `admin`
   - **Password:** `stdONU101`
2. Flush the `srvcntrl` firewall chain to allow temporary Telnet access:

   ```bash
   iptables -F srvcntrl
   ```

3. You can now connect via Telnet (`telnet 192.168.1.1`) and dump the firmware to a USB flash drive.

## Permanent Fix (via `rcS`)

Because `cspd` dynamically inserts a `DROP` rule for port `23` during boot, flushing the chain manually will not persist across reboots. To make Telnet access permanent, add the following background loop to `/etc/init.d/rcS`:

```bash
(
	attempt=0
	while [ "\$attempt" -lt 300 ]; do
		if /bin/iptables -C srvcntrl -p tcp -i br0 --dport 23 -j DROP >/dev/null 2>&1; then
			if ! /bin/iptables -C srvcntrl -p tcp -i br0 --dport 23 -j ACCEPT >/dev/null 2>&1; then
				if ! /bin/iptables -I srvcntrl 1 -p tcp -i br0 --dport 23 -j ACCEPT; then
					echo "Failed to allow Telnet on LAN in srvcntrl" >&2
				fi
			fi
			exit
		fi
		attempt=\$((attempt + 1))
		sleep 1
	done
	echo "Timed out waiting for cspd's Telnet DROP rule in srvcntrl" >&2
) &
```

This script polls the `srvcntrl` chain until `cspd` adds the port `23` `DROP` rule, then immediately inserts an `ACCEPT` rule at the top of the chain so LAN Telnet connections are always permitted.

# Changing PON mode

This device supports auto-sensing xPON (`AUTOGPON`) via a Semtech **GN25L95** BoB (BOSA-on-Board) laser driver. When connected to a fiber line, it automatically detects the upstream OLT standard and switches between **EPON** and **GPON** modes without requiring manual configuration.
