---
title: Replace the ONT of your ISP
has_children: false
nav_order: 4
description: What to read on the original ONT, where to write it on the new one and how to check that it works
---

To use your own ONT or SFP stick, the OLT must see the same identity as the original one. This page lists what to read, where it is written and in which order to try. The commands are in the page of each ONT.

::: danger Warning
Do this only on your own line, and only if your ISP allows it: some block the line or ask for a technician after a few wrong attempts. Never connect two ONTs with the same serial number at the same time.
:::

# 1. Read the values of the original ONT

Write them all down **before** you disconnect it. The first two are often enough, the others are needed only by some OLTs.

| Value | Where it goes | Where to find it |
| ----- | ------------- | ---------------- |
| Serial number | PLOAM, ONT-G (ME 256) | Label and web page. 4 letters and 8 hexadecimal digits, e.g. `HWTC12345678`, or 16 digits, where the first 8 are the letters: `4857544312345678` |
| PLOAM password | PLOAM | Web page, label, or from the ISP. Not all the ISPs use it. 10 characters, or 20 hexadecimal digits |
| Registration ID | PLOAM | Only on XGS-PON, in place of the PLOAM password: 36 bytes |
| LOID and its password | ONT-G (ME 256) | Only with some ISPs, often from the ISP |
| Vendor ID | ONT-G (ME 256) | Usually the 4 letters of the serial number, see the [list](/vendor) |
| Hardware version | ONT-G (ME 256) | Label and web page |
| Equipment ID | ONT2-G (ME 257) | Often the name of the model, not always the one on the label |
| Software versions | Software image (ME 7) | Web page. There are two, one for each image |
| MAC address | Ethernet | Label. Some ISPs check it |

The label can write the serial number in letters or in hexadecimal: the [ASCII and Hex converter](/ascii-hex) goes from one to the other.

If you cannot read them, two projects have lists of original ONTs, with vendor ID, equipment ID and versions:

- **Peter-Pon**: the [identity of 81 ONTs](https://github.com/metal-stress/peter-pon-openwrt-falcon/blob/main/tree/package/gpon/omci-utils-ng/src/src/presets/labels.json), often with the OMCC version and the ISP, and [33 models](https://github.com/metal-stress/peter-pon-openwrt-falcon/tree/main/tree/package/gpon/omci-utils-ng/src/src/presets/devices.d) studied in more detail. Each entry says where the data comes from, and many were never tested on a line.
- **RTL960x**: a shorter [list of original ONTs](https://github.com/Anime4000/RTL960x/blob/main/Docs/Stock_ONU.md), mostly included in the one of Peter-Pon, and the [settings that worked with some ISPs](https://github.com/Anime4000/RTL960x/blob/main/Docs/ISP_specific_configuration.md).

In the list of Peter-Pon the names are the numbers of the MEs: `256.1` vendor ID, `256.2` hardware version, `257.1` equipment ID, `257.2` OMCC version, `7.0.1` and `7.1.1` software versions. The serial number and the passwords must always be yours.

The equipment ID can be different from the name of the model: a Huawei HG8245H says `245H`, and a Nokia G-010G-R can say `__________G-010G-R__`[^peterpon].

To see exactly what the ONT tells the OLT, read its MEs from the shell, if its page explains how, or capture the OMCI messages and open them with [Wireshark](/omci-wireshark) or with the [OMCI PCAP Analyzer](/omcipcap).

::: warning
These values identify your line. Hide the serial number, the passwords and the MAC address before you publish a photo, a dump or a log.
:::

## The values of the router

If the original ONT is inside the router of the ISP, also write down what your router will need:

- the VLAN of the Internet connection, and the ones of the phone and of the TV;
- how it connects: PPPoE with its user and password, or DHCP, sometimes with a particular option or MAC address.

# 2. Choose the new ONT

- The PON must be the same: a GPON ONT does not work on XGS-PON, and the other way round. Many ISPs have both on the same fibre, but the line is enabled only on one.
- The connector must be right: green is SC/APC, blue is SC/UPC.
- It must let you change the values above: [Find an ONT](/find-ont) has a filter for each one.
- With a stick, check that your router supports its [interface](/sfp-interfaces).
- If the original device is a router (HGU), the OLT may configure a [VEIP and not a PPTP](/pptp_veip): the new ONT must be able to use it, see [what happens if it is wrong](/faq#the-profile-is-for-a-veip-and-the-ont-has-a-pptp-or-the-other-way-round).

# 3. Write the values

1. Make a **backup** of the new ONT: its values and, if you can, all its flash.
2. Write the serial number and, if there is one, the PLOAM password. Check in the page of the ONT if it wants them in ASCII or in hexadecimal.
3. Write also vendor ID, equipment ID and versions, if you have them. An OLT that finds a different version may try to update the firmware.
4. Restart the ONT, then read the values again: some firmwares write their own back.

# 4. Connect and check

1. Turn off the original ONT, then move the fibre. Do not touch or look into the connector.
2. Wait a few minutes and read the [state of the ONU](/gpon-auth): it must arrive at `O5` and **stay** there.
3. Check that the OLT sent its configuration: VLANs and GEM ports. `O5` alone is not enough, see [Fake O5](/gpon-auth#fake-o5-status).
4. Configure VLAN and connection on the router.
5. Do a speed test. If only the upload to far servers is slow, see [Slow upload](/slow-upload).

If something does not work, look for the symptom in [FAQs & Troubleshooting](/faq). After a few failed attempts connect the original ONT again: it must still work.

[^peterpon]: *Peter-Pon*, metal-stress/peter-pon-openwrt-falcon https://github.com/metal-stress/peter-pon-openwrt-falcon
