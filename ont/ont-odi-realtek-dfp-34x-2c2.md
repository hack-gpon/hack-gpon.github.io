---
title: ODI Realtek DFP-34X-2C2 
description: New model 2022 - v05
has_children: false
alias: ODI DFP-34G-2C2, ODI DFP-34X-2C3, ODI DFP-34G-2C3, ODI DFP-34X-2IY3, HSGQ XPON stick, Luleey LL-XS2510
parent: HSGQ (formerly ODI)
sdk: Realtek Luna SDK 1.9
redirect_from: /ont-luna-sdk-useful-commands, /luna-sdk-userful-commands, /ont-dfp-34x-2c2, /ont-odi-dfp-34x-2c2, /ont-odi-dfp-34x-c2c
uni: PPTP, VEIP
pon: GPON, EPON
epon: 1/1
kernel: 2.6.30.9
---

# Hardware Specifications

|              |                                   |
| ------------ | --------------------------------- |
| Vendor/Brand | ODI                               |
| Model        | DFP-34X-2C2, DFP-34G-2C2, DFP-34X-2C3, DFP-34G-2C3, DFP-34X-2IY3 |
| Chipset      | [Realtek RTL9601D](/chipset-realtek-rtl960x) |
| Flash        | 8 MB                              |
| RAM          | 32 MB / 64 MB                     |
| System       | Linux 2.6.30.9 (Luna SDK 1.9)              |
| SFP interfaces | HSGMII                                  |
| Optics       | SC/UPC or SC/APC (depends on the variant) |
| IP address   | 192.168.1.1                       |
| Web Gui      | ✅ user `admin`, password `admin` |
| SSH          | ✅ user `admin`, password `admin` |
| Telnet       | ✅ user `admin`, password `admin` (on newer HSGQ firmwares where SSH is disabled) |
| Serial       |                                   |
| Form Factor  | miniONT SFP                       |

::: info Note
SSH uses an outdated set of algorithms/ciphers, you can connect using the following command:
:::

```shell
ssh -oKexAlgorithms=+diffie-hellman-group1-sha1 -oCiphers=+3des-cbc -o HostKeyAlgorithms=ssh-rsa admin@192.168.1.1
```

<SfpDrawing name="odi-dfp-34x-2c2" />
<ImageFigure file="realtek-dfp-34x-2c2.jpg" alt="ODI Realtek DFP-34X-2C2" caption="ODI Realtek DFP-34X-2C2" />
<ImageFigure file="realtek-dfp-34g-2c2.jpg" alt="ODI Realtek DFP-34G-2C2" caption="ODI Realtek DFP-34G-2C2" />
<ImageFigure file="realtek-dfp-34x-2c2-side.jpg" alt="ODI Realtek DFP-34X-2C2 side" caption="ODI Realtek DFP-34X-2C2 side" />
::: info Note
The Realtek based DFP-34X-xx and DFP-34G-xx sticks (2C2, 2C3, 2IY3) are the same hardware, and run the same firmwares: they differ in the optical connector (SC/UPC or SC/APC), the board revision and the amount of RAM (32 MB or 64 MB). This page also covers the former ODI Realtek DFP-34G-2C2 page.
:::


::: warning
The ODI DFP-34X-2C2 and DFP-34G-2C2 have been sold with two different chipsets with the same name: this page is about the Realtek RTL9601D one, the firmwares are not compatible with the [ZTE based one](/ont-odi-zte-dfp-34g-2c2).
:::

<!--@partial: ./_partials/ont-realtek-rtl9601d-architecture.md-->

## Default credentials

Besides `admin`/`admin`, the firmware has some system users[^rtl960x_reset]: `adsl`/`realtek`, `user`/`user` (changed with `flash set USER_PASSWORD`) and `administrator`/`Stel$864` (changed with `flash set E8BDUSER_PASSWORD`).

## Default values

| Variable         | Value                   |
| ---------------- | ----------------------- |
| `GPON_SN`        | `XPON1234ABCD`          |
| `PON_VENDOR_ID`  | `HSGQ`                  |
| `GPON_ONU_MODEL` | `DFP-34X-2C2`           |
| `HW_HWVER`       | `V2.0`                  |
| `OMCI_SW_VER1`   | `V1.0-220923`           |
| `OMCI_SW_VER2`   | `V1.0-220304`           |
| `OMCC_VER`       | `128`                   |
| `OMCI_OLT_MODE`  | `0`                     |
| `OMCI_FAKE_OK`   | `1`                     |
| `OMCI_TM_OPT`    | `2`                     |
| `OMCI_CUSTOM_ME` | `65536`                 |
| `LAN_SDS_MODE`   | `3` (SGMII MAC)         |

