---
title: FS.com XGS-SFP-ONT-MAC-I
has_children: false
parent: FS.com
alias: FS.com XGSPON ONU Stick with MAC and Web Interface (SKU 378841, 378845, 378849, 378853, 378861, 378865, 378869)
---

# Hardware Specifications

|                |                                                                        |
| -------------- | ---------------------------------------------------------------------- |
| Vendor/Brand   | FS.com                                                                 |
| Model          | XGS-SFP-ONT-MAC-I, *with MAC and Web Interface*                        |
| Chipset        | [MaxLinear PRX126](/chipset-maxlinear-prx)[^gist]                      |
| Flash          |                                                                        |
| RAM            |                                                                        |
| System         | OpenWrt based MaxLinear SDK (LEDE 1.23.1, `v22.03.3_maxlinear`)[^gist] |
| SFP interfaces | 10GBASE-R                                                              |
| Optics         | SC/APC, class N1 (Tx 1270 nm / Rx 1577 nm)                             |
| IP address     | 192.168.101.1                                                          |
| Web Gui        | ✅ username `root`, password `root`                                     |
| SSH            | ✅ username `root`, no password                                         |
| Telnet         |                                                                        |
| Serial         |                                                                        |
| Form Factor    | miniONT SFP+                                                           |

<SfpDrawing name="fs-xgs-sfp-ont-mac-i" />

The drawing follows the mechanical diagram of the datasheet[^datasheet]: the stick is 79.9 mm long, 32.4 mm of them outside the cage, and 13.55 mm high with the heatsink. The logins and the commands on this page come from the configuration guide of FS.com[^guide], where not written otherwise.

::: warning It is not the XGS-ONU-25-20NI
FS.com also sells the [XGS-ONU-25-20NI](/xgs/ont-fs-XGS-ONU-25-20NI) (SKU 185594), *with MAC* but without the web interface: it has a Cortina chipset, so its firmwares and its commands do **not** work on this one.
:::

::: danger Warning
From the factory anyone who reaches the stick can enter in SSH without a password. Set one with `passwd`, or in the web interface in *System > Administration*.
:::

## SKUs

All of them have the part number XGS-SFP-ONT-MAC-I. These are the ones found, there can be others:

| SKU                                               | Sold as compatible with |
| ------------------------------------------------- | ----------------------- |
| [378841](https://www.fs.com/products/378841.html) | FS.com switches         |
| [378845](https://www.fs.com/products/378845.html) | Brocade                 |
| [378849](https://www.fs.com/products/378849.html) | Extreme                 |
| [378853](https://www.fs.com/products/378853.html) | Huawei OptiXstar S800E  |
| [378861](https://www.fs.com/products/378861.html) | TP-Link TL-SM710-ONU    |
| [378865](https://www.fs.com/products/378865.html) | Ubiquiti                |
| [378869](https://www.fs.com/products/378869.html) | Customized              |

The chipset was reported only on the 378865[^gist].

## Optical and electrical values

From the datasheet[^datasheet]:

| Value             | Minimum | Maximum |
| ----------------- | ------- | ------- |
| Transmitted power | 4 dBm   | 9 dBm   |
| Received power    | -28 dBm | -9 dBm  |
| Supply current    |         | 950 mA  |
| Case temperature  | -40 °C  | 85 °C   |

See [Laser classes and optical power](/optical-power) to know if the received power is good.

# GPON ONU status

The page *Configuration > PON Status* of the web interface shows the state of the PON. From SSH[^gist]:

```sh
pon psg
```

`current=51` means that the stick is registered (O5.1).

# GPON/OMCI settings

The same settings are in the web interface, in *Configuration > PON Configuration* and *Configuration > OMCI Configuration*. After the changes from SSH restart the stick with `reboot`.

## Setting ONU GPON Serial Number

The first 4 characters are the vendor in ASCII, the other 8 are hexadecimal.

```sh
uci set gpon.ploam.nSerial=WSTX25082101
uci commit
sync
```

::: warning
Do not delete `gpon.ploam.regID`: a user reports that without it the OMCI daemon keeps crashing and the PON does not start[^gist].
:::

## Setting ONU GPON LOID and LOID password

```sh
uci set omci.default.loid='loidWSTX25082101'
uci set omci.default.lpwd='password'
uci commit
sync
```

## Registered, but without traffic

On the O2/CETIN network in the Czech Republic a user was registered, but PPPoE had no answer: the port towards the router was missing from the bridge of the stick. This command adds it until the next restart[^gist]:

```sh
brctl show
brctl addif sw1 eth0_0
```

The guide of the user explains how to make it permanent.

# Advanced settings

## Changing the IP address

In the web interface, *Configuration > Management*, or:

```sh
uci set network.lct.ipaddr=192.168.101.2
uci commit
sync
```

## Setting the management MAC

```sh
uci get network.lct.macaddr
uci set network.lct.macaddr="00:e0:92:00:01:40"
uci commit
sync
```

## Updating the firmware

In the web interface, *Configuration > Firmware*: upload the file, check that the inactive firmware has *Valid: Yes*, then use *Switch and Reboot*.

It is not confirmed that the [8311 community firmware](/firmware-8311-community), made for other sticks with the PRX126, works on this one.

## Testing the laser

::: danger Warning
The laser stays on without waiting for its turn: never do it with the stick connected to the network of the operator, it can disconnect the other customers.
:::

```sh
pon debug_test_pattern_cfg_set 8 8 0 0 0
pon debug_test_pattern_enable 3 0
pon debug_test_pattern_disable
```

# Miscellaneous Links

- [FS.com XGS-SFP-ONT-MAC-I, SKU 378865](https://www.fs.com/products/378865.html)
- [Guide of a user for O2/CETIN](https://gist.github.com/arapov/a2019f5dac903864f36102184ff2755a)

[^guide]: *XGS-SFP-ONT-MAC-I Configuration Guide*, FS.com, 2026 https://resource.fs.com/mall/resource/xgs-sfp-ont-mac-i-configuration-guide-20260114141439.pdf
[^datasheet]: *XGS-SFP-ONT-MAC-I Datasheet*, FS.com, 2026 https://resource.fs.com/mall/resource/xgs-sfp-ont-mac-i-datasheet-20260119145417.pdf
[^gist]: *Your own XGS-PON SFP+ ONT stick on O2/CETIN*, arapov, tested on a SKU 378865 https://gist.github.com/arapov/a2019f5dac903864f36102184ff2755a
