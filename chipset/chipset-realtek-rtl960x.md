---
title: Realtek RTL960x
has_children: false
---

The Realtek RTL960x xPON SoCs[^rtl960x], for SFP sticks, SFU ONTs, HGUs and routers. The Realtek xPON ICs, with the RTL8290 laser driver, support GPON, EPON and Active Fiber mode, and are distributed in Europe by [MEV Elektronik](https://shop.mev-elektronik.com/product/xpon-ics/).

Realtek sells the same piece of silicon, the *die*, under several names: one per market, package or set of enabled features. What matters for a firmware is the die, not the name printed on the chip, so this page is ordered by die.

The 2.5 Gbps chips became more common starting in 2020. Realtek offers an official SDK, the Luna SDK, which manages the queues very well, but not all the devices with these chips use it.

# Dies

| Die                       | Names on the chip                     | CPU                          | Clock            | Ethernet                  | Linux of the stock firmwares |
| ------------------------- | ------------------------------------- | ---------------------------- | ---------------- | ------------------------- | ---------------------------- |
| [Apollo MP](#apollo-mp)   | RTL9601, RTL9602, RTL9602B, RTL9603, RTL9606, RTL9607, RTL9607P | Lexra                        | up to 700 MHz    | 1 Gbps                    | 2.6.30                       |
| [RTL9601B](#rtl9601b)     | RTL9601B                              | Lexra, 1 core                | 100 MHz          | 1 Gbps                    | 2.6.30                       |
| [RTL9602C](#rtl9602c)     | RTL9601C, RTL9601CI, RTL9601D, RTL9602C, RTL9602CP | Lexra RLX5281, 1 core | 112 to 625 MHz | 1 Gbps, 2.5 Gbps over HSGMII | 2.6.30, 3.18          |
| [RTL9603CVD](#rtl9603cvd) | RTL9602C-VD, RTL9603C-VD, RTL9603CE-VD | MIPS interAptiv, 1 core, 2 VPEs | 1050 MHz     |                           | 4.4                          |
| [RTL9607C](#rtl9607c)     | RTL9603C, RTL9603CE, RTL9603CP, RTL9603CT, RTL9603CW, RTL9606C, RTL9607C, RTL9607CP, RTL9607E, RTL9607EP, RTL8198D | MIPS interAptiv, 2 cores, 4 VPEs | 300 to 1150 MHz | 1 Gbps, optional 2.5 Gbps | 4.4, 5.10 |
| [RTL8277C](#rtl8277c) "Taurus" | RTL9607DM, RTL9607DQ, RTL9607DS, RTL9615C, RTL9617C, RTL9617CM, RTL9619, RTL9619C, RTL8198XB, RTL8198XBL | ARM Cortex-A55, 4 cores | 1 to 1.2 GHz | 1 Gbps, optional 2.5 Gbps, 10 Gbps on the XG(S)-PON ones | 5.10 |
| [RTL9607F](#rtl9607f) "Elnath" | RTL9607F, RTL9607FS              | ARM Cortex-A55, 2 cores, 3 RISC-V PEs | 1.2 GHz | 1 Gbps, optional 2.5 Gbps | 5.10                         |

The names can mislead:

- the letters after the dash matter: an RTL9603C-VA is an RTL9607C die, an RTL9603C-VD is an RTL9603CVD die, with another CPU, and their firmwares cannot be exchanged;
- the RTL9607, the RTL9607C, the RTL9607DQ and the RTL9607F are four different dies, with three different CPU families;
- the RTL9601B and the RTL9601C are not the same die, while the RTL9601C and the RTL9602C are.

WikiDevi also lists an RTL9607D, with two Cortex-A55 cores at 1 GHz[^wikidevi-soc]: its die is not known.

## Moving a firmware to another chip

The stock firmwares are built for a die, and a firmware written for one chip of a die can usually be moved to the other chips of the same die. The boards still differ (flash, GPIOs, optics, Ethernet PHY), so a firmware moved to another board still needs the settings of that board, and it has to come in the image format and the [flash layout](#flash-layouts) that the boot loader of that board reads: the CIG boot loader of the G-97 boards, for example, boots a uImage found inside a cramfs image, while the Luna U-Boot of the ODI sticks boots a bare uImage from the `k0`/`k1` partitions.

## How to tell the die of a device

The switch driver of the Luna SDK is built for one die, and the names of its functions carry the die: `dal_rtl9601b_*`, `dal_rtl9602c_*`, `dal_rtl9607c_*`. Depending on the firmware, the driver is in the kernel module `rtk.ko`, in the library `/lib/librtk.so`, or in both. From the shell of the stick or ONT, this prints the die:

```sh
for d in rtl9601b rtl9602c rtl9603cvd rtl9607c; do
  grep -rlq dal_$d /lib/librtk.so /lib/modules 2>/dev/null && echo $d
done
```

The same check works on a firmware image or a flash dump, after extracting its root filesystem.

The name on the label is in the eFuse of the chip, as a *subtype* of the die. The `diag` tool of the stock firmware prints both, here on an [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2)[^odi-identity]:

```
# diag debug get version detail
Chip probe result : RTL9602C (ID = 0x96030002)
RTL9601D-VA3
```

The SoCs with the Cortina network engine can be told from their chip ID: `0x6706` is the RTL8277C, `0x6900` the RTL9607F[^forum-elnath].

# Apollo MP

The first generation of the xPON chips, chip ID `0x96000001`[^rtk-chip]. The names are those of the list of Anime4000[^rtl960x-families]: RTL9601, RTL9602, RTL9602B, RTL9603, RTL9606, RTL9607 and RTL9607P, all without the C of the later chips.

- **CPU and software**: Lexra core; the [CIG G-97X2](/ont-cig-g-97x2), with an RTL9606 at 700 MHz, runs Linux 2.6.30.9 with the CIG build of Luna SDK 1.9.
- **Ethernet**: 1 Gbps, up to 4 LAN ports.

## RTL9601 datasheet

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

## Apollo MP devices

<ChipsetDevices die="Apollo MP" />

# RTL9601B

The first generation of the GPON SFP sticks, used in box ONTs too, chip ID `0x96010002`[^rtk-chip]. It has its own die: its driver, `dal_rtl9601b`, shares nothing with the later chips. The RTL9601B is End Of Life.

- **CPU**: one Lexra (Realtek RLX) core at 100 MHz[^wikidevi-soc].
- **Memory**: 32 MB DDR2 at 325 MHz ([Vantiva AFM0002](/ont-technicolor-afm0002), [Nokia G-010G-Q](/ont-nokia-g-010g-q)).
- **Ethernet**: 1 Gbps only, no 2.5 Gbps mode.
- **Software**: Linux 2.6.30.9 with Luna SDK 1.7.1 or with the CIG build of Luna SDK 1.9.

## RTL9601B stock firmwares

| Device (firmware)                                    | Kernel and SDK                          | Flash layout                     |
| ---------------------------------------------------- | --------------------------------------- | -------------------------------- |
| [Nokia G-010G-P](/ont-nokia-g-010g-p)                | 2.6.30.9 (`-cig-sfu-1`), Luna SDK 1.9.0 | [CIG](#cig), boot loader 3.04.09 |
| [Nokia G-010G-Q](/ont-nokia-g-010g-q)                | 2.6.30.9 (`-cig-sfu-1`), Luna SDK 1.9.0 | [CIG](#cig), boot loader 3.04.30 |
| [Vantiva AFM0002](/ont-technicolor-afm0002) (V1.7.8) | 2.6.30.9, Luna SDK 1.7.1                | [Luna, NOR](#luna-nor)           |

## RTL9601B devices

<ChipsetDevices die="RTL9601B" />

# RTL9602C

The die of most GPON sticks and SFU ONTs, chip ID `0x96030002`, with the driver `dal_rtl9602c`. The Realtek tools list the RTL9601C and the RTL9601D as its subtypes, stored in the eFuse of the chip[^rtl9602c-die]:

| Chip                | Clock                         | RAM         | Used in                                                         |
| ------------------- | ----------------------------- | ----------- | --------------------------------------------------------------- |
| RTL9601C, RTL9601CI | 112 MHz                       | 32 or 64 MB | Second generation of the GPON SFP sticks, 2.5G only with some firmwares |
| RTL9601D            | 300 MHz, 112 MHz on CIG boards | 32 or 64 MB | Third generation of the GPON SFP sticks and SFU ONTs, 2.5G      |
| RTL9602C            | 625 MHz                       |             | Only box ONTs                                                   |

RTL9601C1 is the name of the RTL9601C in some community lists.

::: warning End Of Life
Realtek announced the End Of Life of the RTL9601C and RTL9601CI for the end of November 2026, without a replacement.
:::

## RTL9602C subtypes

These are the subtypes known by the `diag` tool of the [Tenda HG1](/ont-tenda-hg1) firmware V1.9.0-240416, the same as in the Realtek SDK[^rtk-sdk]:

| Subtype | Name                       |
| ------- | -------------------------- |
| `0x01`  | RTL9601C-VB, RTL9601CI-VB3 |
| `0x02`  | RTL9602CP                  |
| `0x03`  | RTL9601C                   |
| `0x04`  | RTL9602C-VA4               |
| `0x05`  | RTL9602C-VA5               |
| `0x06`  | RTL9601D-VA3               |
| `0x07`  | RTL9601D-VA4               |
| `0x09`  | RTL9601CI-VB4              |
| `0x26`  | RTL9601D-VA2               |

The older firmwares know fewer names: the one of the [UF-Instant](/ont-ufiber-uf-instant) has no RTL9601D. The subtype selects the PON SerDes setup (see [below](#notes-for-firmware-developers)) and the Ethernet port: the SDK[^rtk-sdk] leaves only port 0 on the RTL9601C, while on the RTL9601D-VA3 and VA4 the firmware build chooses port 0 (SFP sticks) or port 1 (box ONTs).

## RTL9602C hardware

- **CPU**: one Lexra RLX5281 core (WikiDevi[^wikidevi-soc] names it LX5280, the units report `RLX5281` in `/proc/cpuinfo`).
- **Clocks**: set by the boot loader of the board, which prints them at power on: `CPU:300MHz, LX:200MHz, MEM:325MHz, Type:DDR2` on the [Ubiquiti Wave Fiber ONU](/ont-ufiber-wave-fiber-onu), 300 MHz also on the Innbox G23, Tenda HG1, Comtrend GRG-4284 and FS.com ONU1710-1G. The CIG boot loaders of the [Nokia G-010S-Q](/ont-nokia-g-010s-q) (RTL9601CI) and of the [Nokia G-010G-R](/ont-nokia-g-010g-r) (RTL9601D) both report 112 MHz, and the kernel of the second one measures 110 BogoMIPS.
- **Memory**: DDR2 at 325 MHz inside the package.
  - RTL9601C and RTL9601CI: 32 MB on the CIG, D-Link and Vantiva/LEOX sticks, 64 MB on the UF-Instant, V-SOL V2801F, T&W TWCGPON657 and CarlitoxxPro sticks.
  - RTL9601D: 32 MB on most boards, 64 MB on the Wave Fiber ONU, the V-SOL V2802RH and some ODI DFP-34X-2C2.
- **Ethernet**: a built-in Gigabit PHY, and 2.5 Gbps over HSGMII: straight to the host on the SFP sticks, through an external 2.5G PHY (Realtek RTL8221B or RTL8226B) on the box ONTs. Some ONTs have only the Gigabit port, such as the [Innbox G23+](/ont-iskratel-innbox-g23-plus/), with the [PCB](/assets/img/innbox-g23-plus/pcb-reverse-side.jpg) marked `GP601R-V3 R1V1`, and the [Nokia G-010G-R](/ont-nokia-g-010g-r), whose stock firmware picks the built-in PHY from the board type (the G-010G-T, same firmware, uses its RTL8221B instead).
- **Laser TX disable**: on several boards SoC GPIO 13 is the TX disable line of the optics, active high (high means no light): [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2)[^odi-gpio13], [Ubiquiti Wave Fiber ONU](/ont-ufiber-wave-fiber-onu)[^reefos-gpio13], and the CIG boards ([CIG G-97CP](/ont-cig-g-97cp), [ZTE F6005](/ont-zte-f6005), [Nokia G-010G-T](/ont-nokia-g-010g-t)), whose stock GPON driver drives GPIO 13 low to turn the laser on.
- **Block diagrams**: [ODI Realtek DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2#architecture) (SFP stick), [CIG G-97CP](/ont-cig-g-97cp#architecture) / [ZTE F6005](/ont-zte-f6005#architecture) / [Nokia G-010G-T](/ont-nokia-g-010g-t#architecture) (box ONT with Semtech GN25L95 and RTL8221B) and [TP-Link XZ005-G6](/ont-tplink-xz005-g6#architecture) (box ONT with UX3320S BOSA and RTL8221B). For the RTL9601CI on the HiSense LTE3415-SH+ board see [Vantiva AFM0003](/ont-technicolor-afm0003#architecture).

## SFP sticks

| Stick                                                        | Chipset   | Flash  | UNI         | 4-port emulation | 2.5G               |
| ------------------------------------------------------------ | --------- | ------ | ----------- | ---------------- | ------------------ |
| [V-SOL V2801F](/ont-vsol-v2801f)                             | RTL9601CI | 8 MB   | VEIP & PPTP | ✅               | modded firmware    |
| [T&W TWCGPON657](/ont-t-w-twcgpon657)                        | RTL9601CI | 16 MB  | VEIP & PPTP | ✅ (V2801F fw)   | modded firmware    |
| [UFiber UF-Instant](/ont-ufiber-uf-instant)                  | RTL9601CI | 16 MB  | PPTP        | ❌ LAN 1 only    | ❌                 |
| [ODI DFP-34X-2C2 (Realtek)](/ont-odi-realtek-dfp-34x-2c2)    | RTL9601D  | 8 MB   | VEIP & PPTP | ✅ SFU firmwares | ✅                 |
| [Nokia G-010S-Q](/ont-nokia-g-010s-q)                        | RTL9601CI | 16 MB  | PPTP        | ❌               | ✅                 |
| [LEOX LXT-010S-H](/ont-leox-lxt-010s-h)                      | RTL9601CI | 128 MB |             |                  | ✅                 |

The useful commands for the sticks running the Luna SDK are in each device page, e.g. [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2#gpon-onu-status).

Community guides for the RTL960x based sticks and ONTs (OMCI cloning, flash variables, 4-port emulation, 2.5G compatibility, firmwares and key generators): [Hacking RTL960x](https://github.com/Anime4000/RTL960x) by Anime4000 and its [forum](https://pururin.moe/viewtopic.php?t=7), and the [Hacking RTL960x your ISP Fiber](https://github.com/fernandothx/Hacking-RTL960x-your-ISP-Fiber) fork. The XGS-PON sticks based on the Realtek/Cortina CA8271x are documented in [CA8271x](https://github.com/YuukiJapanTech/CA8271x), see [Cortina Access](/chipset-cortina-access).

## RTL9602C stock firmwares

| Device (firmware)                                                                       | Chip      | Kernel and SDK           | Flash layout                     |
| --------------------------------------------------------------------------------------- | --------- | ------------------------ | -------------------------------- |
| [D-Link DPN-100 rev C1](/ont-d-link-dpn-100-rev-c1)                                     | RTL9601CI | 2.6.30.9, Luna SDK 1.9.0 | [CIG](#cig)                      |
| [LEOX LXT-010S-H](/ont-leox-lxt-010s-h) (V3.3.4L4)                                      | RTL9601CI | 3.18.24, Luna SDK 3.3.4  | [Luna, NAND](#luna-nand)         |
| [Vantiva AFM0003](/ont-technicolor-afm0003) (V1_7_8_220201)                             | RTL9601CI | 2.6.30.9, Luna SDK 1.9.0 | [Luna, NAND](#luna-nand)         |
| [UFiber UF-Instant](/ont-ufiber-uf-instant) (v4.1.0)                                    | RTL9601CI | 2.6.30.9, Luna SDK 1.9.0 | [Luna, NOR](#luna-nor)           |
| [V-SOL V2801F](/ont-vsol-v2801f), [T&W TWCGPON657](/ont-t-w-twcgpon657) (V1.9.0-240204) | RTL9601CI | 2.6.30.9, Luna SDK 1.9.0 |                                  |
| [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2) (V1.0-220414 to V1.1.4-250620)          | RTL9601D  | 2.6.30.9                 | [Luna, NOR](#luna-nor)           |
| [Nokia G-010G-T](/ont-nokia-g-010g-t) (3FE49717AOCK12)                                  | RTL9601D  | 2.6.30.9, Luna SDK 1.9.0 | [CIG](#cig), boot loader 3.09.08 |
| CIG firmware R4.2.137.125                                                               | RTL9601D  | 2.6.30.9, Luna SDK 1.9.0 | [CIG](#cig)                      |
| [ZTE F6005](/ont-zte-f6005) (V6.0.10P4N03)                                              | RTL9601D  | 2.6.30.9, Luna SDK 1.9.0 | [CIG](#cig)                      |
| [Iskratel Innbox G23](/ont-iskratel-innbox-g23) (V1.9.0-231206)                         | RTL9601D  | 2.6.30.9, Luna SDK 1.9.0 |                                  |
| [Tenda HG1](/ont-tenda-hg1) (V1.9.0-240416)                                             | RTL9601D  | 2.6.30.9, Luna SDK 1.9.0 | [Luna](#luna)                    |
| [Comtrend GRG-4284](/ont-comtrend-grg-4284) (CTN-1.1.4b6)                               | RTL9601D  | 3.18.24, Luna SDK 3.3.0  | [Luna](#luna)                    |
| [Genexis FT-G2110C-2.5G](/ont-genexis-ft-g2110c-2.5g) (C-5.7.x)                         | RTL9601D  | 3.18.24, Luna SDK 3.3.0  | [Luna, NAND](#luna-nand)         |

Most of these firmwares are in the collections of Anime4000[^rtl960x-fw] and Troll338cz[^ctn-gpon]. The update images of the [V-SOL V2802RH](/ont-vsol-v2802rh) could not be checked: past the web pages (LZMA blocks) and the pictures, the system part has no known header and reads as random data, likely encrypted.

The open firmwares [odi-oss](/firmware-odi-oss) and [ReefOS](/firmware-reefos) run on the RTL9601D boards.

## Notes for firmware developers

- **CPU and toolchains.** All the Lexra chips above run on the Realtek RLX board support of the Luna SDK (`arch/rlx/bsp_rtl8686`), the RTL9601B as the RTL9602C die. The Luna SDK 1.x firmwares use Linux 2.6.30.9 built with RSDK 1.5.6 (GCC 4.4.6), the Luna SDK 3.3 firmwares Linux 3.18.24 built with RSDK 4.8.5 (GCC 4.8.5).
- **Instruction set of the RLX5281.** The core implements parts of several MIPS levels, with PRId `0x0000dc02`[^nijika-toolchain] (ODI DFP-34X-2C2 units report `RLX5281 V0.2`[^rtl9602c-openwrt]). Measured on a unit by ODI OSS[^nijika-toolchain]:
  - run: MIPS-I, `lwl` `lwr` `swl` `swr`, `movz` `movn`, `ll` `sc` `sync`, `madd`;
  - trap (reserved instruction): `mul`, `clz`, `teq`, `beql`, `bnel`;
  - run with a wrong result: `bltzl`, whose delay slot always runs and whose branch is never taken.

  A stock MIPS toolchain emits all of these, so the open toolchains build with `-march=mips2 -mno-branch-likely -mdivide-breaks` (`-march=mips1` for programs without a libc) and check every binary for the denied instructions (odi-toolchain, nijika-toolchain[^nijika-toolchain]). A kernel can also emulate the trapping instructions, at the cost of one exception each.
- **PON SerDes on the RTL9602C die.** The stock driver picks one of three PON SerDes setups at run time, from the chip revision and from the chip subtype stored in the eFuse: the first setup below revision 2; from revision 2, a third setup on the RTL9601C subtypes and a second one on the other chips (RTL9601D, RTL9602C). A firmware moved between an RTL9601D and an RTL9601C/CI has to make the same choice.

## RTL9602C devices

<ChipsetDevices die="RTL9602C" />

# RTL9603CVD

A die of its own, chip id `0x96030003`, despite the RTL9603 name. These are its RTL9602C and RTL9603C subtypes in the Realtek SDK[^rtk-sdk]:

| Subtype | Name         |
| ------- | ------------ |
| `0x01`  | RTL9603C-VD4 |
| `0x04`  | RTL9603C-VD5 |
| `0x05`  | RTL9602C-VD5 |
| `0x08`  | RTL9603C-VD6 |
| `0x09`  | RTL9603CE-VD |

Measured on the LANLY G24W from its boot log[^openwrt-luna]:

- **CPU**: one MIPS interAptiv core with two VPEs (Linux sees CPU0 and CPU1), no Coherence Manager and no GIC; 64 KB instruction cache, 32 KB data cache, 128 KB L2.
- **Clocks**: `Board: RTL9603CVD MIPS interAptiv UP:1050MHz LX:200MHz DDR2:525MHz`.
- **Software**: the stock firmware runs Linux 4.4.140.

The [Digisol DG-GR6011](/ont-digisol-dg-gr6011) has the same CPU, clocks and L2 cache, with 64 MB of DDR2 inside the package and a 16 MB SPI NOR; its kernel prints the chip id as `0x96032000`. The device tree of its firmware says `rtk,9607c`, so this name alone does not mean an RTL9607C.

## RTL9603CVD devices

<ChipsetDevices die="RTL9603CVD" />

# RTL9607C

A MIPS interAptiv SoC with two cores, for box ONTs and routers with USB and POTS, code name "ApolloPro"[^rtl960x-families], with the driver `dal_rtl9607c`. The plain RTL9603C, at 900 MHz and with one core[^wikidevi-soc], is a version of this die, and the RTL8198D of the WiFi routers is the same SoC[^openwrt-20064].

- **CPU**: two MIPS interAptiv cores (MIPS32 Release 2) with two VPEs each, so Linux sees four CPUs; 64 KB instruction cache, 32 KB data cache, 256 KB L2; MIPS GIC and Cluster Power Controller, unlike the RTL9603CVD. The Bismarck preloader prints a clock for each core: `CPU0 1150MHz, CPU1 600MHz, DDR3 666MHz, LX 200MHz, SRAM 500MHz, SPIF 100MHz` on the BT-PON BT-G711AX[^openwrt-20064]. Also measured: 900 MHz for CPU0 on an RTL9607Cv2 router with 256 MB[^uboot-rtl9607c]; 300 MHz, 597.60 BogoMIPS on the [LEOX LXT-240G-C1](/ont-leox-lxt-240g-c1).
- **Two generations**: the list of Anime4000[^rtl960x-families] separates the first one (RTL9607C-VA, RTL9606C-VA, RTL8198D-VE), at about 900 MHz, from the second one (RTL9607C-VB, RTL9606C-VB, RTL8198D-VG), at 1150 MHz. Both are sold with 128, 256 or 512 MB of RAM.
- **Memory and flash**: DDR2 or DDR3 (the preloader supports both); the routers checked boot from a 128 MB SPI-NAND with UBI (ESMT F50L1G41LB on the RTL9607Cv2 router).

## RTL9607C stock firmwares

All with an SMP kernel built with the Realtek MSDK. There is no open firmware for the ONTs; OpenWrt runs on some routers[^openwrt-20064].

| Device (firmware)                                    | Kernel and SDK                          |
| ---------------------------------------------------- | --------------------------------------- |
| [LEOX LXT-240G-C1](/ont-leox-lxt-240g-c1) (V4.1.1L6) | 4.4.140, MSDK 4.8.5                     |
| Electra G22 router                                   | 4.4.140, MSDK 4.8.5[^rtl9607c-dumps]    |
| Electra F30AX router                                 | 5.10.70, MSDK 10.3.0[^rtl9607c-dumps]   |

## RTL9607C devices

<ChipsetDevices die="RTL9607C" />

# RTL8277C

The Cortina Access CA8277C, code name "Taurus", chip ID `0x6706`[^forum-elnath], with the network engine of the [Cortina Access](/chipset-cortina-access) SoCs. It is sold under several names, for GPON, for XG(S)-PON and for routers without PON.

## RTL8277C subtypes

The `diag` tool of the stock firmware of the [Zyxel PX5311-R0](/ont-zyxel-px5311-r0) recognizes a single chip, RTL8277C (`0x8277C000`), and then prints its subtype[^regen]; the Realtek SDK lists a few more[^rtk-sdk]:

| Subtype | Name      | PON                   |
| ------- | --------- | --------------------- |
| `0x4d2` | RTL8277C  |                       |
| `0x040` | RTL9607DQ | GPON, EPON            |
| `0x210` | RTL9607DM | GPON, EPON            |
| `0x220` | RTL9607DS | GPON, EPON            |
| `0x010` | RTL9617C  | XG(S)-PON, 10G-EPON   |
| `0x030` | RTL9615C  | XG(S)-PON, 10G-EPON   |
| `0x100` | RTL9619   | XG(S)-PON, 10G-EPON   |
| `0x110` | RTL9619C  | XG(S)-PON, 10G-EPON   |
| `0x240` | RTL9617CM (RTL9607CM in `diag`) | |
| `0x080` | RTL8198XB  |                      |
| `0x280` | RTL8198XBL |                      |

The PON column comes from the Realtek numbering, not from `diag`: the RTL960x are the GPON and EPON chips, the RTL961x the XG(S)-PON and 10G-EPON ones, such as the [RTL9615C](/chipset-cortina-access). Where the column is empty the PON is not known; the chip `0x240` has two names.

This is why the sources name the chip of the PX5311-R0 in different ways: RTL9607DQ[^forum-taurus], RTL9617C[^ap-gist] or RTL9607C[^regen] (the last one is a different die, with a MIPS CPU). The PX5311-R0 is a GPON ONT, so RTL9607DQ is the name that fits.

## RTL8277C hardware

From the stock firmware of the PX5311-R0:

- **CPU**: four ARM Cortex-A55, up to 1.2 GHz. The clock can be set from 400 to 1200 MHz, and some firmwares keep it at 1 GHz[^openxpon-g01].
- **Boot chain**: U-Boot "Taurus 2020.01", which boots a FIT image with `bootm`[^forum].
- **Addresses**: UART at `0xf43291b0`, GPIO at `0xf43292c0`, thermal sensor at `0xf4320264`. The RTL9607F has the UART at `0xf43291c0`.
- **Software**: Linux 5.10.138; the device tree is `compatible = "realtek,taurus"`, and the hardware NAT module is `fc_8277c.ko`.

The [D-Link DPN-FX3060V](/router/ont-d-link-dpn-fx3060v) is another RTL9607DQ router, with the CPU at 1 GHz, 256 MB of SPI-NAND and Linux 5.10.70. Its revision A1 has only Gigabit ports, while the B1 adds an RTL8221B for the 2.5 Gbps port.

The die is not only in the ONTs: the HSGQ G01 is a small GPON OLT with an RTL8277C, one GPON port, four Gigabit ports and a 10G SFP+ port[^openxpon-g01].

## RTL8277C devices

<ChipsetDevices die="RTL8277C" />

# RTL9607F

An ARM SoC with the Cortina Access network engine (see [Cortina Access](/chipset-cortina-access)), as the RTL8277C, and not the Luna one of the older chips. Its code name is "Elnath"; it is not the "Taurus" of the [RTL8277C](#rtl8277c), which has several register blocks at other offsets (QM table, NI_HV/MCE, ARB tables)[^forum-elnath]. Measured on the Zyxel PX5311-R1 (sold by Airtel as AOT5222ZY)[^openwrt-plus] and on the Aidata WR854GVR router[^forum-elnath]:

- **SoC**: "Elnath", chip ID `0x6900`, revision 67; the stock Linux of the PX5311-R1 drives it as a Cortina `ca_soc`.
- **CPU**: two ARM Cortex-A55 at 1.2 GHz (AArch64, ARMv8.2-A), with a clock that can go down to 500 MHz[^openxpon-x400axf], plus three RISC-V packet engines (PE) at 800 MHz for the network offload[^forum-elnath].
- **Boot chain**: BL1 v1.5 `ELNATH_TAPEOUT_1_0` in ROM, BL2/BL31 TF-A v1.5, U-Boot 2022.10 "Elnath-SoC", which boots a FIT image with `bootm`[^forum-elnath].
- **Memory and flash**: 512 MB, 512 MB SPI-NAND (Micron MT29F4G01ABAFD) with the system in UBI, A/B slots, a `pon_info` partition with the GPON optical calibration and a `mrd` partition with MACs and serial number.
- **Other**: USB 3.0 and USB 2.0, a Cortina thermal sensor, two UARTs at 115200.
- **Software**: the [Nokia G-010G-D](/ont-nokia-g-010g-d) (RTL9607FS) runs the Realtek Unified SDK 2.2.0; the WR854GVR runs Linux 5.10.70[^forum-elnath].

## RTL9607F devices

<ChipsetDevices die="RTL9607F" />

# Devices with an unknown die

<ChipsetDevices die="unknown" />

# Flash layouts

The stock firmwares use two kinds of flash layout, both with two firmware banks (the ONT boots the other bank if an update fails).

## CIG

Used by the CIG boards and their rebadges (Nokia, D-Link, ZTE), on a 16 MB SPI NOR flash:

- the boot loader at the start of the flash, then the factory and configuration data;
- Image A at 0x200000 and Image B at 0x900000, each a big-endian cramfs with the kernel (`/uImage`) inside it.

The boot loader prints its version at power on (`Flash bootload version is 3.09.08`). The 3.04 series of the G-010G-P and G-010G-Q is built from the Realtek RTL9601B template, the 3.09 series of the G-010G-T and G-010G-R from the RTL9602C one.

## Luna

The layout of the Realtek Luna SDK, used by most of the other vendors. The partitions are `boot`, `env`, `env2`, `config`, then `k0`/`r0` (kernel and root filesystem of the first bank) and `k1`/`r1` (second bank); the kernel is a U-Boot uImage, the root filesystem a squashfs. The U-Boot variables `sw_active`, `sw_tryactive` and `sw_commit` choose the bank.

### Luna, NOR

| Partition   | ODI DFP-34X-2C2 (8 MB) | Vantiva AFM0002         | UFiber UF-Instant (16 MB) |
| ----------- | ---------------------- | ----------------------- | ------------------------- |
| boot        | 256 KB                 | 256 KB                  | 256 KB                    |
| env, env2   | 8 KB each              | 8 KB each               | 8 KB each                 |
| config      | 240 KB                 | 240 KB                  | 240 KB                    |
| k0, k1      | 1328 KB each           | 3 MB each               | 3 MB each                 |
| r0, r1      | 2512 KB each           | 4.75 MB each            | 4800 KB each              |
| hw, sec     |                        |                         | 64 KB each                |

On the UF-Instant the read-only `hw` partition holds the factory calibration of its RTL8290 ("Europa") laser driver, `europa.data` (1600 bytes), and a copy of it is in `config`. The stock driver `europa_drv.ko` loads it at boot: the A0h and A2h pages of the SFP EEPROM at 0 and 256, an image of the laser driver registers `0x200`-`0x27f` at 512, the APD table at 768 and the bias and modulation table by temperature at 1024. The RTL8290B of the other sticks keeps its calibration in `rtl8290b.data` with another layout.

### Luna, NAND

| Partition   | Genexis FT-G2110C-2.5G (128 MB) |
| ----------- | ------------------------------- |
| env, env2   | 128 KB each                     |
| config      | 24 MB                           |
| k0, k1      | 8 MB each                       |
| r0, r1      | 42.25 MB each                   |

The `env`, `env2` and `config` partitions of the [Vantiva AFM0003](/ont-technicolor-afm0003) have the same sizes.

# Slow upload

With the 2.5G modes the upload can be much slower than with the ONT of the ISP, mostly when that ONT is also Realtek based: the OLT sends traffic management settings that the stick does not apply in the same way. The [Slow Upload Speed](https://github.com/Anime4000/RTL960x/blob/main/Docs/SlowUploadSpeed.md) guide of Anime4000 explains how to check it and what to try:

- another value of `OMCI_TM_OPT`, see for example [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2#getting-setting-the-omci-traffic-management-option);
- the bandwidth limits set by hand with `diag`, until the next reboot;
- on MikroTik, a limit on what the router sends to the stick, see [GPON upstream flooding](/mikrotik#gpon-upstream-flooding).

If the upload is slow only to the far servers the cause is usually the small buffer: see [Slow upload to far servers](/slow-upload).

# Firmware

<ChipsetFirmwares />

[^rtl960x]: *Hacking RTL960x*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x
[^wikidevi-soc]: *Realtek/SoC*, WikiDevi https://wikidevi.wi-cat.ru/Realtek/SoC
[^odi-identity]: *The die and the marketed part number are different names for the same chip*, AndreZiviani/odi-oss at 5d93cee https://github.com/AndreZiviani/odi-oss/blob/5d93ceed25865fc870985a5db42cec2c7aa6bc59/docs/kb/rtl9602c-chip-identity.md
[^forum-elnath]: Post 9 of *Support for Zyxel AOT-5221Zy (Realtek RTL9607F / Cortina CA8277C) GPON ONT*, OpenWrt Forum https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848/9
[^rtk-chip]: *sdk/include/hal/chipdef/chip.h*, jameywine/GPL-for-GP3000 at 5090fbc https://github.com/jameywine/GPL-for-GP3000/blob/5090fbcb6ba743dd7b1314811ef557bad0460147/linux-5.10.x/drivers/net/ethernet/realtek/rtl86900/sdk/include/hal/chipdef/chip.h
[^rtl960x-families]: *RTL960x Families and their subtypes*, Anime4000/RTL960x at 06d5618 https://github.com/Anime4000/RTL960x/blob/06d561854da8ce4450c6da12266c5fd3bf06d97d/README.md#rtl960x-families-and-their-subtypes
[^rtl9601-ds]: *RTL9601-CG Preliminary Datasheet*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/blob/main/Docs/RTL9601-CG_Datasheet_Pre-1.0.pdf
[^rtl9602c-die]: *ODI Realtek DFP-34X-2C2: add the odi-oss open firmware*, hack-gpon/hack-gpon.github.io#538 https://github.com/hack-gpon/hack-gpon.github.io/pull/538#issuecomment-7116400087
[^rtk-sdk]: *sdk/include/dal*, `dal_rtl*_switch.h`, jameywine/GPL-for-GP3000 at 5090fbc https://github.com/jameywine/GPL-for-GP3000/tree/5090fbcb6ba743dd7b1314811ef557bad0460147/linux-5.10.x/drivers/net/ethernet/realtek/rtl86900/sdk/include/dal
[^odi-gpio13]: *The module TX-disable line is SoC GPIO 13*, AndreZiviani/odi-oss at 5d93cee https://github.com/AndreZiviani/odi-oss/blob/5d93ceed25865fc870985a5db42cec2c7aa6bc59/docs/kb/dfp34x-laser-tx-disable-is-soc-gpio-13.md
[^reefos-gpio13]: *ubnt-wave-fiber-onu.dts*, micallan17/open-wave-fiber-onu-fw https://github.com/micallan17/open-wave-fiber-onu-fw/blob/5ea63eab30c075c1ff6ee47298ca02e74301e1e4/linux/arch/mips/boot/dts/realtek/ubnt-wave-fiber-onu.dts
[^rtl960x-fw]: *Firmware*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/tree/main/Firmware
[^ctn-gpon]: *CTN_GPON*, Troll338cz/CTN_GPON https://github.com/Troll338cz/CTN_GPON
[^nijika-toolchain]: *CLAUDE.md*, section Target, Anime4000/nijika-toolchain at ade3771 https://github.com/Anime4000/nijika-toolchain/blob/ade37710f3cf37e46f0f38deaf72bb61cfe4bf74/CLAUDE.md
[^rtl9602c-openwrt]: *README.md*, Mr-T-443/rtl9602c-openwrt at daa8998 https://github.com/Mr-T-443/rtl9602c-openwrt/blob/daa899855fdbfd91617a05df66edb34465dcbc44/README.md
[^openwrt-luna]: *rtl9603cvd.dtsi*, alphaonex86/openwrt at eb13ae7 https://github.com/alphaonex86/openwrt/blob/eb13ae79cec0dcab682aa36d1d9ed6fc4a6a4dcd/target/linux/realtek-luna/files-6.18/arch/mips/boot/dts/realtek-luna/rtl9603cvd.dtsi
[^openwrt-20064]: *realtek: add a new subtarget rtl9607c/rtl8198d with basic support*, openwrt/openwrt#20064 https://github.com/openwrt/openwrt/pull/20064
[^uboot-rtl9607c]: *RTL9607Cv2 U-Boot*, martiancomputer/uboot-rtl9607c at 833adc8 https://github.com/martiancomputer/uboot-rtl9607c/tree/833adc8fe6299f809da6681c98c8b599490ce6c9
[^rtl9607c-dumps]: *rtl9607c-router-dumps*, ProMix0/rtl9607c-router-dumps at c4d6840 https://github.com/ProMix0/rtl9607c-router-dumps/tree/c4d6840e7f6e20fbd710f2830070e4a787c30b34
[^regen]: *Airtel AOT5221ZY (Zyxel PX5311-R0) Reverse Engineering & Unlock Toolkit*, REGEN-HALOGEN at bb88358 https://github.com/REGEN-HALOGEN/Airtel-Fiber-Zyxel-AOT5221ZY-router-Reverse-Engineering/tree/bb88358bb5416f6e1016239ec00fc802404b4d57
[^forum-taurus]: Post 11 of *Support for Zyxel AOT-5221Zy (Realtek RTL9607F / Cortina CA8277C) GPON ONT*, OpenWrt Forum https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848/11
[^ap-gist]: *How to Turn the Airtel AOT5221ZY (Zyxel PX5311-R0) into a Rock-Solid Wi-Fi 6 Access Point*, adrijshikhar https://gist.github.com/adrijshikhar/6243fc1071990022e3b6e351d9530c21
[^openxpon-g01]: *RTL8277C HSGQ G01, Certificate of conformance*, OpenXpon, 1 January 2027 https://openxpon.confiabits.com/RTL8277C/HSGQ/G01/certificate.pdf, and the list of the OLTs in https://openxpon.confiabits.com/
[^forum]: *Support for Zyxel AOT-5221Zy (Realtek RTL9607F / Cortina CA8277C) GPON ONT*, OpenWrt Forum https://forum.openwrt.org/t/support-for-zyxel-aot-5221zy-realtek-rtl9607f-cortina-ca8277c-gpon-ont/252848
[^openwrt-plus]: *docs/HARDWARE.md*, anxkhn/openwrt-plus at 680b086 https://github.com/anxkhn/openwrt-plus/blob/680b0865064c4541f53e2e7bb74cf5046b2da04c/docs/HARDWARE.md
[^openxpon-x400axf]: *RTL9607F HSGQ X400AXF, Certificate of conformance*, OpenXpon https://openxpon.confiabits.com/RTL9607F/HSGQ/X400AXF/certificate.pdf
