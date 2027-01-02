---
title: TP-Link XB432V 
has_children: false
parent: TP-Link
pon: GPON
---

# Hardware Specifications

|                 |                                                          |
| --------------- | -------------------------------------------------------- |
| Vendor/Brand    | TP-Link                                                  |
| Model           | XB432V                                                   |
| ODM             |                                                          |
| CPU             | [Airoha AN7566](/chipset-econet) (Cortex-A53, ARMv8 64-bit) |
| CPU Clock       |                                                          |
| Chipset         | [Airoha AN7566](/chipset-econet)                 |
| Flash           | NAND                                                     |
| RAM             |                                                          |
| System          | OpenWrt 21.02.1 (Airoha SDK)                            |
| Bootloader      |                                                          |
| Kernel          | Linux 5.4                                                |
| Ethernet        | 2 1GbE LAN, 1 2.5GbE LAN, 1 2.5GbE WAN                |
| USB             | 1 USB 3.0                                                |
| Optics          | SC/APC                                                   |
| IP address      | 192.168.1.1                                              |
| Web Gui         | ✅                                                       |
| SSH             |                                                          |
| Telnet          |                                                          |
| Serial          | Only RX                                                  |
| Serial baud     | 115200                                                   |
| Form Factor     | CPE with ONT                                             |

<OntDrawing name="tp-link-xb432v" />

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset |
| ------- | ------------------ | ---- | ------------ | ------- |
| 2.4 GHz | Wi-Fi 7 (802.11be) | 4x4  | 1376 Mbps    |         |
| 5 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 5760 Mbps    |         |

Source: [TP-Link](https://www.tp-link.com/it/home-networking/wifi-router/xb432v/).

# GPL Source Code

The GPL source code is available at [TP-Link GPL Code Center](https://www.tp-link.com/it/support/download/xb432v/#GPL-Code).

The source reveals the following software stack:
- **Target**: `airoha/an7566` (OpenWrt target platform)
- **Architecture**: `aarch64_cortex-a53`
- **Kernel**: Linux 5.4 with SquashFS root filesystem on NAND (UBIFS)
- **WiFi**: `airoha_wifi` package with NPU WiFi offload. The build supports the MediaTek MT7916 (Wi-Fi 6), MT7992 and MT7996 (Wi-Fi 7); the default is `CONFIG_DEFAULT_WIFI="MT7916"`, which does not match a Wi-Fi 7 router, so the radio actually fitted is still to be confirmed
- **USB**: USB 3.0 host support
- **Build configs**: `config_7566` (AN7566), `config_7581_2305` (AN7581)

# GPON/OMCI settings

## Setting ONU GPON Serial Number

In the "Rete -> Impostazioni GPON" page, GPON SN field is disabled and not editable. It can be enabled via the browser’s developer console by editing the HTML code and setting HTML `disabled` attribute to `enabled`.

<ImageFigure file="tp-link/xb432v-change-sn.jpg" alt="XB432V procedure for changing GPON SN" caption="XB432V procedure for changing GPON SN" />

## Setting ONU GPON PLOAM password

This can be easily done via the Web UI from the same "Rete -> Impostazioni GPON" page. The password field is already editable.


# Miscellaneous Links

- [User manual](https://www.windtre.it/Document/manuali/modem/Manuale_XB432v-ITWIND3-1-0_UG_IT.pdf.docview.pdf)
- [TP-Link XB432V GPL Source Code](https://static.tp-link.com/upload/gpl-code/2026/202606/20260602/XB432v_GPL.tar.gz)
- [TP-Link XB432V Firmware](https://static.tp-link.com/upload/firmware/2026/202604/20260408/XB432v_1.0_WI_20250919.zip)
- [TP-Link Web Emulator](https://emulator.tp-link.com/XB432v(ITWIND3)1.0/index.htm)
