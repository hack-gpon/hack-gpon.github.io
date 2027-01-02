---
title: TP-Link XX800V 
has_children: false
parent: TP-Link
pon: GPON, EPON
---

# Hardware Specifications

|                 |                                                          |
| --------------- | -------------------------------------------------------- |
| Vendor/Brand    | TP-Link                                                  |
| Model           | XX800V                                                   |
| ODM             |                                                          |
| CPU             | [Broadcom BCM6856](/chipset-broadcom) (Cortex-A53 quad-core, ARMv8 64-bit) |
| CPU Clock       |                                                          |
| Chipset         | [Broadcom BCM6856](/chipset-broadcom)            |
| Flash           | NAND (256KB block) + eMMC                                |
| RAM             |                                                          |
| System          | Broadcom SDK 5.04L                                      |
| Bootloader      | U-Boot 2019.07                                           |
| Kernel          | Linux 4.19                                               |
| Ethernet        | 3 1GbE LAN, 1 2.5GbE WAN                               |
| USB             | USB 2.0 + USB 3.0                                       |
| Optics          | SC/APC                                                   |
| IP address      | 192.168.1.1                                              |
| Web Gui         | ✅                                                       |
| SSH             |                                                          |
| Telnet          |                                                          |
| Serial          | Only RX                                                  |
| Serial baud     | 115200                                                   |
| Serial encoding | 8-N-1                                                    |
| Form Factor     | CPE with ONT                                             |

<OntDrawing name="tp-link-xx800v" />

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset  |
| ------- | ------------------ | ---- | ------------ | -------- |
| 2.4 GHz | Wi-Fi 6 (802.11ax) | 4x4  | 1148 Mbps    | Broadcom |
| 5 GHz   | Wi-Fi 6 (802.11ax) | 4x4  | 4804 Mbps    | Broadcom |

Source: [TP-Link datasheet](https://manuals.plus/m/4f59727ddc9588b36f378c8a77960ba6b8c9c4dd1f9d496e2b82d92dac0990c2).

The XX800V is a GPON router provided by WINDTRE (Italian ISP). It is based on the Broadcom BCM6856 PON SoC with quad-core Cortex-A53 processor. The SDK configuration also enables EPON (with 10G support) and VoIP.

# GPL Source Code

The GPL source code is available at [TP-Link GPL Code Center](https://www.tp-link.com/it/support/download/xx800v/#GPL-Code).

The source reveals the following software stack:
- **Target board**: `96856GWOV` (Broadcom BCM6856 reference platform)
- **Chip**: `BRCM_6856` rev A0
- **Architecture**: AArch64 kernel, ARM 32-bit userspace (multilib)
- **Kernel**: Linux 4.19 with preemptible configuration
- **Bootloader**: U-Boot 2019.07 with Secure Boot (GEN3), ARM Trusted Firmware
- **Root filesystem**: NAND (UBIFS) + eMMC (EXT4/SquashFS)
- **GPON**: HGU mode with OMCI, NGPON support, 128 GEM ports
- **EPON**: HGU mode with 10G support, CTC OAM
- **PON WAN type**: auto-detect (GPON/EPON)
- **WiFi**: Broadcom DHD (dongle host driver) via PCIe, hostapd, WPS, WBD (Wi-Fi Blanket)
- **VoIP**: EPTAPP voice application with multi-country locale support
- **Datapath**: Broadcom Runner Data Path API (RDPA) with flow acceleration (16384 unicast flows)
- **Management**: TR-069 (with SSL), HTTP, Telnet, SSH, UPnP, DLNA (enabled in the build configuration: Telnet and SSH access on the retail firmware is not confirmed)
- **Network**: IPv6, PPP, VLAN, GRE tunnel, multicast proxy, ebtables, iptables

## Key kernel command line

```
console=ttyS0,115200 earlyprintk debug irqaffinity=0
```

# GPON/OMCI settings

## Setting ONU GPON Serial Number

In the "Rete -> Impostazioni GPON" page, GPON SN field is disabled and not editable. It can be enabled via the browser’s developer console by editing the HTML code and setting HTML `disabled` attribute to `enabled`.

<ImageFigure file="tp-link/xb432v-change-sn.jpg" alt="XB432V procedure for changing GPON SN" caption="XB432V procedure for changing GPON SN" />

## Setting ONU GPON PLOAM password

This can be easily done via the Web UI from the same "Rete -> Impostazioni GPON" page. The password field is already editable.


# Miscellaneous Links

- [User manual](https://www.windtre.it/Document/manuali/modem/XX800v-ITWIND3_UG_REV1-0-0_Italian.pdf.docview.pdf)
- [TP-Link XX800V GPL Source Code](https://static.tp-link.com/upload/gpl-code/2026/202607/20260717/XX800v_ITWIND3_GPL.tar.gz)
- [TP-Link XX800V Firmware](https://static.tp-link.com/upload/firmware/2026/202604/20260408/XX800v_1.0_WI_20231031.zip)
