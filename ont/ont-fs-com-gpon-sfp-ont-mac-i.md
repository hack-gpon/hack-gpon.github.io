---
title: FS.com GPON-SFP-ONT-MAC-I
has_children: false
parent: FS.com
alias: FS.com GPON ONU Stick with MAC and Web Interface (SKU 351545, 351549, 351551, 351553, 351555, 351557, 351559, 351561, 351563, 351565, 358669)
---

# Hardware Specifications

|                |                                                                |
| -------------- | -------------------------------------------------------------- |
| Vendor/Brand   | FS.com                                                         |
| Model          | GPON-SFP-ONT-MAC-I, *with MAC and Web Interface*               |
| Chipset        | [Faraday/GalaChip GC1601](/chipset-galachip)                   |
| Flash          |                                                                |
| RAM            |                                                                |
| System         |                                                                |
| SFP interfaces |                                                                |
| Optics         | SC/APC, class B+                                               |
| IP address     | 192.168.101.1                                                  |
| Web Gui        | ✅ username `admin`, password `admin`                          |
| SSH            | ✅ username `root`, password `root`                            |
| Telnet         | ✅ username `root`, password `root`                            |
| Serial         |                                                                |
| Form Factor    | miniONT SFP                                                    |

<SfpDrawing name="fs-gpon-sfp-ont-mac-i" />

The drawing follows the mechanical diagram of the datasheet: the stick is 79.9 mm long, 32.4 mm of them outside the cage, and 13.55 mm high with the heatsink. The logins and the commands on this page come from the configuration guide of FS.com[^guide], where not written otherwise.

::: warning Two different sticks with the same name
FS.com also used the name GPON-SFP-ONT-MAC-I for the SKU 133619, no longer sold: it is the [GPON-ONU-34-20BI](/ont-fs-com-gpon-onu-stick-with-mac), with a Lantiq chipset and without the web interface. Its firmwares and its commands do **not** work on this one. The SKU and the web interface tell them apart, while the photos of FS.com do not always show the right case.
:::

::: danger Warning
Do not use `gccli image switch`: it made [another stick with the same chipset](/ont-xicom-xpon-stick#changing-the-image) unusable, and no way to recover it is known.
:::

## SKUs

All of them have the part number GPON-SFP-ONT-MAC-I, the web interface, SC/APC and class B+:

| SKU                                               | Sold as compatible with | Notes                                                                                                |
| ------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------- |
| [351545](https://www.fs.com/products/351545.html) | Arista                  |                                                                                                      |
| [351549](https://www.fs.com/products/351549.html) | Brocade                 |                                                                                                      |
| [351551](https://www.fs.com/products/351551.html) | Extreme                 |                                                                                                      |
| [351553](https://www.fs.com/products/351553.html) | Generic                 |                                                                                                      |
| [351555](https://www.fs.com/products/351555.html) | H3C                     |                                                                                                      |
| [351557](https://www.fs.com/products/351557.html) | Huawei OptiXstar S600E  | The only one named after an ONT and not after a switch: see the [S600E](/ont-huawei-optixstar-s600e) |
| [351559](https://www.fs.com/products/351559.html) | FS.com switches         |                                                                                                      |
| [351561](https://www.fs.com/products/351561.html) | Fortinet                |                                                                                                      |
| [351563](https://www.fs.com/products/351563.html) | TP-Link                 |                                                                                                      |
| [351565](https://www.fs.com/products/351565.html) | Ubiquiti                | GalaChip GC1601 confirmed by a user[^issue]                                                          |
| [358669](https://www.fs.com/products/358669.html) | Customized              | Made to order                                                                                        |

From the product pages they seem to differ only in the brand of the router or switch that they are made for[^issue]: the chipset was checked only on the 351565.

## Optical and electrical values

From the datasheet[^datasheet]:

| Value                 | Minimum  | Maximum |
| --------------------- | -------- | ------- |
| Transmitted power     | 0.5 dBm  | 5 dBm   |
| Received power        | -28 dBm  | -8 dBm  |
| Supply current        |          | 700 mA  |
| Case temperature      | -40 °C   | 85 °C   |

See [Laser classes and optical power](/optical-power) to know if the received power is good.

## List of software versions

- V1.2.3 (boot loader V1.2.2, Jul 27 2025)
- V1.2.4[^issue]

# GPON ONU status

The page *Status > PON Information* of the web interface shows the state of the GPON, the powers, the voltage and the temperature.

# GPON/OMCI settings

The commands work in SSH and in Telnet. Without a value they show the current one, and nothing is kept after a restart without `gccli sys save`. The LOID, the serial number and their passwords are also in *WAN Configuration > ONT Authentication* of the web interface.

## Setting ONU GPON Serial Number

The first 4 characters are the vendor in ASCII, the other 8 are hexadecimal.

```sh
gccli sys sn
gccli sys sn FS0025061208
gccli sys save
```

## Setting ONU GPON LOID and LOID password

```sh
gccli sys loid FS0000000002
gccli sys loidpw 1234567890
gccli sys save
```

## Getting ONU GPON Vendor ID

```sh
gccli sys vendor
gccli sys vendorid
```

## Setting ONU MAC Address

```sh
gccli sys mac 00:00:50:00:00:4B
gccli sys save
```

## Setting ONU GPON Hardware version and Software version

```sh
gccli sys hwversion V1.0
gccli sys version V1.2.3
gccli sys save
```

On a Verizon line in the United States a user wrote the version of the original ONT, 14 characters, and restarted the stick: the OLT received it and did not ask to update the firmware any more. Only the version of the active image changes, the other one stays V1.2.4[^issue].

# Advanced settings

## Changing the IP address

In the web interface, *LAN Configuration > DHCP Configuration*.

## Changing the language of the web interface

The first time it must be changed from SSH, then there is a button in the web interface.

```sh
gccli sys language English
gccli sys save
```

# Miscellaneous Links

- [FS.com GPON-SFP-ONT-MAC-I support page](https://www.fs.com/it/products_support.html?isPica=false&categories_id=5389&third_categories_id=5607&products_model=GPON-SFP-ONT-MAC-I&style_id=15&files_id=8647)
- [FS.com GPON-SFP-ONT-MAC-I Configuration Guide](https://resource.fs.com/mall/resource/gpon-sfp-ont-mac-i-configuration-guide-20250929122052.pdf)
- [GalaChip chipsets](/chipset-galachip)

[^guide]: *GPON-SFP-ONT-MAC-I Configuration Guide*, FS.com, 2025 https://resource.fs.com/mall/resource/gpon-sfp-ont-mac-i-configuration-guide-20250929122052.pdf
[^datasheet]: *GPON-SFP-ONT-MAC-I Datasheet*, FS.com, 19 January 2026, from the support page linked above
[^issue]: *#133619 FS.com Module not available anymore*, issue 471 https://github.com/hack-gpon/hack-gpon.github.io/issues/471
