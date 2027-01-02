---
title: Huawei HG8010H 
has_children: false
parent: Huawei
sdk: Huawei Dopra Linux
pon: GPON, EPON
---

# Hardware Specifications

|              |                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------- |
| Vendor/Brand | Huawei                                                                                         |
| Model        | HG8010H                                                                                        |
| ODM          | ✅                                                                                             |
| Chipset      | [HiSilicon SD5116](/chipset-hisilicon)                                                         (v6: SD5117L) |
| Flash        | 128MiB (SLC NAND DS35Q1GA-IB)                                                                  |
| RAM          | 256MiB                                                                                         |
| CPU          | Hisilicon A9 dual core (ARMv7)                                                                 |
| System       | Dopra Linux                                                                                    |
| 2.5GBaseT    | No                                                                                             |
| Optics       | SC/APC and SC/UPC                                                                              |
| IP address   | 192.168.100.1                                                                                  |
| Web Gui      | ✅ user `root`, password `admin` or `adminHW` and user `telecomadmin`, password `admintelecom` (see [Default credentials](#default-credentials)) |
| SSH          |                                                                                                |
| Telnet       | After Enabling user `root`, password `admin` or `adminHW` (see [Default credentials](#default-credentials)) |
| Serial | 5-pin header **J2** (unpopulated); see [Serial (UART)](#serial-uart) |
| Form Factor  | ONT                                                                                            |

<OntDrawing name="huawei-hg8010h" />

## Serial (UART)

The v6 board (**HG8010XGE03 VER.A**, HiSilicon **SD5117L**) has an unpopulated 5-pin serial header labelled **J2**, near the top-right corner of the PCB.

<ImageFigure file="hg8010hv6_serial.jpg" alt="HG8010H v6 (HG8010XGE03) component side showing the J2 UART header" caption="HG8010H v6 component side (SD5117L). J2 is the unpopulated 5-pin header at the top-right. Serial-number sticker and data-matrix redacted." />

::: warning Pin functions not yet verified on this board
The header is silkscreened 1 to 5, with **pin 1 at the end farthest from the SoC** (toward the board corner / J2 label) and **pin 5 nearest the SoC**. Which pin carries TX / RX / GND / 3V3 / NC has **not been confirmed** on the HG8010XGE03 yet, so no per-pin mapping is given here.

Note the numbering runs opposite to the sibling HiSilicon HG8245H (1=RX, 2=NC, 3=3V3, 4=GND, 5=TX, with pin 1 **nearest** the SoC), so that map cannot be applied pin-for-pin here - use it only as a starting point for probing, and verify each pin before relying on it.
:::

Expected settings, typical for the HiSilicon Huawei ONT family but not yet confirmed on this board: **115200 baud, 8N1**, **3.3 V TTL** - use a 3.3 V USB-UART adapter, never 5 V. Console is `ttyAMA1` on these SoCs.

::: tip Getting the GPON SN / PLOAM password
The GPON serial number and PLOAM password are not printed verbatim in the boot log. Over the serial console (or telnet) reach the Dopra Linux shell and read the device configuration - the privileged `telecomadmin` / `admintelecom` account can download the AES-encrypted config (per Marco d'Itri's [Exploring the Huawei HG8010H GPON ONT](https://www.linux.it/~md/text/gpon-sha2017.pdf) notes).
:::

## Default credentials

The default credentials are `root`/`admin` or `root`/`adminHW`, and `telecomadmin`/`admintelecom`.

::: warning ISP-specific passwords
Some ISP deployments (e.g. certain Turkish ISPs) use a custom password instead of the defaults above. In this case, the password is an 8-character seemingly random string (mixed uppercase/lowercase letters and numbers) printed on the back of the ONT, in the same location as shown in the sticker photo below. The `telecomadmin` username also works with this ISP-specific password.
:::

<ImageFigure file="hg8010h.jpg" alt="HG8010H" caption="HG8010H: Horizontal PON port (left, middle); vertical PON port (right)" />
<ImageFigure file="hg8010hvorr.jpg" alt="HG8010Hv3/4/5" caption="Bottom of the HG8010Hv3/4/5" />
<ImageFigure file="hg8010hv6.jpg" alt="HG8010Hv6" caption="Bottom of the HG8010Hv6" />

## Hardware revisions
- v1: Horizontal PON port 
- v2: Horizontal PON port 
- v3: Vertical PON port
- v4: Vertical PON port
- v5: Vertical PON port
- v6: Vertical PON port

## List of software versions

- HWTCA31610003
- V3R013C10S112
- V3R015C10S106
- V3R016C10S003 (V300R016C10SPC003B010)
- V3R017C00S100
- V3R017C10S201 (V300R017C10SPC201B255) 
- V5R020C10S020 (V500R020C10SPC020B014 - V500R020C10SPC020A2011020049)
- V5R020C10S024 (V500R020C10SPC024B001)
- V5R020C10S025 (V500R020C10SPC025B002)
- V5R020C10S115 (V500R020C10SPC115B270)
- V3R017C10S265

## List of partitions

0x000000000000-0x000000100000 : "bootcode" (1MiB)  
0x000000100000-0x000008000000 : "ubilayer_v5" (127MiB)  

<!--@partial: ./_partials/ont-huawei-useful-command.md-->

# Notes for hardware revision V1/V2
This older revision has a smaller 16MiB Micron 25P28V6P flash chip not using ubifs, single core Hisilicon SD5117P SoC and only 128MiB of RAM, it supports XPON but switching requires flashing new firmware.
They can be easily distinguished from newer units by their larger housing.

# Miscellaneous Links

- [Exploring the Huawei HG8010H GPON ONT](https://www.linux.it/~md/text/gpon-sha2017.pdf)
- [Unlock HG8010Hv3 softmode](https://lafibre.info/orange-installation/unlock-hg8010gv3-softmode/)
- [Notes on a Huawei HG810H (N.B. SSL error)](https://umbriel.fr/blog/Notes_on_a_Huawei_HG8010H.html)
- [Encrypt/Decrypt configuration file of most HuaWei HG routers](https://github.com/clippit/huawei-hg)


# Teardown and other photos

## v1-2

<ImageFigure file="hg8010h_teardown_1.jpg" alt="HG8010Hv1/2 Teardown" caption="HG8010Hv1/2: Teardown" />
<ImageFigure file="hg8010h_teardown_2.jpg" alt="HG8010Hv1/2 Teardown" caption="HG8010Hv1/2: Teardown" />

## v6

<ImageFigure file="hg8010h_teardown_1_v6.jpg" alt="HG8010Hv6 Teardown" caption="HG8010Hv6: Teardown" />
<ImageFigure file="hg8010h_teardown_2_v6.jpg" alt="HG8010Hv6 Teardown" caption="HG8010Hv6: Teardown" />
