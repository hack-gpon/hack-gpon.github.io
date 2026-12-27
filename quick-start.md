---
title: Quick Start
has_children: false
nav_order: 2
description: "Where to start: which PON you have, the connector, the optical power and the ONT that fits your line"
---
::: danger Warning
Playing with ONTs can cause your serial number/PLOAM password to be banned and faults to the optics, ONTs and OLTs. Always pay close attention to the calibration of the laser, under no circumstances should the calibration be changed.
:::

# What do you want to do? {#where-to-go}

| I want to... | Start from |
| ------------ | ---------- |
| replace the ONT or the router of my ISP | [Replace the ONT of your ISP](/clone-ont), step by step |
| choose an ONT | [Find an ONT](/find-ont), with filters for the PON, the form and the values that can be changed |
| open the ONT that I already have | its page, with login, commands and firmware: look for the brand in the [home page](/) or for the model in the search bar |
| understand why it does not work | [FAQs & Troubleshooting](/faq), from the symptom to the solution |
| know how fast my line can be | [Maximum speed calculator](/speed-gpon-eth) |
| connect to the serial console | [TTL UART adapter](/ttl-uart-adapter) |

If you are new to the fibre, read on: there are four things to know before you buy or change anything.

# How a PON works {#pon-networks}

PON means *Passive Optical Network*: one fibre of the operator reaches many houses, and it is divided by **splitters**, that have no power supply.

```mermaid
graph LR
    OLT[OLT, at the operator] --- S{{Splitter}}
    S --- A[Your ONT] --- R[Router]
    S --- B[ONT of a neighbour]
    S --- C[ONT of a neighbour]
```

- The **OLT** is the device of the operator. It decides which ONTs can enter and how they are configured.
- The **ONT**, or ONU, is the one in your house. It can be a box, a SFP stick or a part of the router (HGU).
- In **download** the OLT sends everything to everybody, and each ONT keeps only its own data.
- In **upload** the ONTs send one at a time, when the OLT tells them to.

# 1. Which PON do you have? {#which-pon}

An ONT works only with its own type of PON. This is the first thing to check.

| PON      | Speed of the fibre, download / upload | Standard | The ONT is recognised by |
| -------- | ------------------------------------- | -------- | ------------------------ |
| GPON     | 2.488 / 1.244 Gbps                    | [ITU-T G.984](/g_984_series) | serial number, sometimes PLOAM password or LOID |
| XG-PON   | 9.953 / 2.488 Gbps                    | ITU-T G.987   | serial number, sometimes registration ID or LOID |
| XGS-PON  | 9.953 / 9.953 Gbps                    | ITU-T G.9807.1 | serial number, sometimes registration ID or LOID |
| EPON     | 1 / 1 Gbps                            | [IEEE 802.3ah](/epon-standard) | MAC address, sometimes LOID |
| 10G-EPON | 10 / 1 or 10 / 10 Gbps                | [IEEE 802.3av](/epon-standard) | MAC address, sometimes LOID |

To find yours:

- read the label or the page of the original ONT, or look for its model on this site;
- look at your contract: over 2.5 Gbps it cannot be GPON. Below that it can be any of them;
- some operators use EPON, for example [Free and Iliad](/epon/free_iliad) on a part of their lines.

The real speed is always lower, because a part is used by the headers and by the FEC: see the [calculator](/speed-gpon-eth).

## Wavelength

Download and upload travel on the same fibre with two different colours of light. They are infrared, so you cannot see them: **never look into a fibre or into the port of an ONT**.

<PonWavelengths caption="Wavelengths of each PON" />

- GPON and XGS-PON can be on the **same fibre**, because their colours are different. To leave room for the 1270 nm of XGS-PON, the GPON ONTs of today use only the part from 1290 to 1330 nm[^g9845].
- GPON and EPON use the same colours but not the same language: an ONT of one does not work on the other.
- Some operators also send the TV at 1550 nm, as a radio signal: it needs an ONT with the coaxial output.

## GPON and EPON {#layering-model}