The defaults of the other ONTs that can be useful to clone are in the [configuration table](https://github.com/Anime4000/RTL960x/blob/main/Docs/FlashSetTable.md) and in the [list of stock ONUs](https://github.com/Anime4000/RTL960x/blob/main/Docs/Stock_ONU.md) of the RTL960x repository.

## List of software versions
- V1.1.4-250620 (HGU, HSGQ-XPON-Stick, Telnet enabled, SSH disabled)
- V1.0-221209 (hybrid, HSGQ)
- V1.0-220923 (by @lanseyujie, also modded by @stich86)
- V1.0-220916 (hybrid by @lanseyujie)
- V1.0-220817
- V1.0-220530 (hybrid by @stich86)
- V1.0-220414 (vlan working)
- V1.0-220304
- V1.0-210702

## Firmware

<FirmwareList />

## List of firmwares and files
- [Firmware repository by Anime4000](https://github.com/Anime4000/RTL960x/tree/main/Firmware/DFP-34X-2C2)

The firmwares are either SFU (bridge only) or HGU/IGD (the stick reports itself as a router to the OLT, and can also be used as a router)[^rtl960x_odi_fw]:

| Firmware                         | Type | 4-port emulation | Notes                                                                                                         |
| -------------------------------- | ---- | ---------------- | ------------------------------------------------------------------------------------------------------------- |
| `M110_sfp_ODI_210702.tar`        | HGU  | ❌               | `DEVICE_TYPE` is `1` (router) by default                                                                      |
| `M110_sfp_ODI_220304.tar`        | SFU  | ✅               | Introduces the `MAC_KEY`                                                                                      |
| `M114_sfp_ODI_Vlan_220414.tar`   | SFU  | ✅               |                                                                                                               |
| `M114_sfp_ODI_hybrid_220527.tar` | HGU  | ❌               |                                                                                                               |
| `M110_sfp_ODI_220817.tar`        | SFU  | ✅               | Includes the `fix_speed.sh`, `fix_sw_ver.sh` and `fix_vlan_tag.sh` scripts                                    |
| `M114_sfp_ODI_hybrid_220916.tar` | HGU  | ❌               | Provided by [@lanseyujie](https://github.com/Anime4000/RTL960x/issues/24#issuecomment-1297975439)             |
| `M110_sfp_ODI_220923.tar`        | SFU  | ✅               | Provided by [@lanseyujie](https://github.com/Anime4000/RTL960x/issues/24#issuecomment-1297975439)             |
| `M114_sfp_ODI_hybrid_221209.tar` | HGU  | ❌               | HSGQ, provided by [@physx2494](https://github.com/Anime4000/RTL960x/discussions/148#discussioncomment-5802985) |
| `M114_sfp_ODI_HGU_250620.tar`    | HGU  | ❌ ([via `omci_mib.cfg`](#omci-mib-customization)) | `V1.1.4-250620` (`HSGQ-XPON-Stick`), Telnet enabled, SSH disabled ([download](https://github.com/onetwo111/gpon-ont-dumps/tree/main/HSGQ/DFP-34X-2C2)) |

The recommended versions are `M114_sfp_ODI_Vlan_220414.tar` (SFU), `M114_sfp_ODI_hybrid_220527.tar` or `M114_sfp_ODI_hybrid_220916.tar` (HGU), as these have working VLAN translation. Use an SFU firmware if the original ONT is a bridge, an HGU firmware if the original ONT is a router (some OLTs, e.g. PLDT, loop between `O2` and `O5` with a SFU firmware)[^rtl960x_isp].

::: warning
Switching between a SFU and an HGU firmware requires a [factory reset](#factory-reset), and then a new [MAC key](#mac-key) for the MAC address.
:::

### Fix scripts of the 220817 firmware

| Script            | Description                                                                 | Activation                                                     |
| ----------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `fix_speed.sh`    | Fixes the slow upload with the 2.5G modes (`LAN_SDS_MODE` `4`, `5` or `6`)    | `echo 1 > /etc/config/fix_speed`                               |
| `fix_sw_ver.sh`   | Applies the custom software version (`sw_custom_version0`/`1`)               | `OMCI_OLT_MODE` set to `3`                                     |
| `fix_vlan_tag.sh` | VLAN tag fix by @inyourgroove                                               | `echo 1 > /etc/config/fix_vlan`                                |

The sources of the scripts are in the [Firmware_Mod](https://github.com/Anime4000/RTL960x/tree/main/Firmware_Mod/DFP-34X-2C2/etc/scripts) folder. The community is working on the *Nijika* firmware, with a Bootstrap Web GUI that also shows the ME 84 and ME 171 received from the OLT and allows to change the VLAN forwarding operation.

## MAC key

From the firmware `V1.0-220304` onwards, changing `ELAN_MAC_ADDR` requires a matching `MAC_KEY`, the MD5 of `hsgq1.9a` followed by the MAC address in uppercase[^rtl960x_setup]:

```console
# echo -n "hsgq1.9aFFFFFF000000" | md5sum
46f4ea2e3f18ba3bc1f2671b5f7e1f62  -
# flash set ELAN_MAC_ADDR FFFFFF000000
# flash set MAC_KEY 46f4ea2e3f18ba3bc1f2671b5f7e1f62
```

A key generator by @rajkosto is available [here](https://gist.github.com/rajkosto/29c513b96ea6262d2fb1f965a52ce16f).

## List of partitions
 
| dev   | size     | erasesize | name            |
| ----- | -------- | --------- | --------------- |
| mtd0  | 00040000 | 00001000  | "boot"          |
| mtd1  | 00002000 | 00001000  | "env"           |
| mtd2  | 00002000 | 00001000  | "env2"          |
| mtd3  | 0003c000 | 00001000  | "config"        |
| mtd4  | 0014c000 | 00001000  | "k0"            |
| mtd5  | 00274000 | 00001000  | "r0"            |
| mtd6  | 0014c000 | 00001000  | "k1"            |
| mtd7  | 00274000 | 00001000  | "r1"            |
| mtd8  | 00001000 | 00001000  | "Partition_008" |
| mtd9  | 00001000 | 00001000  | "Partition_009" |
| mtd10 | 00001000 | 00001000  | "Partition_010" |
| mtd11 | 00001000 | 00001000  | "Partition_011" |
| mtd12 | 0014c000 | 00001000  | "linux"         |
| mtd13 | 00274000 | 00001000  | "rootfs"        |

This stick supports dual boot. 

`k0` and `r0` respectively contain kernel and firmware of the first image, while `k1` and `r1` contain kernel and firmware of the second one.

## Serial

The stick has a TTL 3.3v UART console (configured as 115200 8-N-1) that can be accessed from the top surface: it's near the SFP header. TX, RX and ground pads need to be connected to a USB2TTL adapter supporting 3V3 logic.

<SfpSerial name="ODI DFP-34X-2C2" />

<ImageFigure file="ont-odi-realtek-dfp-34x-2c2/ttl.jpg" alt="DFP-34X-2C2 TTL Connection" caption="DFP-34X-2C2 TTL Connection" />
<ImageFigure file="ont-odi-realtek-dfp-34x-2c2/ttl-2.jpg" alt="DFP-34X-2C2 TTL Pin" caption="DFP-34X-2C2 TTL Pin" />

::: warning Note
Some USB TTL adapters label TX and RX pins the other way around: try to swap them if the connection doesn't work.
:::

On the RTL9601D (88 pins) the UART is on the pins 15 (TX) and 16 (RX)[^rtl960x_uart]. To power the stick outside of the host use an SFP breakout board or an SFP connector without cage: the USB TTL adapter can't power it.

<!--@partial: ./_partials/ont-luna-sdk-useful-commands.md
flash: "flash"
ploam: "hex"
customSwVersionAlert: "This needs either `OMCI_OLT_MODE` to be set to 3 and firmware version 220530 or 220923 as modded by @stich86 or, if you don't want to replace the installed firmware, set `OMCI_OLT_MODE` value to `21`. This will force the stick to use your own settings from the XML file, but this is a hack and causes sigsegv of `/bin/checkomci`."
speedLan: "1234567"
speedLanDefault: "3"
omciOLT21: "true"
rtl960x: true
macKey: "odi"
-->

# OMCI MIB Customization

## 4-port emulation and `IpHostCfgData` on HGU firmwares (`omci_mib.cfg`)

Stock HGU firmwares (such as `V1.1.4-250620` on the `HSGQ-XPON-Stick`) report `VEIP` (`ME 329`), `1` physical Ethernet UNI port, and omit `IpHostCfgData` (`ME 134`) in `MibUpload` by default. Some strict OLTs — notably **Eltex LTP** (`LTP-4X` / `LTP-8X`, e.g. on Rostelecom when replacing a 4-port HGU like the **Eltex `NTU-RG-5420G-Wac`**) — validate the uploaded MIB structure immediately after `MibUpload` and abort provisioning (`MIBDataSync` stays `0`, no GEM ports created) unless the stick advertises **both** HGU entities (`VEIP` + `ME 134`) and all **4** Ethernet UNI ports simultaneously.

On Luna SDK firmwares, `/etc/runomci.sh` preserves `/var/config/omci_mib.cfg` across reboots whenever `# DEBUG_MODE=1` is set in its header:
- Lines prefixed with `!` override existing MEs (or define internal MEs excluded from `MibUpload`).
- Lines **without** `!` instantiate MEs and include them in `MibUpload`.

### Example: Eltex LTP OLT (`NTU-RG-5420G-Wac` profile)

1. Set the identity and hybrid management flags (replace placeholders with values from the original ONT; do **not** change `ELAN_MAC_ADDR` unless updating [`MAC_KEY`](#mac-key)):

```sh
flash set PON_MODE 1
flash set GPON_SN ELTX12345678
flash set PON_VENDOR_ID ELTX
flash set GPON_ONU_MODEL NTU-RG-5420G-Wac
flash set HW_HWVER 3v3
flash set HW_SERIAL_NO GP56000000
flash set OMCI_SW_VER1 2.9.3.4620
flash set OMCI_SW_VER2 2.9.2.1375
flash set LOID user
flash set LOID_OLD user

flash set DEVICE_TYPE 1
flash set OMCI_PORT_TYPE 1
flash set DUAL_MGMT_MODE 1
flash set OMCI_VEIP_SLOT_ID 255
flash set OMCI_TM_OPT 2
flash set OMCC_VER 128
flash set OMCI_OLT_MODE 0
flash set OMCI_FAKE_OK 0
flash set OMCI_CUSTOM_ME 32768
```

(`OMCI_CUSTOM_ME` `32768` / `0x8000` sets `disable_cardholder_actualType_avc`.)

2. Enable `# DEBUG_MODE=1` in `/var/config/omci_mib.cfg`, override `Cardholder` (`ME 5`) and `CircuitPack` (`ME 6`) to 4 ports, and add `UNI-G` (`ME 264`), `PPTP Ethernet UNI` (`ME 11`) for ports `0x0102`–`0x0104`, plus `IpHostCfgData` (`ME 134`) carrying the original ONT WAN MAC (`0x6813e2aabbcc`):

```sh
sed "s/# DEBUG_MODE=0/# DEBUG_MODE=1/" /etc/omci_mib.cfg > /var/config/omci_mib.cfg

echo "! 5 257 0x2f 0x2f 0x04 0x2020202020202020202020202020202020202020 0x2020202020202020202020202020202020202020 0x00 0x00 0x00 0x00" >> /var/config/omci_mib.cfg
echo "! 6 257 0x2f 0x04 0x454c545812345678 0x322e392e332e3436323000000000 0x454c5458 0x00 0x00 0x00 0x2020202020202020202020202020202020202020 0x00 0x00 0x08 0x00 0x00000000" >> /var/config/omci_mib.cfg

echo "264 258 0x0000 0x00 0x01 0x0000 0x0000" >> /var/config/omci_mib.cfg
echo "264 259 0x0000 0x00 0x01 0x0000 0x0000" >> /var/config/omci_mib.cfg
echo "264 260 0x0000 0x00 0x01 0x0000 0x0000" >> /var/config/omci_mib.cfg

echo "11 258 0x2f 0x2f 0x00 0x00 0x00 0x00 0x03 0x05ee 0x00 0xffff 0x02 0x00 0x00 0x00 0x00" >> /var/config/omci_mib.cfg
echo "11 259 0x2f 0x2f 0x00 0x00 0x00 0x00 0x03 0x05ee 0x00 0xffff 0x02 0x00 0x00 0x00 0x00" >> /var/config/omci_mib.cfg
echo "11 260 0x2f 0x2f 0x00 0x00 0x00 0x00 0x03 0x05ee 0x00 0xffff 0x02 0x00 0x00 0x00 0x00" >> /var/config/omci_mib.cfg

printf "134 1 0x01 0x6813e2aabbcc 0x00 0x00000000 0x00000000 0x00000000 0x00000000 0x00000000 " >> /var/config/omci_mib.cfg
printf "0x00000000 0x00000000 0x00000000 0x00000000 0x00000000 0x00 0x00 0x0000\n" >> /var/config/omci_mib.cfg
```

::: info Note
In `ME 6` (`CircuitPack`), replace `0x454c545812345678` with the hex GPON serial (`454c5458` = `ELTX`) and `0x322e392e332e3436323000000000` with the 14-byte null-padded hex of `OMCI_SW_VER1`. The `ME 134` line is split across two `printf` statements to stay within BusyBox Telnet's 255-character line buffer.
:::

3. In the Web GUI (`192.168.1.1`), disable Spanning Tree (`Admin -> Bridging`), keep `VLAN` on `Auto`, configure `nas0_0` under `PON WAN` as **Bridged** with the ISP VLAN ID / 802.1p mapped to `LAN1`, then run `sync; reboot`. Set the original ONT's WAN MAC on the host router's SFP interface and dial PPPoE untagged. After reboot, `omcicli mib get 2` should report `MIBDataSync > 0` and `omcicli mib get 268` will list the OLT-provisioned GEM ports.

# Known Bugs

- Auto-sensing mode to switch between SGMII/HiSGMII
- Slow upload with the 2.5G modes on some OLTs, mostly when the original ONT is also Realtek based: try another [`OMCI_TM_OPT`](#getting-setting-the-omci-traffic-management-option), the `fix_speed.sh` script or remove the bandwidth limits at runtime[^rtl960x_slow]:
  ```sh
  diag port set auto-nego port all ability asy-flow-control
  diag bandwidth set egress port all rate 4194296
  diag bandwidth set ingress port all rate 4194296
  ```
- With a 2.5G link the host can send more than the ~1.24 Gbps of the GPON upstream, causing drops and bufferbloat: limit the egress on the host, see [Slow upload to far servers](/slow-upload) and [MikroTik](/mikrotik#gpon-upstream-flooding)

# Miscellaneous Links

- [Hacking RTL960x](https://github.com/Anime4000/RTL960x)
- [RTL960x stick setup guide](https://github.com/Anime4000/RTL960x/blob/main/Docs/StickSetup.md)
- [English ODI configuration guide by @rajkosto](https://gist.github.com/rajkosto/b684b7bb2697baa342cd2601ed5717d2)
- [Making it work on the Intel 82599ES](https://omaera.org/wlog/tech/odi_sfp)
- [Asenheim firmware repository](https://cloud.asenheim.org/s/tqGTgBDSZgoKFyg) - alternative firmware collection for ODI/HSGQ, Alcatel/Nokia and Huawei modules
- [Ditch ONU, use GPON SFP on Business Grade Router, Mikrotik/Ubiquiti/pfSense (Home Networking)](https://forum.lowyat.net/topic/4925452)
- [Orange France at 2 Gbps with a MikroTik CCR2004](https://lafibre.info/remplacer-livebox/guide-de-connexion-fibre-directement-sur-un-routeur-voire-meme-en-2gbps/)
- [Pururin Collective forum](https://pururin.moe/viewtopic.php?t=7)
- [For the old model ODI ZTE DFP-34G-C2C](/ont-odi-zte-dfp-34g-2c2)
- [Full 8MB SPI Flash Dump & Web-GUI Firmware (HSGQ-XPON-Stick V1.1.4-250620)](https://github.com/onetwo111/gpon-ont-dumps/tree/main/HSGQ/DFP-34X-2C2)

[^rtl960x_odi_fw]: *ODI DFP-34X-2C2 firmware*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/tree/main/Firmware/DFP-34X-2C2
[^rtl960x_isp]: *ISP specific configuration*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/blob/main/Docs/ISP_specific_configuration.md
[^rtl960x_uart]: *UART*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/blob/main/Docs/UART.md

