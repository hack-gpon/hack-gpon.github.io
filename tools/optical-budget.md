---
title: Optical power budget
section: Calculators
nav_order: 2
has_children: false
description: Loss of a fibre line from its splitters, kilometres and connectors, compared with the class of the optics
---

Each splitter, kilometre and connector takes away some light. Describe the line to see if enough light arrives to the ONT, and not too much. It has the classes of GPON, XG-PON and XGS-PON.

<PowerBudget />

# How it is calculated

- **Splitters**: the highest loss of each type[^zyxel],[^cisco], see the table. A real one often loses a little less.
- **Fibre**: 0.35 dB for each kilometre, as at 1310 nm. In download it loses less.
- **Connectors**: 0.3 dB each. A dirty one can lose much more.
- **Received power**: the power of the OLT less the loss. Each class allows a range of power for the OLT, so the result is a range too. It is not shown for the old classes A, B and C of GPON.

You usually do not know the splitters of your operator. The common total is 1:32 or 1:64, often with two splitters one after the other: 1:8 and 1:8 is like 1:64.

| Splitter | Highest loss |
| -------- | ------------ |
| 1:2      | 3.5 dB       |
| 1:4      | 7.0 dB       |
| 1:8      | 10.5 dB      |
| 1:16     | 14.0 dB      |
| 1:32     | 17.5 dB      |
| 1:64     | 20.5 dB      |
| 1:128    | 24.0 dB      |

If you already have a received power to check, go to [Laser classes and optical power](/optical-power).

---

[^zyxel]: *GPON E2E Fundamentals*, Zyxel 2018
[^cisco]: *Understand GPON Technology* https://www.cisco.com/c/en/us/support/docs/switches/catalyst-pon-series/216230-understand-gpon-technology.html
