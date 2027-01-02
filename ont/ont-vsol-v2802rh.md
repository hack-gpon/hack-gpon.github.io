---
title: V-SOL V2802RH
has_children: false
alias: Uplink GP502R
parent: V-SOL
sdk: Realtek Luna SDK 1.9
pon: GPON, EPON
epon: 1/1
---

# Hardware Specifications

|              |                                                                       |
| ------------ | --------------------------------------------------------------------- |
| Vendor/Brand | V-SOL                                                                 |
| Model        | V2802RH                                                               |
| Chipset      | [Realtek RTL9601D](/chipset-realtek-rtl960x)                          |
| PON          | GPON and EPON, chosen automatically, see the [data of V-SOL](https://www.vsolcn.com/product/25gbe-1ge-ont-v2802rh) |
| Flash        | ZB25VQ32BSIG - Zbit Semi 32 Mbit SPI NOR Flash                        |
| RAM          | 64 MB                                                                 |
| System       | Linux (Luna SDK 1.9)                                                   |
| HSGMII       | Yes                                                                   |
| 2.5GBaseT    | Yes                                                                   |
| Optics       | SC/UPC                                                                |
| IP address   | 192.168.1.1                                                           |
| Web Gui      | ✅ user `user`, password `user` or user `admin`, password `stdONUi0i` |
| Telnet       | ✅                                                                    |
| Serial       |                                                                       |
| Form Factor  | ONT                                                                   |

<OntDrawing name="vsol-v2802rh" />

## List of firmwares and files

- [V-SOL V2802RH | O3 Labs](https://www.tripleoxygen.net/wiki/ont/vsol/v2802rh)

# Telnet command line

Telnet on `192.168.1.1` with the user `admin` opens a command line of V-SOL, not a Linux shell[^v2802rh-cli]:

| Prompt        | Mode                  | How to enter    |
| ------------- | --------------------- | --------------- |
| `AP#`         | Main                  | Login           |
| `AP(config)#` | Configuration         | `configuration` |
| `RTK.0>`      | Realtek `diag` tool   | `diag`          |

`exit` goes back to the previous mode, `restart` reboots the ONT.

## Reading and changing the settings

```
cfgmib all                  # all the settings
cfgmib get <NAME>
cfgmib set <NAME> <VALUE>
flash set <NAME> <VALUE>    # for the HW_ settings, which cfgmib does not change
cfgmib save                 # needed after both
```

| Setting                             | Meaning                                       |
| ----------------------------------- | --------------------------------------------- |
| `GPON_SN`, `PON_VENDOR_ID`          | GPON serial number and vendor ID              |
| `GPON_PLOAM_PASSWD`                 | PLOAM password                                |
| `LOID`, `LOID_PASSWD`               | LOID and its password                         |
| `GPON_ONU_MODEL`, `HW_HWVER`        | Equipment ID and hardware version             |
| `OMCI_SW_VER1`, `OMCI_SW_VER2`      | OMCI software versions                        |
| `OMCI_OLT_MODE`, `OMCI_FAKE_OK`     | OLT compatibility mode, always answer OK to the OLT |
| `PON_MODE`                          | `0x1` is GPON                                 |
| `LAN_SDS_MODE`                      | Speed of the LAN SerDes, `0x5` on the unit checked |
| `CWMP_FLAG`, `CWMP_INFORM`          | TR-069, `0x0` to disable it                   |
| `DUAL_MGMT_MODE`                    | `0x1`: the OLT can create WAN connections through OMCI; `0x0`: it cannot |
| `HW_IPHOST_WAN_DISABLE`             | `0x1`: ignore the WAN connections created with the IP host ME |

## Checking the connection

```
omcicli get sn
omcicli get devmode         # bridge or router
omcicli mib get <ME>        # for example 84, 134, 171, 329
omcicli dump conn           # GEM ports and VLAN rules
omcicli dump srvflow
show rtk_tr142 wan_info     # GEM port, T-CONT and flows of each WAN
ethstatus
lansds show config
```

The MEs are described in [GPON MIB](/mib).

## A TR-069 WAN that comes back

Some OLTs create a TR-069 WAN connection through OMCI, so it is in the Web GUI even with TR-069 disabled. To ignore it[^v2802rh-cli]:

```
flash set HW_IPHOST_WAN_DISABLE 1
cfgmib save
restart
```

`omcicli set dmmode off` with `flash set DUAL_MGMT_MODE 0x0` stops all the WAN connections created by the OLT: the internet VLAN may then have to be set by hand.

# Miscellaneous Links

- [V-SOL V2802RH | O3 Labs](https://www.tripleoxygen.net/wiki/ont/vsol/v2802rh)
- [VSOL V2802RH teardown and full dump](https://github.com/Anime4000/RTL960x/discussions/179)
- [Tutorial como substituir modem fibra FTTH do provedor pelo modem VSOL V2802RH](https://viniciuspaes.com/redes/tutorial-substituir-modem-fibra-ftth-modem-vsol-v2802rh/)

[^v2802rh-cli]: *VSOL V2802RH ONU - Command-Line Interface Reference*, ankurpandeyvns https://gist.github.com/ankurpandeyvns/5c84f83fa96e33bf6cbdfcaa7d670503
