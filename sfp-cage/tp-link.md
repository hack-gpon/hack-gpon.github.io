---
title: TP-Link 
has_children: false
---


# Hardware Specifications

|          | TL-XDR5480       | TL-ER2260T | VX830V                                        | VX800v                       | VB430V                                 |
| -------- | ---------------- | ---------- | --------------------------------------------- | ---------------------------- | -------------------------------------- |
| Vendor   | TP-Link          | TP-Link    | TP-Link                                       | TP-Link                      | TP-Link                                |
| Model    | TL-XDR5480       | TL-ER2260T | VX830V                                        | VX800v                       | VB430V                                 |
| SoC      | Qualcomm IPQ5018 |            | MediaTek MT7986A, EcoNet EN7516 (DSL, FXS)    |                              |                                        |
| SFP      | 1 SFP 2.5        | 2 SFP+     | 1 SFP 2.5 [^xor]                              | 1 SFP 2.5                    | 1 SFP 2.5                              |
| Ethernet | 4 2.5GbE         | 4 GbE      | 1 2.5GbE WAN [^xor], 1 2.5GbE LAN, 2 1GbE LAN | 1 2.5GbE WAN/LAN, 2 1GbE LAN | 1 2.5GbE WAN, 1 2.5GbE LAN, 2 1GbE LAN |
| DSL      |                  |            | xDSL                                          | VDSL2, G.fast                | VDSL2                                  |
| XGMII    | No               | ✅          | No                                            | No                           | No                                     |
| HSGMII   | ✅                | ✅          | ✅                                             | ✅                            | ✅                                      |
| SGMII    | ✅                | ✅          |                                               |                              |                                        |
| Type     | Router           | VPN Router | Router                                        | Router                       | Router                                 |

<div class="device-row">
<OntDrawing name="tp-link-vx830v" />
<OntDrawing name="tp-link-vx800v" />
<OntDrawing name="tp-link-vb430v" />
</div>

On the VX800v the SFP port and the 2.5GbE WAN/LAN port are independent: they can be used at the same time.

# Wi-Fi

| Model        | Band    | Standard           | MIMO | Max PHY rate | Chipset          |
| ------------ | ------- | ------------------ | ---- | ------------ | ---------------- |
| TL-XDR5480   | 2.4 GHz | Wi-Fi 6 (802.11ax) | 2x2  | 574 Mbps     | Qualcomm IPQ5018 |
| TL-XDR5480   | 5 GHz   | Wi-Fi 6 (802.11ax) | 4x4  | 4804 Mbps    | Qualcomm QCN9074 |
| VX830V       | 2.4 GHz | Wi-Fi 6 (802.11ax) | 4x4  | 1148 Mbps    | MediaTek MT7986A |
| VX830V       | 5 GHz   | Wi-Fi 6 (802.11ax) | 4x4  | 4804 Mbps    | MediaTek MT7986A |
| VX800v       | 2.4 GHz | Wi-Fi 6 (802.11ax) | 4x4  | 1148 Mbps    |                  |
| VX800v       | 5 GHz   | Wi-Fi 6 (802.11ax) | 4x4  | 4804 Mbps    |                  |
| VB430V       | 2.4 GHz | Wi-Fi 7 (802.11be) | 4x4  | 1376 Mbps    |                  |
| VB430V       | 5 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 5760 Mbps    |                  |
| Archer GE800 | 2.4 GHz | Wi-Fi 7 (802.11be) | 4x4  | 1376 Mbps    |                  |
| Archer GE800 | 5 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 5760 Mbps    |                  |
| Archer GE800 | 6 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 11520 Mbps   |                  |
| Archer BE800 | 2.4 GHz | Wi-Fi 7 (802.11be) | 4x4  | 1376 Mbps    |                  |
| Archer BE800 | 5 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 5760 Mbps    |                  |
| Archer BE800 | 6 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 11520 Mbps   |                  |
| Archer BE900 | 2.4 GHz | Wi-Fi 7 (802.11be) | 4x4  | 1376 Mbps    |                  |
| Archer BE900 | 5 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 5760 Mbps    |                  |
| Archer BE900 | 5 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 5760 Mbps    |                  |
| Archer BE900 | 6 GHz   | Wi-Fi 7 (802.11be) | 4x4  | 11520 Mbps   |                  |

Sources: [TL-XDR5480 teardown](https://www.acwifi.net/14090.html), [VX830V on OpenWrt](https://openwrt.org/inbox/toh/tp-link/vx830v_v1), [VX800v](https://www.tp-link.com/fi/service-provider/vdsl/vx800v/), [VB430V](https://www.tp-link.com/it/home-networking/dsl-modem-router/vb430v/), [GE800](https://www.tp-link.com/us/home-networking/wifi-router/archer-ge800/), [BE800](https://www.tp-link.com/us/home-networking/wifi-router/archer-be800/), [BE900](https://www.tp-link.com/us/home-networking/wifi-router/archer-be900/).

The similar [XX800V](/router/tp_link_xx800v) and [XB432V](/router/tp_link_xb432v) have an integrated GPON ONT and no SFP port.


With the Realtek RTL960x based sticks the 2.5G link works on the TL-XDR5480 with the ODI DFP-34X-2C2 `220304` firmware, and on the TL-ER2260T with `LAN_SDS_MODE` set to `4` (HiSGMII PHY)[^rtl960x_25g].

# Archer GE800, BE800 and BE900

The 2.5G mode on the SFP port of these routers is available only on debug firmwares[^rtl960x_tplink]. The BE800 and BE900 are End Of Life and can't be downgraded to the debug firmware anymore, while the GE800 with the firmware `1.1.5` or older can use the [debug firmware](https://github.com/Anime4000/RTL960x/tree/main/Firmware_Router/TP-Link/Archer%20GE800).

On the GE800 set up the internet with the stick at 1 Gbps first, then open `http://192.168.0.1/webpages/debug.html` and enter:

```
combo_debug stop
combo_debug set plus
combo_debug ipg_set combo10g 1_192bit
```

`combo_debug ipg_set combo10g 1` goes back to 1 Gbps. The setting is lost at every reboot.

On the hosts that detect the 2.5G modules from the EEPROM (e.g. Linux `sfp-bus.c`), the stick must report the transceiver code `00h` at the offset `06h` and the nominal bit rate `1Fh` (2500 Mbps) at the offset `0Ch`, see [SFP standard](/sfp-standard).

- [2.5Gb Compatibility](https://github.com/Anime4000/RTL960x/blob/main/Docs/2.5Gb.md)

[^rtl960x_25g]: *2.5Gb Compatibility*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/blob/main/Docs/2.5Gb.md
[^rtl960x_tplink]: *TP-Link Archer GE800*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/tree/main/Firmware_Router/TP-Link/Archer%20GE800
[^xor]: The WAN RJ45 and the SFP are in XOR, i.e. either one or the other is usable.
