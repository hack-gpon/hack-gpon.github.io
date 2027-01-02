---
title: Turris
has_children: false
---

# Hardware Specifications

|          | Omnia         | Mox                                 |
| -------- | ------------- | ----------------------------------- |
| Vendor   | Turris        | Turris                              |
| Model    | Omnia         | Mox                                 |
| SFP      | 1 SFP 2.5 GbE | 1 SFP 2.5 GbE (need Mox D)          |
| Ethernet | 5 GbE         | 1 + (4 × #Mox B) + (8 × #Mox E) GbE |
| XGMII    | No            | No                                  |
| HSGMII   | ✅            | ✅                                  |
| SGMII    | ✅            | ✅                                  |
| Type     | Router        | Router                              |
| Open source firmware | [OpenWrt](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=mvebu%2Fcortexa9&id=cznic_turris-omnia) | [OpenWrt](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=mvebu%2Fcortexa53&id=cznic_turris-mox) |

<OntDrawing name="turris-omnia" />

# Wi-Fi

| Model               | Band    | Standard           | MIMO | Max PHY rate | Chipset                  |
| ------------------- | ------- | ------------------ | ---- | ------------ | ------------------------ |
| Omnia (2020)        | 2.4 GHz | Wi-Fi 4 (802.11n)  | 2x2  | 300 Mbps     | Qualcomm Atheros AR9287  |
| Omnia (2020)        | 5 GHz   | Wi-Fi 5 (802.11ac) | 3x3  | 1300 Mbps    | Qualcomm Atheros QCA9880 |
| Omnia Wi-Fi 6       | 2.4 GHz | Wi-Fi 4 (802.11n)  | 2x2  | 300 Mbps     |                          |
| Omnia Wi-Fi 6       | 5 GHz   | Wi-Fi 6 (802.11ax) | 4x4  | 2402 Mbps    | MediaTek MT7915          |
| Mox, SDIO add-on    | 2.4 GHz | Wi-Fi 4 (802.11n)  | 2x2  | 300 Mbps     | Marvell 88W8997          |
| Mox, SDIO add-on    | 5 GHz   | Wi-Fi 5 (802.11ac) | 2x2  | 867 Mbps     | Marvell 88W8997          |
| Mox, mPCIe add-on   | 2.4 GHz | Wi-Fi 4 (802.11n)  | 3x3  | 450 Mbps     | Qualcomm Atheros QCA9880 |
| Mox, mPCIe add-on   | 5 GHz   | Wi-Fi 5 (802.11ac) | 3x3  | 1300 Mbps    | Qualcomm Atheros QCA9880 |
| Mox, Wi-Fi 6 add-on | 2.4 GHz | Wi-Fi 6 (802.11ax) | 2x2  | 574 Mbps     | MediaTek MT7915DAN       |
| Mox, Wi-Fi 6 add-on | 5 GHz   | Wi-Fi 6 (802.11ax) | 2x2  | 1201 Mbps    | MediaTek MT7915DAN       |

The Wi-Fi cards are replaceable. The Mox SDIO and mPCIe (Wi-Fi 5) add-ons work on one band at a time. The Wi-Fi 6 add-on (AsiaRF AW7915-NPD, 1800 Mbps) is DBDC: it works on both bands at the same time. Sources: [Omnia](https://docs.turris.cz/hw/omnia/omnia/), [Omnia Wi-Fi 6](https://secure.nic.cz/files/Turris-web/Omnia/Omnia_wifi6_datasheet_EN.pdf), [Mox](https://docs.turris.cz/hw/mox/addons/).


As the [Turris Forum](https://forum.turris.cz/t/ma5671a-sfp-issues-on-turris-os-5-0-3/13443) reports, the following SFPs are known to work:
- Huawei MA5671A (Original Firmware)
- Nokia Alcatel G-010S-A (2.5 Gbps)
- ODI ZTE DFP-34G-2C2 (1 Gbps)
- ODI Realtek DFP-34G-2C2
- ODI Realtek DFP-34X-2C2
- Technicolor AFM0002 (1 Gbps)
- HALNy HL-GSFP[^2min]
- Zisa OP151S[^2min]
- Zyxel PMG3000-D20B[^2min]

In ONTs that expose the serial port on SFP it must be activated, otherwise the Turris sees a TX Fault.


<hr>

[^2min]: Turris doesnt recognize it and doesn't change to SFP interface cold boot issue you need to wait 2 min and the reboot Turris.

