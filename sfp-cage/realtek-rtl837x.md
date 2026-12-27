---
title: Realtek RTL8372/RTL8373 switches
has_children: false
redirect_from: /rtl837x-switches
---

# Hardware Specifications

Many 2.5G switches with SFP+ ports, sold under a lot of different brands, are built on the same Realtek SoCs, and often on
the same boards.

|          | 4 + 2 ports | 5 + 1 ports                     | 8 + 1 ports |
| -------- | ----------- | ------------------------------- | ----------- |
| Vendor   | Various     | Various                         | Various     |
| SoC      | RTL8372     | RTL8372                         | RTL8373     |
| SFP      | 2 SFP+      | 1 SFP+                          | 1 SFP+      |
| Ethernet | 4 2.5GbE    | 5 2.5GbE, or 4 2.5GbE + 1 10GbE | 8 2.5GbE    |
| XGMII    | ✅          | ✅                              | ✅          |
| HSGMII   | ✅          | ✅                              | ✅          |
| SGMII    | ✅          | ✅                              | ✅          |
| Type     | Switch      | Switch                          | Switch      |
| Open source firmware | [RTLPlayground](https://github.com/RTLPlayground/firmware) | [RTLPlayground](https://github.com/RTLPlayground/firmware) | [RTLPlayground](https://github.com/RTLPlayground/firmware) |

All the SFP+ ports support modules at 1, 2.5 and 10 Gbps[^sfp].

# Models

These are the devices with at least one SFP+ port known to the [RTLPlayground](https://github.com/RTLPlayground/firmware)
project[^devices], an open source firmware for these switches. `Managed` refers to the original firmware. The same model
can be sold with different boards: check the name printed on the PCB before flashing anything.

| Brand        | Model                             | SoC     | SFP    | Ethernet          | Managed | PCB |
| ------------ | --------------------------------- | ------- | ------ | ----------------- | ------- | --- |
| Ampcom       | WAM902-SWTG018AS                  | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [PCB-SWTG018AS-A V2.0.1\_19649](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-A-V2.0.1_19649.md) |
| Ampcom       | WAMJHJ-8125MNG                    | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG018AS-A V2.0.1\_19649](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-A-V2.0.1_19649.md) |
| Binardat     | 2G06-04210GSM                     | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-SWTG024AS-A-2.0.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/20240111.md) |
| Davuaz       | Da-K6501W                         | RTL8372 | 1 SFP+ | 5 2.5GbE          | No      | [PCB-K0501W-V2.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0501W-V2.0.md) |
| DOTX         | DX-1009N                          | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [PCB-SWTG118AS-V1.0-11430](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG118AS-V1.0-11430.md) |
| FOXNEO       | FNS-1200                          | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-K0402W-V3.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0402W-V3.0.md) |
| FOXNEO       | FNS-1200P                         | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-K0402W-U13-V2.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0402W-U13-V2.0.md) |
| Goalake      | IG108                             | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [PB-2132](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PB-2132.md) |
| Goalake      | IG204                             | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PB-2131](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PB-2131.md) |
| GoodTop      | GT-ST018M                         | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG018AS-A V2.0.1\_19649](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-A-V2.0.1_19649.md) |
| GoodTop      | GT-ST024M                         | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [PCB-SWTG024AS-A V2.0.1\_19650](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-A-V2.0.1_19650.md) |
| Guangnianwei | 7018-2.5G                         | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [F7008-2.5GPOE-V1.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/F7008-2.5GPOE-V1.2.md) |
| Hasivo       | S1100P-8GT-1SX-S                  | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [S1100P-8GT-1SX-73N-S-V1.01](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S1100P-8GT-1SX-73N-S-V1.01.md) |
| Hasivo       | S1100WP-8GT-1SX-SE                | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [S1100W-8GT-1SX\_SE-V1.05](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S1100W-8GT-1SX_SE_V1.05.md) |
| Hasivo       | S600W-4GT-1SX-1XGT [^unverified]  | RTL8372 | 1 SFP+ | 4 2.5GbE, 1 10GbE | Yes     | [S600P-4G-1XTG-1SX V1.02](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S600P-4G-1XTG-1SX_V1.02.md) |
| Hasivo       | S600WP-4GT-1SX-1XGT [^unverified] | RTL8372 | 1 SFP+ | 4 2.5GbE, 1 10GbE | Yes     | [S600P-4G-1XTG-1SX V1.02](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S600P-4G-1XTG-1SX_V1.02.md) |
| Hisource     | Hi-K0402WS                        | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-K0402W-V2.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0402W-V2.0.md), [PCB-K0402W-V3.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0402W-V3.0.md) |
| Hisource     | Hi-K0801WS                        | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [PCB-K0801W-V2.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0801W-V2.0.md) |
| Hongyavision | HYWS-SGT0204S                     | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [2G5F4\_10G2\_V1.01](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2G5F4_10G2_V1.01.md) |
| Hongyavision | LG-SG5T1                          | RTL8372 | 1 SFP+ | 5 2.5GbE          | No      | [PCB-SWTG024AS-V2.0\_16895](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.0_16895.md) |
| Hongyavision | LG-SG5T1 (WEB)                    | RTL8372 | 1 SFP+ | 5 2.5GbE          | Yes     | [PCB-SWTG024AS-A-V2.0.1\_19650](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-A-V2.0.1_19650.md) |
| Horaco       | HC-SWTG124AS                      | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [PCB-SWTG024AS-A-V2.0.1\_19650](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-A-V2.0.1_19650.md) |
| Horaco       | HC-SWTG218AS                      | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG018AS-A V2.0.1\_19649](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-A-V2.0.1_19649.md) |
| Horaco       | HC-SWTGW215AS                     | RTL8372 | 1 SFP+ | 5 2.5GbE          | Yes     | [SWTG024AS-A-V2.0.1\_19650\_5C\_1SFP](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-A-V2.0.1_19650.md) |
| Horaco       | HC-SWTGW218AS                     | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG018AS-A V2.0.1\_19649](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-A-V2.0.1_19649.md), [SWTG118AS-V2.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG118AS-V2.0-16029.md) |
| Horaco       | ZX-AFGW-SWTG218ANS-150            | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-AFG-SWTG118ANS-V1.2-17459](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-AFG-SWTG118ANS-V1.2-17459.md) |
| Horaco       | ZX-SG4T2                          | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [SWTG024AS-A-V2.0.1\_19650\_4C\_2SFP](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-A-V2.0.1_19650.md) |
| Horaco       | ZX-SWTG015AS                      | RTL8372 | 1 SFP+ | 5 2.5GbE          |         | [PCB-SWTG115AS-V1.0-11639](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG115AS-V1.0-11639.md) |
| Horaco       | ZX-SWTG124AS                      | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [PCB-SWTG024AS-V2.0-17452](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.0-17452.md) |
| Horaco       | ZX-SWTGW218AS                     | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG118AS-V2.1-17462](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG118AS-V2.1-17462.md) |
| Horaco       | ZX310S-4T2XH                      | RTL8372 | 1 SFP+ | 4 2.5GbE, 1 10GbE | Yes     | [PCB-SL310S-4T1T1X-V1.0.1-24107](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SL310S-4T1T1X-V1.0.1-24107.md) |
| keepLINK     | KP-9000-6XH-X                     | RTL8372 | 1 SFP+ | 5 2.5GbE          |         |  |
| keepLINK     | KP-9000-6XH-X2                    | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [2M-PCB43-V1.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB43-V1.2.md), [2M-PCB43-V2.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB43-V2.1.md) |
| keepLINK     | KP-9000-6XHML-X2                  | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [2M-PCB43-V1.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB43-V1.2.md), [2M-PCB43-V2.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB43-V2.1.md) |
| keepLINK     | KP-9000-9XH-X                     | RTL8373 | 1 SFP+ | 8 2.5GbE          |         |  |
| keepLINK     | KP-9000-9XHML-X                   | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [2M-PCB23-V2.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB23-V2.2.md), [2M-PCB23-V3.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB23-V3.1.md), [2M-PCB23-V3.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB23-V3.2.md) |
| keepLINK     | KP-9000-9XHP-X                    | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [2M-PCB51-ML-V1.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB51-ML-V1.1.md) |
| keepLINK     | KP-9000-9XHPML-X                  | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [2M-PCB51-ML-V1.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB51-ML-V1.1.md), [2M-PCB51-ML-V1.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB51-ML-V1.2.md) |
| KuWfi        | KuWFi-HG0801XG-P                  | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [HG0801XG\_V1\_1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/HG0801XG-V1.1.md) |
| Lianguo      | HYWS-SGT0108S                     | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [2G5F\_20G\_V1.01](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2G5F_20G_V1.01.md) |
| Lianguo      | SWTG024AS                         | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-SWTG024AS-V2.0-17452](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.0-17452.md) |
| Lianguo      | ZX-SWTGW215AS                     | RTL8372 | 1 SFP+ | 5 2.5GbE          | Yes     | [PCB-SWTG115AS-V2.0 / PCB-SWTG115AS-V2.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG115AS-V2.0-16030.md) |
| MokerLink    | 2G040210GSM                       | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [2M-PCB43-V1.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB43-V1.1.md) |
| MokerLink    | 2G04210GSMX                       | RTL8372 | 1 SFP+ | 4 2.5GbE, 1 10GbE | Yes     | [S600P-4G-1XTG-1SX V1.02](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S600P-4G-1XTG-1SX_V1.02.md) |
| MokerLink    | 2G05110GS                         | RTL8372 | 1 SFP+ | 5 2.5GbE          |         |  |
| MokerLink    | 2G08110GSN                        | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [PCB-SWTG018AS-A V2.0.1\_19649](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-A-V2.0.1_19649.md) |
| MokerLink    | POE-2G04210GSMX [^unverified]     | RTL8372 | 1 SFP+ | 4 2.5GbE, 1 10GbE | Yes     | [S600P-4G-1XTG-1SX V1.02](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S600P-4G-1XTG-1SX_V1.02.md) |
| MokerLink    | POE-2G080110GS                    | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [2M-PCB51-ML-V1.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/2M-PCB51-ML-V1.1.md) |
| MokerLink    | ZX-SWTGW218AS                     | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG118AS-V2.0-16029](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG118AS-V2.0-16029.md) |
| Netcore      | GS9                               | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [PB-2132](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PB-2132.md), [PB-2122](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PB-2122.md) |
| Nicgiga      | S25-0402-N                        | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [SR-S25G2206F-N-V1.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/SR-S25G2206F-N-V1.2.md) |
| ONT          | ONT-S207CW-62TS-SE                | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-SWTG024AS-A-2.0.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/20240111.md) |
| POEPlus      | S604GTP-2SX-SL                    | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [RTL-4GT-2S+ V1.04](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/RTL-4GT-2S%2B_V1.04.md) |
| RealHD       | PSW8-25MG                         | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-AFGW SWTG218ANS V2.0.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-AFGW-SWTG218ANS_V2.0.2_23308.md) |
| Ruiying      | RY-4GT-2SX                        | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [FG-4GT-2SX\_V2.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/FG-4GT-2SX_V2.0.md) |
| Ruiying      | RY-8GT-1SX                        | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [FG-8GT-1SX](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/FG-8GT-1SX.md) |
| SICSOLINK    | SL-G0402F                         | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-K0402W-V3.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0402W-V3.0.md) |
| Sirivision   | SR-S25G2109F                      | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [S25G1109FP V1.3](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S25G1109FP_V1.3.md) |
| Sirivision   | SR-S25G2206F                      | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [SR-S25G2206F-N-V1.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/SR-S25G2206F-N-V1.2.md) |
| Sodola       | SGT0108S                          | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [25GF\_10G\_V1.03](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/25GF_10G_V1.03.md) |
| Sodola       | SL-SWTG124AS-D                    | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [PCB-SWTG024AS-V2.0-17452](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.0-17452.md) |
| Sodola       | SL-SWTGW0108P                     | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [S1100W-8GT-1SX\_73N V1.04](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S1100W-8GT-1SX_73N_V1.04.md) |
| Sodola       | SL-SWTGW215AS-D                   | RTL8372 | 1 SFP+ | 5 2.5GbE          | Yes     | [SWTG115AS-V2.1-17443](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG115AS-V2.1-17443.md) |
| Sodola       | SL902-SWTG018AS                   | RTL8373 | 1 SFP+ | 8 2.5GbE          | No      | [PCB-SWTG018AS-V2.1.0\_19030](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-V2.1.0_19030.md) |
| Sodola       | SL902-SWTG024AS                   | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [PCB-SWTG024AS-V2.1.0\_19023](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.1.0_19023.md) |
| Sodola       | SL902-SWTGW124AS                  | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [PCB-SWTG024AS-V2.1.1\_19023](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.1.1_19023.md) |
| Sodola       | SL902-SWTGW215AS                  | RTL8372 | 1 SFP+ | 5 2.5GbE          | Yes     | [PCB-SWTG024AS-V2.1.0\_19023](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.1.0_19023.md) |
| Sodola       | SL902-SWTGW218AS                  | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG018AS-V2.1.0\_19030](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-V2.1.0_19030.md) |
| Steamemo     | IG204-V1                          | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PB-2131](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PB-2131.md) |
| TRENDnet     | TEG-S562                          | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [270-NB1-MS206B004A1\_REV.A1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/270-NB1-MS206B004A1_REV.A1.md) |
| Vimin        | S250402-N                         | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [SR-S25G2206F-N-V1.2](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/SR-S25G2206F-N-V1.2.md) |
| Xiaomi       | SW-106T-A                         | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [MD09HT V30](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/MD09HT_V30.md) |
| XikeStor     | SKS3200-4E2X                      | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [PCB-SWTG024AS-V2.1.0\_19023](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.1.0_19023.md) |
| XikeStor     | SKS3200-8E1X                      | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG018AS-V2.1.0\_19030](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-V2.1.0_19030.md) |
| XikeStor     | SKS3200M-4GPY2XF                  | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [PCB-SWTG024AS-V2.0-17452](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V2.0-17452.md) |
| XikeStor     | SKS3200M-8GPY1XF                  | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [SWTG118AS-V2.1-17462](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG118AS-V2.1-17462.md) |
| YuanLey      | YS25-0402                         | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-K0402W-V1.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0402W-V1.0.md), [PCB-K0402W-V3.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0402W-V3.0.md) |
| YuanLey      | YS25-0402M                        | RTL8372 | 2 SFP+ | 4 2.5GbE          | Yes     | [SIRIVISION\_S25G2206FP\_V1\_1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/S25G2206FP_V1.1.md) |
| YuLinca      | 2G09110GSMN                       | RTL8373 | 1 SFP+ | 8 2.5GbE          | Yes     | [PCB-SWTG018AS-A V2.0.1\_19649](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG018AS-A-V2.0.1_19649.md) |
| ZoeRax       | HG0402XG                          | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [HG0402XG\_V1.1](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/HG0402XG_V1.1.md) |
| Ztyuav       | Z-QWYT0402                        | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-K0402W-V3.0](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-K0402W-V3.0.md) |
| ZX           | SWTG024AS                         | RTL8372 | 2 SFP+ | 4 2.5GbE          | No      | [PCB-SWTG024AS-V1.0-16584](https://github.com/RTLPlayground/firmware/blob/main/doc/devices/PCB-SWTG024AS-V1.0-16584.md) |

There are also unmanaged 16-port switches with 2 SFP+ ports, built with 4 independent RTL8372, such as the
[GigaPlus GP-S25-1602](https://www.servethehome.com/gigaplus-gp-s25-1602-review-a-cheap-16-port-2-5gbe-and-2-port-10g-switch/)
and the Vimin VM-S251602P. RTLPlayground does not provide a central control for them[^devices].

# RTLPlayground

It gives a web interface, VLANs, port mirroring and link aggregation also to the unmanaged switches. The CLI and the web interface show
the data of the SFP modules, with temperature and optical power.

Before you install it, save the original flash with a SOIC clip: it is the way back if something goes wrong.

# SFP port speed

RTLPlayground chooses the speed of the port from the nominal bit rate in the EEPROM of the module (byte 12): 1000BASE-X, 2500BASE-X or
10GBASE-R[^sfp_c]. A stick that declares 1.25 Gbps in its EEPROM is then used at 1 Gbps, even if it can work at 2.5 Gbps. In
this case force the speed from the serial console, e.g. for the SFP+ port of an 8 + 1 switch, the number 9:

```console
> sfp 9 2g5
```

The accepted values are `1g`, `2g5`, `10g` and `auto`. The `sfp` command without parameters shows the modules inserted, with
their bit rate.

[^sfp]: *SFP+ Slots*, RTLPlayground https://github.com/RTLPlayground/firmware/blob/main/doc/sfp.md
[^sfp_c]: *sfp.c*, RTLPlayground https://github.com/RTLPlayground/firmware/blob/main/sfp.c
[^devices]: *Supported Hardware*, RTLPlayground https://github.com/RTLPlayground/firmware/blob/main/doc/supported_devices.md
[^unverified]: Listed as unverified by RTLPlayground.
