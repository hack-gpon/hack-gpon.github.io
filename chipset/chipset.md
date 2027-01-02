---
title: Chipsets
has_children: false
nav_order: 1
---

# Major Chipset Manufacturers

Currently, there are only a few main PON chipset vendors. The **LAN speed** is the fastest speed towards the LAN (Ethernet port or SFP interface) documented for the chipset or seen on its devices, and the single device can be slower. The empty cells are not known yet.

## Realtek

See [Realtek RTL960x](/chipset-realtek-rtl960x). The RTL8290 is not a PON SoC, but the laser driver used with them.

<!--@partial: ./_partials/realtek.md-->

## Realtek RTL961x (formerly Cortina Access)

See [Realtek RTL961x (formerly Cortina Access)](/chipset-cortina-access). Before Cortina Access the names were Cortina Systems and StorLink.

<!--@partial: ./_partials/cortina.md-->

## Lantiq

See [Lantiq FALC ON](/chipset-lantiq-falc-on). Lantiq was bought by Intel, and its PON part is now of MaxLinear.

<!--@partial: ./_partials/lantiq.md-->

## MaxLinear

See [MaxLinear PRX](/chipset-maxlinear-prx), the successors of the Lantiq SoCs.

<!--@partial: ./_partials/maxlinear.md-->

## ZTE

See [ZTE ZX279](/chipset-zte-zx279).

<!--@partial: ./_partials/zte.md-->

## HiSilicon (Huawei)

See [HiSilicon](/chipset-hisilicon).

<!--@partial: ./_partials/hisilicon.md-->

## Broadcom

See [Broadcom](/chipset-broadcom).

<!--@partial: ./_partials/broadcom.md-->

## MediaTek / EcoNet

See [MediaTek / EcoNet / Airoha](/chipset-econet).

<!--@partial: ./_partials/econet.md-->

## Airoha

The continuation of EcoNet, see [MediaTek / EcoNet / Airoha](/chipset-econet).

<!--@partial: ./_partials/airoha.md-->

## Other vendors

BroadLight is now part of Broadcom.

| Chipset                                                    | PON        | LAN speed | Features                                                             |
| ---------------------------------------------------------- | ---------- | --------- | -------------------------------------------------------------------- |
| [BroadLight BL23570 (Lilac)](/ont-alcatel-lucent-i-240g-d) | GPON       | 1 Gbps    | MIPS 74Kc, 4 Gigabit LAN ports, POTS                                 |
| [Faraday / GalaChip GC1601](/chipset-galachip)             | GPON, EPON | 1 Gbps    | ARM FA626TE at 533 MHz, 32 MB of RAM, 1 Gigabit port                 |
| [Marvell 88F6601](/ont-mikrotik-sfponu)                    | GPON, EPON | 1 Gbps    | ARM CPU, 1 Gigabit port with internal PHY, 2 POTS channels[^88f6601] |
| [Zaram ZX300](/xgs/ont-zaram-zxos11npi)                    | XGS-PON    | 10 Gbps   | SPARC LEON3, 64 MB of RAM, 10GBASE-R link for the SFP+ sticks        |

# Families

Each family page lists its devices, generated from the device pages, and the firmwares that run on them.

<ChipsetIndex />

::: danger Warning
Playing with ONTs can cause your serial number/PLOAM password to be banned and faults to the optics, ONTs and OLTs. Always pay close attention to the calibration of the laser, under no circumstances should the calibration be changed.
:::

::: tip Tip
You can also help us with the content of this site, on each page you will find a button to edit on GitHub.
:::

# Linking a device to its family

The device pages link their family from the `Chipset` row of the "Hardware Specifications" table, and the family pages list their devices automatically:

```md
| Chipset | [Realtek RTL9601D](/chipset-realtek-rtl960x) |
| System  | Linux 3.18 (Luna SDK 3.3)                    |
```

The `Chipset` row holds only the chip; the operating system and the SDK (e.g. Luna SDK, Saturn SDK, OpenWrt) go in the `System` row.

[^88f6601]: *Marvell Expands AVANTA Family With One-of-a-kind UPON Media Converter*, Marvell, 8 January 2013 https://www.marvell.com/company/newsroom/marvell-expands-avanta-family-with-one-of-a-kind-upon-media-converter.html
