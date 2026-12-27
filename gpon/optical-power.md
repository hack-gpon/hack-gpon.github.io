---
title: Laser classes and optical power
has_children: false
nav_order: 4
description: Power that the OLT and the ONT send and receive in each class, and how to know if the one of your ONT is good
---

The optics of a PON are divided in classes. The class says how much light the line can lose, and so how much power the OLT and the ONT must send and receive.

::: danger Warning
Never look into a fibre or into the port of an ONT: the light is invisible and can damage your eyes. Never change the calibration of the laser: it can disturb all the other houses on the same fibre.
:::

# Is my power good? {#status}

Write the received power that you read on the ONT.

<OpticalStatus />

- "Weak" starts 3 dB before the limit. It is a margin of this site, not of the standards: the fibre and the laser get worse with the years.
- The sensors are not precise: the standard of the SFP modules allows an error of 3 dB[^sff8472]. Compare the value with the one of the original ONT, on the same cable.
- If you do not know the class, choose B+ for GPON and N1 for XGS-PON: they are the most common.

# How to read the values {#how-to-read}

| Value | What it is | When to worry |
| ----- | ---------- | ------------- |
| Rx power | light that arrives from the OLT | outside the range of the class, or some dB lower than usual |
| Tx power | light that the ONT sends | outside the range of the class, with the ONT in `O5` |
| Bias current | current of the laser | if it grows with the time and Tx does not: the laser is getting old |
| Temperature | temperature of the module | near the maximum of its data sheet |

The power is in **dBm**, a scale where each 3 dB less are half of the light:

| dBm | Power |
| --- | ----- |
| 0   | 1 mW |
| -10 | 0.1 mW |
| -20 | 0.01 mW |
| -27 | 0.002 mW |
| -30 | 0.001 mW |

A value like -40 dBm or `-inf` means that no light arrives: the fibre is disconnected or broken, or the line is off.

Where to find them:

- in the web page of the ONT, usually under *PON*, *Optical* or *Status*;
- with a stick, on the router: many show the diagnostics of the module, for example Linux with `ethtool -m`. Not all the sticks give the right values;
- in the shell of the ONT: the command is in the page of each model.

# Limits of each class {#classes}

The columns of the ONT are the ones that you can check at home.

<OpticalClasses kind="power" />

- **GPON** is from G.984.2[^g9842]. The ONT is almost the same in B+, C+ and D: only the OLT is stronger. In C+ and D the ONT gets to -30 dBm with the FEC.
- **XG-PON** is from G.987.2[^g9872]. N2 and E2 also have a variant *b*, with a stronger OLT and an ONT that receives from -21.5 to -3.5 dBm.
- **XGS-PON** is from G.9807.1[^g9807].
- **PR30** is from the data sheets of an ONT[^pr30ont] and of an OLT[^pr30olt] module.
- For the OLT and the ONT "receives" goes from the sensitivity to the overload: with less light there are errors, with more light the receiver can be damaged.

The classes without a source for the power have only the loss:

<OpticalClasses kind="loss" />

A, B and C are the first classes of GPON: today B+ and C+ are used in their place. The ones of EPON are explained in [EPON standard](/epon-standard#pmd-and-power-budgets).

# Loss and power {#loss}

The received power is the one of the OLT less the loss of the line:

> +3 dBm − 24 dB = −21 dBm

The maximum loss comes from the weakest laser and the least sensitive receiver. The **minimum** loss is as important: an ONT connected directly to an OLT, without splitters, gets too much light and needs an attenuator.

The loss of your line can be calculated with the [optical power budget](/optical-budget).

---

[^g9842]: *G.984.2: Gigabit-capable Passive Optical Networks (GPON): Physical Media Dependent (PMD) layer specification*, 08/2019, tables A.1, V.1 and V.2 https://www.itu.int/rec/T-REC-G.984.2
[^g9872]: *G.987.2: 10-Gigabit-capable passive optical networks (XG-PON): Physical media dependent (PMD) layer specification*, 02/2023, tables 9-3 and 9-4 https://www.itu.int/rec/T-REC-G.987.2
[^g9807]: *G.9807.1: 10-Gigabit-capable symmetric passive optical network (XGS-PON)*, 02/2023, tables B.9.3 and B.9.4 https://www.itu.int/rec/T-REC-G.9807.1
[^pr30ont]: *10G-EPON ONU SFP+*, FiberMall https://www.fibermall.com/file/datasheet/10gepon-onu-si.pdf
[^pr30olt]: *10G-EPON OLT SFP+*, FiberMall https://www.fibermall.com/file/datasheet/10gepon-olt-sgce.pdf
[^sff8472]: *SFF-8472: Management Interface for SFP+* https://members.snia.org/document/dl/25916
