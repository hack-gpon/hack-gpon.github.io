---
title: Realtek RTL960x
has_children: false
---

The Realtek RTL960x xPON SoCs: RTL9601 series (SFU ONTs and SFP ONTs), RTL9602/RTL9603 series (routers with integrated PON) and RTL9607 series (multi WAN SoCs for HGUs). The XGS-PON RTL9615C is a version of the Cortina CA8289, see [Cortina Access](/chipset-cortina-access).

The 2.5 Gbps chipsets are relatively recent, they became more common starting in 2020, and are used in many ONTs. Realtek offers an official SDK, Luna SDK, which offers very good performance in queue management, unfortunately it is not used by all devices based on these chipsets.

The Realtek xPON ICs (RTL9601, RTL9602, RTL9603, RTL9607 and the RTL8290 laser driver) support GPON, EPON and Active Fiber mode, and are distributed in Europe by [MEV Elektronik](https://shop.mev-elektronik.com/product/xpon-ics/).

The RTL960x family[^rtl960x]:

| Chipset   | Architecture | Type    | Notes                                                       |
| --------- | ------------ | ------- | ----------------------------------------------------------- |
| RTL9601B  | Lexra        | SFU     | First generation of GPON SFP ONTs, 1G only, separate die    |
| RTL9601C1 | Lexra        | SFU     | Second generation of GPON SFP ONTs, 1G and partially 2.5G, RTL9602C die |
| RTL9601D  | Lexra        | SFU/HGU | Third generation of GPON SFP ONTs, stable 2.5G, RTL9602C die |
| RTL9602C  | Lexra        | SFU/HGU | Only in box ONTs                                            |
| RTL9603C  | MIPS         | SFU/HGU | All-in-one, 1 core at 900 MHz                               |
| RTL9607C  | MIPS         | SFU/HGU | All-in-one, 2 cores at 1.15 GHz, USB and POTS               |
| RTL9607DQ | ARM64        | SFU/HGU | All-in-one, 4 cores at 1 GHz, optional 2.5GbE and POTS      |
| RTL9607F  | ARM64        | SFU/HGU | All-in-one, 2 cores at 1 GHz, optional USB and POTS         |

The RTL9601D is also used in standalone GPON ONTs with a single Gigabit Ethernet port, such as the [Innbox G23+](/ont-iskratel-innbox-g23-plus/). Its [PCB](/assets/img/innbox-g23-plus/pcb-reverse-side.jpg) is marked `GP601R-V3 R1V1`.

The most common RTL960x based SFP ONTs:

| Stick                                                        | Chipset   | Flash  | UNI         | 4-port emulation | 2.5G               |
| ------------------------------------------------------------ | --------- | ------ | ----------- | ---------------- | ------------------ |
| [V-SOL V2801F](/ont-vsol-v2801f)                             | RTL9601CI | 8 MB   | VEIP & PPTP | ✅               | modded firmware    |
| [T&W TWCGPON657](/ont-t-w-twcgpon657)                        | RTL9601CI | 16 MB  | VEIP & PPTP | ✅ (V2801F fw)   | modded firmware    |
| [UFiber UF-Instant](/ont-ufiber-uf-instant)                  | RTL9601CI | 16 MB  | PPTP        | ❌ LAN 1 only    | ❌                 |
| [ODI DFP-34X-2C2 (Realtek)](/ont-odi-realtek-dfp-34x-2c2)    | RTL9601D  | 8 MB   | VEIP & PPTP | ✅ SFU firmwares | ✅                 |
| [Nokia G-010S-Q](/ont-nokia-g-010s-q)                        | RTL9601CI | 16 MB  | PPTP        | ❌               | ✅                 |
| [LEOX LXT-010S-H](/ont-leox-lxt-010s-h)                      | RTL9601CI | 128 MB |             |                  | ✅                 |

Community guides for the RTL960x based sticks and ONTs (OMCI cloning, flash variables, 4-port emulation, 2.5G compatibility, firmwares and key generators): [Hacking RTL960x](https://github.com/Anime4000/RTL960x) by Anime4000 and its [forum](https://pururin.moe/viewtopic.php?t=7), and the [Hacking RTL960x your ISP Fiber](https://github.com/fernandothx/Hacking-RTL960x-your-ISP-Fiber) fork. The XGS-PON sticks based on the Realtek/Cortina CA8271x are documented in [CA8271x](https://github.com/YuukiJapanTech/CA8271x), see [Cortina Access](/chipset-cortina-access).

The useful commands for the Realtek sticks running the Luna SDK are in each device page, e.g. [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2#gpon-onu-status).

::: warning End Of Life
Realtek announced that the RTL9601C and RTL9601CI will be End Of Life at the end of November 2026, and they will not get a replacement.
:::

# Chip names and dies

The name printed on the chip does not always match the die inside it: several RTL960x models are variants of the same die.

- The RTL9601D of the [ODI Realtek DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2) turned out to be an RTL9602C die, and the Realtek vendor tools list the RTL9601C as another variant of the same die[^rtl9602c-die].
- The RTL9601B is a separate, older die, with its own driver in the Realtek SDK.
- The [Nokia G-010G-R](/ont-nokia-g-010g-r) is an RTL9601D, not an RTL9601B: see [below](#nokia-g-010g-r).

## Telling the dies apart from a stock firmware

The switch driver of the Luna SDK is built for one die, and the names of its functions carry the die: `dal_rtl9601b_*` for the RTL9601B, `dal_rtl9602c_*` for the RTL9602C die (RTL9601C, RTL9601CI, RTL9601D, RTL9602C). On the Luna SDK 1.x firmwares the driver is `rtk.ko`. From the shell of a running stick or ONT, the command prints the driver file only for the die it was built for:

```sh
grep -rl dal_rtl9601b /lib/modules
grep -rl dal_rtl9602c /lib/modules
```

The same check works on a firmware image or a flash dump, after extracting the root filesystem.

The stock firmwares checked so far:

| Device                                                    | Chip on the label | Driver in the stock firmware | Stock kernel                  | Boot loader |
| --------------------------------------------------------- | ----------------- | ---------------------------- | ----------------------------- | ----------- |
| [Nokia G-010G-P](/ont-nokia-g-010g-p)                     | RTL9601B          | `dal_rtl9601b`               | 2.6.30.9                      | CIG 3.04.09 |
| [Nokia G-010G-Q](/ont-nokia-g-010g-q)                     | RTL9601B          | `dal_rtl9601b`               | 2.6.30.9                      | CIG 3.04.30 |
| [Vantiva AFM0002](/ont-technicolor-afm0002)               | RTL9601B          | `dal_rtl9601b`               | 2.6.30.9, Luna SDK 1.7.1      | Realtek     |
| [D-Link DPN-100 rev C1](/ont-d-link-dpn-100-rev-c1)       | RTL9601CI         | `dal_rtl9602c`               | 2.6.30.9, Luna SDK 1.9.0      | CIG         |
| [Nokia G-010G-T](/ont-nokia-g-010g-t)                     | RTL9601D          | `dal_rtl9602c`               | 2.6.30.9                      | CIG 3.09.08 |
| [Genexis FT-G2110C-2.5G](/ont-genexis-ft-g2110c-2.5g)     | RTL9601D          | `dal_rtl9602c`               | 3.18.24, Luna SDK 3.3.0       | Realtek     |

On the CIG boards the boot loader prints its version at power on (`Flash bootload version is 3.09.08`). The 3.04 series of the G-010G-P and G-010G-Q is built from the Realtek RTL9601B template, the 3.09 series of the G-010G-T and G-010G-R from the RTL9602C one.

## Nokia G-010G-R

The G-010G-R was listed with an RTL9601B, but everything points to an RTL9601D:

- its [boot log](/ont-nokia-g-010g-r#boot-log) prints `Board: RTL9601D` and `RTL9602C PLL`, and boot loader version 3.09.08, like the G-010G-T;
- it runs the same 3FE49717AOCK firmwares as the [Nokia G-010G-T](/ont-nokia-g-010g-t), and the driver in 3FE49717AOCK12 is `dal_rtl9602c` only: it cannot drive an RTL9601B.

For the block diagram of the RTL9601D see [ODI Realtek DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2#architecture) (SFP stick) and [CIG G-97CP](/ont-cig-g-97cp#architecture) / [ZTE F6005](/ont-zte-f6005#architecture) / [Nokia G-010G-T](/ont-nokia-g-010g-t#architecture) (box ONT with Semtech GN25L95 and RTL8221B 2.5G PHY) or [TP-Link XZ005-G6](/ont-tplink-xz005-g6#architecture) (box ONT with UX3320S BOSA and RTL8221B 2.5G PHY). For the RTL9601CI on the HiSense LTE3415-SH+ board see [Vantiva AFM0003](/ont-technicolor-afm0003#architecture).

The Chipset column below lists the name printed on the chip. The drivers and the firmwares of one variant can often be ported to the others, but the boards (flash, GPIOs, optics) still differ.

[^rtl9602c-die]: *ODI Realtek DFP-34X-2C2: add the odi-oss open firmware*, hack-gpon/hack-gpon.github.io#538 https://github.com/hack-gpon/hack-gpon.github.io/pull/538#issuecomment-7116400087

# RTL9601 datasheet

The preliminary [datasheet of the RTL9601-CG](https://github.com/Anime4000/RTL960x/blob/main/Docs/RTL9601-CG_Datasheet_Pre-1.0.pdf) (Rev. Pre-1.0, May 2013) is in the repository of Anime4000[^rtl9601-ds]:

|              |                                                                              |
| ------------ | ---------------------------------------------------------------------------- |
| CPU          | Realtek, up to 700 MHz, 64 KB I-Cache and 32 KB D-Cache                      |
| RAM          | DDR2 or DDR3, 8-bit bus, up to 128 MB                                        |
| Flash        | SPI, up to 32 MB                                                             |
| LAN          | 1 port 10/100/1000 with integrated PHY                                       |
| PON          | GPON (2.488 / 1.244 Gbps) and EPON (1.25 / 1.25 Gbps), one SerDes            |
| GPON         | 32 T-CONTs, 128 GEM ports, AES, FEC in both directions, hardware dying gasp  |
| Package      | LQFP128 with E-PAD, 14 x 14 mm                                               |
| UART         | pin 5 (TX) and pin 4 (RX)                                                    |
| JTAG         | shared with the LEDs, enabled when pin 125 is low at power on                |

::: warning Warning
This is the first RTL9601, with 128 pins. The pins are not the same on the other variants: on the RTL9601CI, with 76 pins, the UART is on the pins 12 (TX) and 13 (RX), see [UFiber UF-Instant](/ont-ufiber-uf-instant#serial).
:::

[^rtl9601-ds]: *RTL9601-CG Preliminary Datasheet*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/blob/main/Docs/RTL9601-CG_Datasheet_Pre-1.0.pdf

# Slow upload

With the 2.5G modes the upload can be much slower than with the ONT of the ISP, mostly when that ONT is also Realtek based: the OLT sends traffic management settings that the stick does not apply in the same way. The [Slow Upload Speed](https://github.com/Anime4000/RTL960x/blob/main/Docs/SlowUploadSpeed.md) guide of Anime4000 explains how to check it and what to try:

- another value of `OMCI_TM_OPT`, see for example [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2#getting-setting-the-omci-traffic-management-option);
- the bandwidth limits set by hand with `diag`, until the next reboot;
- on MikroTik, a limit on what the router sends to the stick, see [GPON upstream flooding](/mikrotik#gpon-upstream-flooding).

If the upload is slow only to the far servers the cause is usually the small buffer: see [Slow upload to far servers](/slow-upload).

# Notes for firmware developers

- **CPU.** All the stock firmwares above run on the Realtek RLX (Lexra) board support (`arch/rlx/bsp_rtl8686`), on the RTL9601B as on the RTL9602C die. The Luna SDK 1.x firmwares use Linux 2.6.30.9 built with RSDK 1.5.6 (GCC 4.4.6), the Luna SDK 3.3 firmwares Linux 3.18.24 built with RSDK 4.8.5 (GCC 4.8.5).
- **PON SerDes on the RTL9602C die.** The stock driver picks one of three PON SerDes setups at run time, from the chip revision and from a chip subtype stored in the eFuse: the first setup below revision 2; from revision 2, a third setup on the RTL9601C subtypes and a second one on the other chips. A firmware moved between an RTL9601D and an RTL9601C/CI has to make the same choice.
- **Laser TX disable.** On several RTL9601D boards SoC GPIO 13 is the TX disable line of the optics, active high (high means no light): the [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2)[^odi-gpio13], the [Ubiquiti Wave Fiber ONU](/ont-ufiber-wave-fiber-onu)[^reefos-gpio13] and the CIG boards ([CIG G-97CP](/ont-cig-g-97cp), [ZTE F6005](/ont-zte-f6005), [Nokia G-010G-T](/ont-nokia-g-010g-t)), whose stock GPON driver drives GPIO 13 low to turn the laser on.
- **Open firmwares.** [odi-oss](/firmware-odi-oss) and [ReefOS](/firmware-reefos) support RTL9601D boards (RTL9602C die), and [rtl960x-openwrt-xpon](https://github.com/fluffdotrip/rtl960x-openwrt-xpon) is an OpenWrt port for RTL9607C routers. None of them supports the RTL9601B, whose switch and PON MAC differ from the RTL9602C die.

[^odi-gpio13]: *The module TX-disable line is SoC GPIO 13*, AndreZiviani/odi-oss https://github.com/AndreZiviani/odi-oss/blob/main/docs/kb/dfp34x-laser-tx-disable-is-soc-gpio-13.md
[^reefos-gpio13]: *ubnt-wave-fiber-onu.dts*, micallan17/open-wave-fiber-onu-fw https://github.com/micallan17/open-wave-fiber-onu-fw/blob/main/linux/arch/mips/boot/dts/realtek/ubnt-wave-fiber-onu.dts

# Devices

<ChipsetDevices />

# Firmware

<ChipsetFirmwares />

[^rtl960x]: *Hacking RTL960x*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x
