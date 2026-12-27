---
title: Find an ONT
has_children: false
nav_order: 3
description: Search the documented ONTs by PON, speed, form, PPTP or VEIP and by the values that can be changed
---

Choose what you need: the list shows only the ONTs that have all of it. To replace the ONT of your ISP read also [Replace the ONT of your ISP](/clone-ont).

<OntFinder />

# How to read it

- The list is built from the pages of this site. An empty cell means that the page **does not document** the value, not that the ONT cannot do it.
- **What can be changed** links to the section of the page with the commands. Sometimes it is possible only on some firmwares: read the section before you buy.
- **Ethernet side** is the fastest speed documented for the port, or for the [SFP interface](/sfp-interfaces). At 2.5 Gbps the router must support the same interface as the stick: check it in the page of the router or of the SFP cage.
- **PPTP or VEIP** is the port that the ONT shows to the OLT. When its page does not say another thing, it is the PPTP for the ONTs and the VEIP for the routers and HGUs. The devices that are only EPON have none of them. It must be the one that your ISP uses: see [the FAQ](/faq#the-profile-is-for-a-veip-and-the-ont-has-a-pptp-or-the-other-way-round). With both, it can depend on the firmware: read the page of the ONT.
- **Community firmware** lists only the ones that work, or that somebody reported as working, on the device. All of them are in [Firmware](/firmware). For the routers it is the open source one, if there is.
- An ONT that works for others can fail with your ISP: it depends on the OLT and on what it checks.

The Wi-Fi of the routers and HGUs is in the [Statistics](/statistics#wi-fi).
