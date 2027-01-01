---
title: Realtek RTL960x
has_children: false
---

The Realtek RTL960x xPON SoCs: RTL9601 series (SFU ONTs and SFP ONTs), RTL9602/RTL9603 series (routers with integrated PON) and RTL9607 series (multi WAN SoCs for HGUs). The XGS-PON RTL9615C is a version of the Cortina CA8289, see [Cortina Access](/chipset-cortina-access).

The 2.5 Gbps chipsets are relatively recent, they became more common starting in 2020, and are used in many ONTs. Realtek offers an official SDK, Luna SDK, which offers very good performance in queue management, unfortunately it is not used by all devices based on these chipsets.

The Realtek xPON ICs (RTL9601, RTL9602, RTL9603, RTL9607 and the RTL8290 laser driver) support GPON, EPON and Active Fiber mode, and are distributed in Europe by [MEV Elektronik](https://shop.mev-elektronik.com/product/xpon-ics/).

The RTL960x family[^rtl960x]:

| Chipset    | Die        | Architecture              | Clock         | Cores           | Type    | Notes                                                         |
| ---------- | ---------- | ------------------------- | ------------- | --------------- | ------- | ------------------------------------------------------------- |
| RTL9601B   | RTL9601B   | Lexra                     | 100 MHz       | 1               | SFU     | First generation of GPON SFP ONTs, 1G only                    |
| RTL9601C1  | RTL9602C   | Lexra RLX5281             | 112 MHz       | 1               | SFU     | Second generation of GPON SFP ONTs, 1G and 2.5G (HSGMII)      |
| RTL9601D   | RTL9602C   | Lexra RLX5281             | 300 MHz       | 1               | SFU/HGU | Third generation of GPON SFP ONTs, 1G and 2.5G (HSGMII), built-in 1000Base-T PHY[^rtl9602c-die] |
| RTL9602C   | RTL9602C   | Lexra RLX5281             | 625 MHz       | 1               | SFU/HGU | Only in box ONTs                                              |
| RTL9603C   | RTL9607C   | MIPS interAptiv           | 900 MHz       | 1               | SFU/HGU | All-in-one                                                    |
| RTL9603CVD | RTL9603CVD | MIPS interAptiv           | 1050 MHz      | 1 (2 VPEs)      | SFU/HGU | All-in-one                                                    |
| RTL9607C   | RTL9607C   | MIPS interAptiv           | 1150 MHz      | 2 (4 VPEs)      | SFU/HGU | All-in-one, USB and POTS                                      |
| RTL9607D   |            | ARM Cortex-A55            | 1 GHz         | 2               | SFU/HGU | All-in-one                                                    |
| RTL9607DQ  |            | ARM64                     | 1 GHz         | 4               | SFU/HGU | All-in-one, optional 2.5GbE and POTS                          |
| RTL9607F   |            | ARM Cortex-A55            | 1.2 GHz       | 2               | SFU/HGU | All-in-one, Cortina "Taurus" platform, optional USB 3.0 and POTS |

The clocks of the RTL9601B, RTL9601C, RTL9601D and the cores of the RTL9603C and RTL9607D are those listed by WikiDevi[^wikidevi-soc], the RTL9607C ones come from the boot log of the BT-PON BT-G711AX[^openwrt-20064]; the others come from the boot logs and specs of the device pages. WikiDevi names the Lexra core of the RTL9601 chips LX5280, while the RTL9602C die units report `RLX5281` in `/proc/cpuinfo`. The RTL9601C and the RTL9601D are the same die, and the clock is set by the boot loader of the board: the CIG boot loaders of the [Nokia G-010S-Q](/ont-nokia-g-010s-q) (RTL9601CI) and of the [Nokia G-010G-R](/ont-nokia-g-010g-r) (RTL9601D) both report 112 MHz, the other RTL9601D boards 300 MHz.

The Die column is explained in [Chips and dies](#chips-and-dies); it is empty where no firmware was checked.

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

# Chips and dies

Realtek sells the same piece of silicon, the *die*, under several names: one per market, package or set of enabled features. What matters for a firmware is the die, not the name printed on the chip: the stock firmwares are built for a die, and a firmware written for one chip of a die can usually be moved to the other chips of the same die. The boards still differ (flash, GPIOs, optics, Ethernet PHY), so a firmware moved to another board still needs the settings of that board, and it has to come in the image format and the flash layout that the boot loader of that board reads: the CIG boot loader of the G-97 boards, for example, boots a uImage found inside a cramfs image, while the Luna U-Boot of the ODI sticks boots a bare uImage from the `k0`/`k1` partitions.

So far the RTL960x firmwares show four dies:

| Die      | Chips on the label                    | CPU                          | Ethernet                                  | Stock firmwares seen                          | Open firmwares                                        |
| -------- | ------------------------------------- | ---------------------------- | ----------------------------------------- | --------------------------------------------- | ----------------------------------------------------- |
| RTL9601B | RTL9601B                              | Lexra (Realtek RLX), 1 core  | 1 Gbps only                               | Luna SDK 1.x, Linux 2.6.30                    | none                                                  |
| RTL9602C | RTL9601C, RTL9601C1, RTL9601CI, RTL9601D, RTL9602C | Lexra RLX5281, 1 core, 300 MHz | 1 Gbps, 2.5 Gbps over HSGMII              | Luna SDK 1.9 (Linux 2.6.30), Luna SDK 3.3 (Linux 3.18) | [odi-oss](/firmware-odi-oss), [ReefOS](/firmware-reefos) (RTL9601D boards) |
| RTL9607C | RTL9607C, RTL9603C, RTL8198D | MIPS interAptiv, 2 cores, 4 VPEs | 1 Gbps, optional 2.5 Gbps | Linux 4.4 and 5.10 (SMP, MSDK) | [rtl960x-openwrt-xpon](https://github.com/fluffdotrip/rtl960x-openwrt-xpon) (routers), [OpenWrt](https://github.com/openwrt/openwrt/tree/main/target/linux/realtek/rtl960x) `realtek/rtl960x` |
| RTL9603CVD | RTL9603CVD                          | MIPS interAptiv, 1 core, 2 VPEs |                   | Linux 4.4.140                   | none                                                  |

## How to tell the die of a device

The switch driver of the Luna SDK is built for one die, and the names of its functions carry the die: `dal_rtl9601b_*`, `dal_rtl9602c_*`, `dal_rtl9607c_*`. Depending on the firmware, the driver is in the kernel module `rtk.ko`, in the library `/lib/librtk.so`, or in both. From the shell of the stick or ONT, this prints the die:

```sh
for d in rtl9601b rtl9602c rtl9603cvd rtl9607c; do
  grep -rlq dal_$d /lib/librtk.so /lib/modules 2>/dev/null && echo $d
done
```

The same check works on a firmware image or a flash dump, after extracting its root filesystem.

## RTL9601B

The first GPON chip of the family, for SFP sticks and box ONTs, with its own die: its driver shares nothing with the later chips.

- **CPU and software**: Lexra (Realtek RLX) core; the stock firmwares run Luna SDK 1.x (up to 1.7.1 seen) with Linux 2.6.30.9.
- **Memory**: 32 MB DDR2 at 325 MHz ([Vantiva AFM0002](/ont-technicolor-afm0002), [Nokia G-010G-Q](/ont-nokia-g-010g-q)).
- **Ethernet**: 1 Gbps only, no 2.5 Gbps mode.
- **Open firmwares**: none, and the open firmwares of the RTL9601D do not run on it: its switch and PON MAC drivers would have to be written from scratch.

## RTL9601C and RTL9601CI

The RTL9601C chips are the RTL9602C die: the Realtek tools list the RTL9601C as a subtype of the RTL9602C[^rtl9602c-die], stored in the eFuse of the chip. RTL9601C1 is the name used in some community lists.

- **CPU and software**: as the RTL9601D. The stock firmwares seen run Luna SDK 1.9 (Linux 2.6.30.9) or Luna SDK 3.3 (Linux 3.18.24).
- **Memory**: 32 MB on the CIG, D-Link and Vantiva/LEOX sticks, 64 MB on the UF-Instant, V-SOL V2801F, T&W TWCGPON657 and CarlitoxxPro sticks.
- **Ethernet**: 1 Gbps, and 2.5 Gbps over HSGMII on some sticks, often only with a modded firmware (see the table above).
- **Differences from the RTL9601D**: the PON SerDes setup, see [Notes for firmware developers](#notes-for-firmware-developers).
- **Open firmwares**: none tested on an RTL9601C or RTL9601CI. odi-oss and ReefOS drive the same die, but they are built for their RTL9601D boards (flash layout, GPIOs, optics) and do not make the PON SerDes choice of the RTL9601C: flashing them on an RTL9601C stick is untested.
- **End of life**: Realtek stops making the RTL9601C and RTL9601CI at the end of November 2026.

## RTL9601D

The RTL9601D is the RTL9602C die too, as found on the [ODI Realtek DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2)[^rtl9602c-die].

- **CPU and software**: Lexra RLX5281 core. The boot loader prints the clocks at power on: `CPU:300MHz, LX:200MHz, MEM:325MHz, Type:DDR2` on the [Ubiquiti Wave Fiber ONU](/ont-ufiber-wave-fiber-onu), 300 MHz also on the Innbox G23, Tenda HG1, Comtrend GRG-4284 and FS.com ONU1710-1G; the CIG boot loader 3.09.08 of the [Nokia G-010G-R](/ont-nokia-g-010g-r) prints `CPU:112MHz`, and its kernel measures 110 BogoMIPS. The stock firmwares seen run Luna SDK 1.9 (Linux 2.6.30.9) or Luna SDK 3.3 (Linux 3.18.24).
- **Memory**: DDR2 at 325 MHz inside the package, 32 MB on most boards, 64 MB on the Wave Fiber ONU, the V-SOL V2802RH and some ODI DFP-34X-2C2.
- **Ethernet**: 2.5 Gbps over HSGMII, straight to the host on the SFP sticks, through an external 2.5G PHY (Realtek RTL8221B or RTL8226B) on the box ONTs. The RTL9601D is also used in standalone GPON ONTs with a single Gigabit Ethernet port, such as the [Innbox G23+](/ont-iskratel-innbox-g23-plus/) and the [Nokia G-010G-R](/ont-nokia-g-010g-r). The [PCB](/assets/img/innbox-g23-plus/pcb-reverse-side.jpg) of the Innbox G23+ is marked `GP601R-V3 R1V1`; the G-010G-R uses the Gigabit PHY built into the chip, which its stock firmware picks from the board type (the G-010G-T, same firmware, uses its RTL8221B instead).
- **Laser TX disable**: on several boards SoC GPIO 13 is the TX disable line of the optics, active high (high means no light): [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2)[^odi-gpio13], [Ubiquiti Wave Fiber ONU](/ont-ufiber-wave-fiber-onu)[^reefos-gpio13], and the CIG boards ([CIG G-97CP](/ont-cig-g-97cp), [ZTE F6005](/ont-zte-f6005), [Nokia G-010G-T](/ont-nokia-g-010g-t)), whose stock GPON driver drives GPIO 13 low to turn the laser on.
- **Block diagrams**: [ODI Realtek DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2#architecture) (SFP stick), [CIG G-97CP](/ont-cig-g-97cp#architecture) / [ZTE F6005](/ont-zte-f6005#architecture) / [Nokia G-010G-T](/ont-nokia-g-010g-t#architecture) (box ONT with Semtech GN25L95 and RTL8221B) and [TP-Link XZ005-G6](/ont-tplink-xz005-g6#architecture) (box ONT with UX3320S BOSA and RTL8221B). For the RTL9601CI on the HiSense LTE3415-SH+ board see [Vantiva AFM0003](/ont-technicolor-afm0003#architecture).
- **Open firmwares**: full GPON replacements (OMCI, web UI), each for its own boards only: [odi-oss](/firmware-odi-oss) for the ODI DFP-34X-2C2 and its clones (DFP-34X-2C3, Luleey LL-XS2510, HSGQ XPON stick), [ReefOS](/firmware-reefos) for the [Ubiquiti Wave Fiber ONU](/ont-ufiber-wave-fiber-onu) and the same ODI sticks. Neither runs on the [ZTE based DFP-34X-2C2](/ont-odi-zte-dfp-34x-2c2) nor on the other RTL9601D boards (CIG G-97, ZTE F6005, TP-Link XZ005-G6, Genexis), whose flash layout and optics differ.

## RTL9607C

A MIPS interAptiv SoC with two cores, for box ONTs and routers; a different die from the RTL9601 chips. The plain RTL9603C is a subtype of this die; the RTL9603CVD is not, see below. The RTL8198D of the WiFi routers is the same SoC[^openwrt-20064].

- **CPU**: two MIPS interAptiv cores (MIPS32 Release 2) with two VPEs each, so Linux sees four CPUs; 64 KB instruction cache, 32 KB data cache, 256 KB L2; MIPS GIC and Cluster Power Controller, unlike the RTL9603CVD. The Bismarck preloader prints a clock for each core: `CPU0 1150MHz, CPU1 600MHz, DDR3 666MHz, LX 200MHz, SRAM 500MHz, SPIF 100MHz` on the BT-PON BT-G711AX[^openwrt-20064]. Also measured: 900 MHz for CPU0 on an RTL9607Cv2 router with 256 MB[^uboot-rtl9607c]; 300 MHz, 597.60 BogoMIPS on the [LEOX LXT-240G-C1](/ont-leox-lxt-240g-c1).
- **Memory and flash**: DDR2 or DDR3 (the preloader supports both); the routers checked boot from a 128 MB SPI-NAND with UBI (ESMT F50L1G41LB on the RTL9607Cv2 router).
- **Software**: all with the `dal_rtl9607c` driver and an SMP kernel built with the Realtek MSDK.
  - [LEOX LXT-240G-C1](/ont-leox-lxt-240g-c1) firmware V4.1.1: Linux 4.4.140, MSDK 4.8.5.
  - Electra G22 router: Linux 4.4.140, MSDK 4.8.5[^rtl9607c-dumps].
  - Electra F30AX router: Linux 5.10.70, MSDK 10.3.0[^rtl9607c-dumps].
- **Open firmwares**: nothing replaces the stock firmware of an ONT yet. OpenWrt boots on some RTL9607C and RTL8198D routers as a router (subtarget [`realtek/rtl960x`](https://github.com/openwrt/openwrt/tree/main/target/linux/realtek/rtl960x), from [openwrt#20064](https://github.com/openwrt/openwrt/pull/20064): Alphion ASEE-1447, BT-PON BT-G711AX, Bananapi BPi-RT2, Buffalo WSR-1500AX2S, Eltex RG-5520), but without a switch driver only the CPU port works and there is no GPON.
- **For developers**: stock NAND dumps and dump/restore scripts in [rtl9607c-router-dumps](https://github.com/ProMix0/rtl9607c-router-dumps), a mainline U-Boot started by the stock Bismarck preloader in [uboot-rtl9607c](https://github.com/martiancomputer/uboot-rtl9607c), and the [rtl960x-openwrt-xpon](https://github.com/fluffdotrip/rtl960x-openwrt-xpon) port.

## RTL9603CVD

A die of its own, chip id `0x96030003`, despite the RTL9603 name. Measured on the LANLY G24W from its boot log[^openwrt-luna]:

- **CPU**: one MIPS interAptiv core with two VPEs (Linux sees CPU0 and CPU1), no Coherence Manager and no GIC; 64 KB instruction cache, 32 KB data cache, 128 KB L2.
- **Clocks**: `Board: RTL9603CVD MIPS interAptiv UP:1050MHz LX:200MHz DDR2:525MHz`.
- **Software**: the stock firmware runs Linux 4.4.140.

## RTL9607F

An ARM SoC built on the Cortina Access "Taurus" platform of the RTL9615C (see [Cortina Access](/chipset-cortina-access)), not on the Luna one of the chips above. Measured on the Zyxel PX5311-R1 (sold by Airtel as AOT5222ZY)[^openwrt-plus]:

- **SoC**: Linux names it "Elnath" and drives it as a Cortina "Taurus" `ca_soc`, chip ID `0x6900`, revision 67.
- **CPU**: two ARM Cortex-A55 at 1.2 GHz (AArch64, ARMv8.2-A), plus three ARM packet engines at 800 MHz for the network offload (`ca_ne`, `ca_rtk`, `fc_mgr`).
- **Memory and flash**: 512 MB, 512 MB SPI-NAND (Micron MT29F4G01ABAFD) with the system in UBI, A/B slots, a `pon_info` partition with the GPON optical calibration and a `mrd` partition with MACs and serial number.
- **Other**: USB 3.0 and USB 2.0, a Cortina thermal sensor, two UARTs at 115200.
- **Open firmwares**: none; upstream OpenWrt does not support it. The [Nokia G-010G-D](/ont-nokia-g-010g-d) uses an RTL9607FS with the Realtek Unified SDK 2.2.0.

## Stock firmwares checked

| Device (firmware)                                                   | Chip on the label | Driver         | Kernel and SDK                | Flash layout                    |
| ------------------------------------------------------------------- | ----------------- | -------------- | ----------------------------- | ------------------------------- |
| [Nokia G-010G-P](/ont-nokia-g-010g-p)                               | RTL9601B          | `dal_rtl9601b` | 2.6.30.9                      | [CIG](#cig), boot loader 3.04.09 |
| [Nokia G-010G-Q](/ont-nokia-g-010g-q)                               | RTL9601B          | `dal_rtl9601b` | 2.6.30.9                      | [CIG](#cig), boot loader 3.04.30 |
| [Vantiva AFM0002](/ont-technicolor-afm0002) (V1.7.8)                | RTL9601B          | `dal_rtl9601b` | 2.6.30.9, Luna SDK 1.7.1      | [Luna, NOR](#luna-nor)          |
| [D-Link DPN-100 rev C1](/ont-d-link-dpn-100-rev-c1)                 | RTL9601CI         | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0      | [CIG](#cig)                     |
| [LEOX LXT-010S-H](/ont-leox-lxt-010s-h) (V3.3.4L4)                  | RTL9601CI         | `dal_rtl9602c` | 3.18.24, Luna SDK 3.3.4       | [Luna, NAND](#luna-nand)        |
| [Vantiva AFM0003](/ont-technicolor-afm0003) (V1_7_8_220201)         | RTL9601CI         | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0      | [Luna, NAND](#luna-nand)        |
| [UFiber UF-Instant](/ont-ufiber-uf-instant) (v4.1.0)                | RTL9601CI         | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0      | [Luna, NOR](#luna-nor)          |
| [V-SOL V2801F](/ont-vsol-v2801f), [T&W TWCGPON657](/ont-t-w-twcgpon657) (V1.9.0-240204) | RTL9601CI | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0 |                  |
| [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2) (V1.0-220414 to V1.1.4-250620) | RTL9601D | `dal_rtl9602c` | 2.6.30.9                | [Luna, NOR](#luna-nor)          |
| [Nokia G-010G-T](/ont-nokia-g-010g-t) (3FE49717AOCK12)              | RTL9601D          | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0      | [CIG](#cig), boot loader 3.09.08 |
| CIG firmware R4.2.137.125                                           | RTL9601D          | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0      | [CIG](#cig)                     |
| [ZTE F6005](/ont-zte-f6005) (V6.0.10P4N03)                          | RTL9601D          | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0      | [CIG](#cig)                     |
| [Iskratel Innbox G23](/ont-iskratel-innbox-g23) (V1.9.0-231206)     | RTL9601D          | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0      |                                 |
| [Tenda HG1](/ont-tenda-hg1) (V1.9.0-240416)                         | RTL9601D          | `dal_rtl9602c` | 2.6.30.9, Luna SDK 1.9.0      | [Luna](#luna)                   |
| [Comtrend GRG-4284](/ont-comtrend-grg-4284) (CTN-1.1.4b6)           | RTL9601D          | `dal_rtl9602c` | 3.18.24, Luna SDK 3.3.0       | [Luna](#luna)                   |
| [Genexis FT-G2110C-2.5G](/ont-genexis-ft-g2110c-2.5g) (C-5.7.x)     | RTL9601D          | `dal_rtl9602c` | 3.18.24, Luna SDK 3.3.0       | [Luna, NAND](#luna-nand)        |
| [LEOX LXT-240G-C1](/ont-leox-lxt-240g-c1) (V4.1.1L6)                | RTL9607C          | `dal_rtl9607c` | 4.4.140                       |                                 |

Most of these firmwares are in the collections of Anime4000[^rtl960x-fw] and Troll338cz[^ctn-gpon]. The update images of the [V-SOL V2802RH](/ont-vsol-v2802rh) could not be checked: past the web pages (LZMA blocks) and the pictures, the system part has no known header and reads as random data, likely encrypted.

## Flash layouts

The stock firmwares use two kinds of flash layout, both with two firmware banks (the ONT boots the other bank if an update fails).

### CIG

Used by the CIG boards and their rebadges (Nokia, D-Link, ZTE), on a 16 MB SPI NOR flash:

- the boot loader at the start of the flash, then the factory and configuration data;
- Image A at 0x200000 and Image B at 0x900000, each a big-endian cramfs with the kernel (`/uImage`) inside it.

The boot loader prints its version at power on (`Flash bootload version is 3.09.08`). The 3.04 series of the G-010G-P and G-010G-Q is built from the Realtek RTL9601B template, the 3.09 series of the G-010G-T and G-010G-R from the RTL9602C one.

### Luna

The layout of the Realtek Luna SDK, used by most of the other vendors. The partitions are `boot`, `env`, `env2`, `config`, then `k0`/`r0` (kernel and root filesystem of the first bank) and `k1`/`r1` (second bank); the kernel is a U-Boot uImage, the root filesystem a squashfs. The U-Boot variables `sw_active`, `sw_tryactive` and `sw_commit` choose the bank.

#### Luna, NOR

| Partition   | ODI DFP-34X-2C2 (8 MB) | Vantiva AFM0002         | UFiber UF-Instant (16 MB) |
| ----------- | ---------------------- | ----------------------- | ------------------------- |
| boot        | 256 KB                 | 256 KB                  | 256 KB                    |
| env, env2   | 8 KB each              | 8 KB each               | 8 KB each                 |
| config      | 240 KB                 | 240 KB                  | 240 KB                    |
| k0, k1      | 1328 KB each           | 3 MB each               | 3 MB each                 |
| r0, r1      | 2512 KB each           | 4.75 MB each            | 4800 KB each              |
| hw, sec     |                        |                         | 64 KB each                |

On the UF-Instant the read-only `hw` partition holds the factory calibration of the RTL8290B laser driver (`europa.data`), a copy of it is in `config`.

#### Luna, NAND

| Partition   | Genexis FT-G2110C-2.5G (128 MB) |
| ----------- | ------------------------------- |
| env, env2   | 128 KB each                     |
| config      | 24 MB                           |
| k0, k1      | 8 MB each                       |
| r0, r1      | 42.25 MB each                   |

The `env`, `env2` and `config` partitions of the [Vantiva AFM0003](/ont-technicolor-afm0003) have the same sizes.

[^rtl9602c-die]: *ODI Realtek DFP-34X-2C2: add the odi-oss open firmware*, hack-gpon/hack-gpon.github.io#538 https://github.com/hack-gpon/hack-gpon.github.io/pull/538#issuecomment-7116400087
[^rtl960x-fw]: *Firmware*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/tree/main/Firmware
[^ctn-gpon]: *CTN_GPON*, Troll338cz/CTN_GPON https://github.com/Troll338cz/CTN_GPON
[^odi-gpio13]: *The module TX-disable line is SoC GPIO 13*, AndreZiviani/odi-oss https://github.com/AndreZiviani/odi-oss/blob/main/docs/kb/dfp34x-laser-tx-disable-is-soc-gpio-13.md
[^reefos-gpio13]: *ubnt-wave-fiber-onu.dts*, micallan17/open-wave-fiber-onu-fw https://github.com/micallan17/open-wave-fiber-onu-fw/blob/main/linux/arch/mips/boot/dts/realtek/ubnt-wave-fiber-onu.dts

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

- **CPU and toolchains.** All the Lexra chips above run on the Realtek RLX board support of the Luna SDK (`arch/rlx/bsp_rtl8686`), the RTL9601B as the RTL9602C die. The Luna SDK 1.x firmwares use Linux 2.6.30.9 built with RSDK 1.5.6 (GCC 4.4.6), the Luna SDK 3.3 firmwares Linux 3.18.24 built with RSDK 4.8.5 (GCC 4.8.5).
- **Instruction set of the RLX5281.** The core implements parts of several MIPS levels, with PRId `0x0000dc02`[^nijika-toolchain] (ODI DFP-34X-2C2 units report `RLX5281 V0.2`[^rtl9602c-openwrt]). Measured on a unit by ODI OSS[^uboot-rtl9607c]: *RTL9607Cv2 U-Boot*, martiancomputer/uboot-rtl9607c https://github.com/martiancomputer/uboot-rtl9607c
[^rtl9607c-dumps]: *rtl9607c-router-dumps*, ProMix0/rtl9607c-router-dumps https://github.com/ProMix0/rtl9607c-router-dumps
[^openwrt-luna]: *realtek-luna* OpenWrt target, `rtl9603cvd.dtsi`, simonebortolin/openwrt https://github.com/simonebortolin/openwrt/tree/ccr-7c1ca0bb-bfed80/target/linux/realtek-luna
[^openwrt-20064]: *realtek: add a new subtarget rtl9607c/rtl8198d with basic support*, openwrt/openwrt#20064 https://github.com/openwrt/openwrt/pull/20064
[^openwrt-plus]: *Hardware & Partition Reference - Airtel Zyxel AOT5222ZY (PX5311-R1)*, anxkhn/openwrt-plus https://github.com/anxkhn/openwrt-plus/blob/main/docs/HARDWARE.md
[^wikidevi-soc]: *Realtek/SoC*, WikiDevi https://wikidevi.wi-cat.ru/Realtek/SoC
[^nijika-toolchain]:
  - run: MIPS-I, `lwl` `lwr` `swl` `swr`, `movz` `movn`, `ll` `sc` `sync`, `madd`;
  - trap (reserved instruction): `mul`, `clz`, `teq`, `beql`, `bnel`;
  - run with a wrong result: `bltzl`, whose delay slot always runs and whose branch is never taken.

  A load between a `mult` or `div` and its `mflo` or `mfhi` is reported to corrupt HI or LO. A stock MIPS toolchain emits all of these, so the open toolchains build with `-march=mips2 -mno-branch-likely -mdivide-breaks` (`-march=mips1` for programs without a libc) and check every binary for the denied instructions: [odi-toolchain](https://github.com/AndreZiviani/odi-toolchain), [nijika-toolchain](https://github.com/Anime4000/nijika-toolchain). A kernel can also emulate the trapping instructions, at the cost of one exception each.
- **OpenWrt.** Experimental OpenWrt ports for the RTL9602C die: [rtl9602c-openwrt](https://github.com/Mr-T-443/rtl9602c-openwrt) (OpenWrt and LuCI over the odi-oss drivers, on an ODI DFP-34X-2C2) and [alphaonex86/openwrt](https://github.com/alphaonex86/openwrt).
- **PON SerDes on the RTL9602C die.** The stock driver picks one of three PON SerDes setups at run time, from the chip revision and from the chip subtype stored in the eFuse: the first setup below revision 2; from revision 2, a third setup on the RTL9601C subtypes and a second one on the other chips (RTL9601D, RTL9602C). A firmware moved between an RTL9601D and an RTL9601C/CI has to make the same choice.

# Devices

<ChipsetDevices />

# Firmware

<ChipsetFirmwares />

[^rtl960x]: *Hacking RTL960x*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x
[^nijika-toolchain]: *nijika-toolchain*, Anime4000/nijika-toolchain https://github.com/Anime4000/nijika-toolchain
[^rtl9602c-openwrt]: *RTL9602C OpenWrt development*, Mr-T-443/rtl9602c-openwrt https://github.com/Mr-T-443/rtl9602c-openwrt