EPON puts everything into normal Ethernet frames. GPON puts the Ethernet frames into its own GEM frames, and those into the GTC frames that travel on the fibre.

<div class="layering">
<GponDiagram kind="epon-layers" caption="EPON Layering" />
<GponDiagram kind="layers" caption="GPON Layering" />
</div>

The ATM cells of GPON are only in the first version of the standard: they were removed in 2008 and nobody uses them.

The operator also configures the ONT in a different way: with **OMCI** on GPON, XG-PON and XGS-PON, with **OAM** messages on EPON.

# 2. Look at the connector {#fiber-optic-connectors}

| Connector | Colour | Where |
| --------- | ------ | ----- |
| SC/APC | green | the most common on the wall and on the ONTs |
| SC/UPC | blue  | some ONTs, many sticks and media converters |
| LC/UPC | blue, smaller | the normal SFP modules, not for PON |

APC and UPC have the same shape but a different tip: the one of APC is cut at 8 degrees, so the light that bounces back goes out of the fibre[^wolon].

<ImageFigure file="quick-start/apc-upc.jpg" alt="In SC UPC the reflected light goes back into the fibre, in SC APC it goes out of it" caption="Reflections with UPC and with APC" />

- **Never connect green with blue**: the tips do not touch well, much light is lost and they can be damaged.
- If the ONT has the other colour, use a patch cord with a green end and a blue one.
- The fibre must be single-mode, usually with a yellow cable.
- Clean the tip before you connect it, and do not touch it with the fingers.

# 3. Check the optical power {#power-budget}

Each splitter, kilometre and connector takes away some light. The optics are divided in classes, and each class supports a loss between a minimum and a maximum.

<PowerBudget />

- It is an estimate, with the highest loss of each splitter[^zyxel],[^cisco], 0.35 dB for each kilometre and 0.3 dB for each connector. You usually do not know the splitters of your operator: the common total is 1:32 or 1:64.
- The real value is the **received power** in the page of the ONT. It is the power of the OLT less the loss: with 3 dBm and 24 dB, the ONT receives -21 dBm.
- A GPON class B+ ONT works from -8 to -27 dBm[^g9842]. Near the two limits it is not reliable, see [It stays in O1](/faq#it-stays-in-o1).
- The most common classes are B+ for GPON and N1 for XGS-PON.

| Splitter | Highest loss |
| -------- | ------------ |
| 1:2      | 3.5 dB       |
| 1:4      | 7.0 dB       |
| 1:8      | 10.5 dB      |
| 1:16     | 14.0 dB      |
| 1:32     | 17.5 dB      |
| 1:64     | 20.5 dB      |
| 1:128    | 24.0 dB      |

# 4. Choose the ONT {#choose-the-ont}

- **Box or stick**: a box works with every router. A SFP stick needs a router with a cage that supports [its interface](/sfp-interfaces), and it gets hot.
- **With the MAC inside**: a SFP for the OLT, or without the PON MAC, does not work as an ONT, see [the difference](/ont-wo-mac).
- **The values that can be changed**: many OLTs accept only the serial number of the original ONT, some check also the vendor, the model and the versions.
- **PPTP or VEIP**: an ONT normally has a PPTP, a router a VEIP. The OLT can want one or the other, see [PPTP and VEIP](/pptp_veip).

Then go on with [Replace the ONT of your ISP](/clone-ont).

<hr>

[^g9842]: *G.984.2: Gigabit-capable Passive Optical Networks (GPON): Physical Media Dependent (PMD) layer specification* https://www.itu.int/rec/T-REC-G.984.2
[^g9845]: *G.984.5: Gigabit-capable passive optical networks (GPON): Enhancement band* https://www.itu.int/rec/T-REC-G.984.5
[^zyxel]: *GPON E2E Fundamentals*, Zyxel 2018
[^wolon]: *Fiber SFP Module Compatibility with APC, UPC, PC* https://web.archive.org/web/20230206164842/https://www.wolonte.com/news.asp?id=599
[^cisco]: *Understand GPON Technology* https://www.cisco.com/c/en/us/support/docs/switches/catalyst-pon-series/216230-understand-gpon-technology.html
