---
title: FAQs & Troubleshooting
section: Guides
nav_order: 6
has_children: false
description: The most common problems with an ONT, from the symptom to the page that explains how to solve it
---

::: danger Warning
Playing with ONTs can cause your serial number/PLOAM password to be banned and faults to the optics, ONTs and OLTs. Always pay close attention to the calibration of the laser, under no circumstances should the calibration be changed.
:::

# Guided diagnosis {#guided-diagnosis}

Answer a few questions to go to the right page. Nothing is sent.

<GuidedDiagnosis />

# Where to start

If you prefer to look by yourself, read the state of the ONU first: it tells which half of the problem to look at.

| State | What it means | Go to |
| ----- | ------------- | ----- |
| `O1` | It does not receive the signal of the OLT | [No signal](#it-stays-in-o1) |
| `O2`, `O3`, `O4` | It receives, but the OLT has not accepted it yet | [Not accepted](#it-stays-between-o2-and-o4) |
| `O5` for a moment, then back | It is not accepted, or the signal is bad | [Loop](#it-reaches-o5-and-goes-back) |
| `O5`, stable | It is registered: the problem is in the OMCI or in the router | [O5 without Internet](#it-is-in-o5-but-there-is-no-internet) |
| `O7` | The OLT turned it off | [Emergency stop](#it-is-in-o7) |

How to read it:

| ONTs | Command |
| ---- | ------- |
| Lantiq sticks | `onu ploamsg`, the state is `curr_state` |
| Realtek | `diag gpon get onu-state` |
| CIG XGS-PON sticks (FS.com, ALLNET) | `traffic/pon/show onu` |
| GalaChip | `gccli gpon status` |

The states are explained in [GPON Auth](/gpon-auth).

# Registration

## It stays in O1

- Check that the PON is the right one: a GPON ONT does not see an XGS-PON line, and the other way round.
- Check the connector: green (APC) and blue (UPC) must not be mixed.
- Clean the connectors and check that the fibre is not bent too much.
- Read the received power. A GPON class B+ ONT works from -8 to -27 dBm[^g9842]: near the limits it is not reliable. The other classes are in [Laser classes and optical power](/optical-power). Compare it with the original ONT, on the same cable.

## It stays between O2 and O4

The OLT does not know this serial number, or does not answer to it:

- check the serial number again, letter by letter. Pay attention to the format: `HWTC12345678` and `4857544312345678` are the same;
- read it back after a restart: on some ONTs the command changes only a copy;
- check that the original ONT is off;
- some ISPs block the port after a few wrong attempts: connect the original ONT and see if it still works.

## It reaches O5 and goes back

- Check the PLOAM password. Some ONTs want it in ASCII and others in hexadecimal: the page of the device says which one.
- Check the received power: a dirty or damaged cable gives the same symptom.
- Clone also the other values: see [Replace the ONT of your ISP](/clone-ont#_1-read-the-values-of-the-original-ont) and the [`O2`-`O5` loop](/gpon-auth#o2-o5-loop).

## It is in O7

The OLT disabled this serial number: the ONT must not transmit until the OLT allows it again. Disconnect it and contact the ISP.

# Connection

## It is in O5 but there is no Internet

`O5` means that the ONT is registered, not that the line is configured. In this order:

1. **Look at what the OLT configured.** On the Realtek ONTs `omcicli mib get 84` and `omcicli mib get 171` show the VLANs[^rtl960x_vlan]. If there are no GEM ports or no VLANs, the OLT does not like the identity of the ONT: it is the [Fake O5](/gpon-auth#fake-o5-status). Clone also vendor ID, equipment ID and versions.
2. **Check the VLAN on the router.** Most ISPs want one, and the ONT usually does not add it.
3. **Check the connection.** PPPoE or DHCP, user and password. Some ISPs check the MAC address of the router, or keep the old one for some time: leave it disconnected for a few minutes.
4. **Check the profile and the MEs.** The OLT can configure a port that your ONT does not have, see [VEIP or PPTP](#the-profile-is-for-a-veip-and-the-ont-has-a-pptp-or-the-other-way-round), or use [proprietary MEs](#the-olt-uses-proprietary-mes).
5. **Capture the traffic on the router.** If the PPPoE requests go out and nothing comes back, the problem is before the router. If they come with another VLAN, see [below](#the-answers-come-with-another-vlan).

## The profile is for a VEIP and the ONT has a PPTP, or the other way round

The profile on the OLT is made for the original device, and it connects the service to one of two kinds of port:

- **PPTP Ethernet UNI** (ME 11), the physical port of an ONT that works as a bridge (SFU);
- **VEIP** (ME 329), the virtual port of an ONT with the router inside (HGU).

If your ONT does not have the one that the profile uses, the OLT cannot complete the configuration: the ONT is in `O5`, serial number and password are right, but no traffic passes. It is common when a stick replaces the router of the ISP. The differences are in [GPON PPTP and VEIP](/pptp_veip).

1. **See what the original ONT has**, from its shell or from an OMCI capture: ME 329 or ME 11. If it was a router, try first with the VEIP.
2. **See what the new one has.** On the Realtek ONTs `omcicli mib get 329` and `omcicli mib get 11` list the two MEs.
3. **Use a stick or a firmware with the right port**, see the table below or [Find an ONT](/find-ont).
4. **Check also the number of the port.** Some OLTs want the same Entity ID as the original: for the VEIP it is often `0x0e01`, see [VEIP slot ID](/ont-odi-realtek-dfp-34x-2c2#getting-setting-the-veip-slot-id). With the PPTP the service can be on a port that a stick does not have, for example the LAN 4: it needs the *4-port emulation*.

| Stick | Port | 4-port emulation |
| ----- | ---- | ---------------- |
| [ODI DFP-34X-2C2](/ont-odi-realtek-dfp-34x-2c2) | VEIP and PPTP[^rtl960x] | Yes, on the ports you choose[^rtl960x] |
| [V-SOL V2801F](/ont-vsol-v2801f) | VEIP and PPTP | Yes, always on all the ports |
| [T&W TWC GPON657](/ont-t-w-twcgpon657) | VEIP and PPTP | Yes, from the firmware `V1.9.0-240204`[^rtl960x] |
| [LEOX LXT-010S-H](/ont-leox-lxt-010s-h#list-firmware-version) | PPTP, or VEIP with a separate firmware | |
| [UFiber UF-Instant](/ont-ufiber-uf-instant#know-bugs) | PPTP | No, only the LAN 1 |
| [Nokia G-010S-Q](/ont-nokia-g-010s-q) | PPTP[^rtl960x] | No[^rtl960x] |
| [E.C.I. EN-XGSFPP-OMAC v2](/xgs/ont-ECIN-EN-XGSFPP-OMAC-v2#veip-support) | VEIP with the 8311 community firmware | |

## The OLT uses proprietary MEs

The OMCI standard leaves some MEs to the vendors, for example the ones from 350 to 399. An OLT can use them to configure the service, or to check that the ONT is of its own brand. An ONT of another vendor does not know them: it answers with an error, or ignores them, and the OLT may stop before it creates the GEM ports and the VLANs.

- To recognise it, look in the log of the OMCI, or in a capture opened with the [OMCI PCAP Analyzer](/omcipcap), for unknown MEs or for commands that end with an error.
- The known ones of Huawei are in [Vendor-Specific MIBs](/vendor-mib).
- On the Realtek ONTs try [`OMCI_OLT_MODE` and `OMCI_FAKE_OK`](/ont-odi-realtek-dfp-34x-2c2#getting-setting-omci-olt-mode-and-fake-omci). The second one answers OK to everything: the OLT goes on, but what the ONT does not support still does not work.
- An ONT of the same brand as the OLT, with the values of the original one, has more chances.

It is common with the Adtran and Calix OLTs: `O5` arrives, but the GEM ports are not created. It depends on the OLT, so to change only the stick may not solve it.

## The answers come with another VLAN

The requests go out with the right VLAN, but the answers come back with a different one, for example 1421 or 684 in place of 6: the ONT does not apply the rule of the OLT in the downstream direction.

- On the FS.com sticks and their clones there is a [setting for it](/ont-fs-com-gpon-onu-stick-with-mac#frames-with-the-wrong-vlan).
- On the Realtek sticks with an SFU firmware it happens when the VLAN on the fibre is not the one on the Ethernet port, for example 100 and 10: the solution found by the users is in the [issue 229 of RTL960x](https://github.com/Anime4000/RTL960x/issues/229#issuecomment-1885908940).
- To understand the rules sent by the OLT paste them in the [VLAN table parser](/gpon-omci-vlan-parser).

## Some sites do not open

If some sites work and others stay loading, it is almost always the MTU:

- with PPPoE the MTU of the connection is 1492, unless the ISP supports the baby jumbo frames;
- turn on the *MSS clamping* on the router;
- if you use an MTU over 1500, the ONT must accept it too, VLAN and PPPoE included.

## Only one device does not work

If the other devices use the same ONT without problems, the cause is in the router or in that device: the ONT does not see who sent the packet, because the router uses only one address. Check DNS, IPv6, MTU and the firewall.

# Speed and link

## The link is not at 2.5 Gbps

- The router and the stick must use the same [interface](/sfp-interfaces). HSGMII and 2500BASE-X have the same speed, but they are not always compatible.
- Often the negotiation must be turned off and the speed set by hand, on both sides.
- The Realtek sticks also have a setting, `LAN_SDS_MODE`: see [2.5G with the Realtek sticks](/mikrotik#_2-5g-with-the-realtek-sticks).

## The router does not recognise the stick

- Many routers and switches accept only the modules of their brand: look for an option to allow the others.
- A stick takes some time to start, and some routers read it too early: remove it and insert it again when the router is on.
- Read its [EEPROM](/ont-ethtool-print-eeprom). If the names are garbled, on a G-010S-P see [EEPROM conflict](/ont-nokia-g-010s-p#eeprom-conflict).

## The upload is slow

- Only to the far servers: it is the buffer of the ONT, see [Slow upload](/slow-upload).
- To all the servers, with a Realtek stick: see [Slow upload](/chipset-realtek-rtl960x#slow-upload).
- To know how much you can expect use the [speed calculator](/speed-gpon-eth).

## It stops after some hours or days

- Check the temperature: a stick is hot, 60-70 °C is common, and it needs some air.
- Look if the state changes: if it goes from `O5` to `O1` and back, it is the line; if it stays in `O5`, look at the router.
- Try if a restart is enough, or if it must be removed and inserted again. On the GalaChip sticks it is a [known problem](/ont-xicom-xpon-stick#the-laser-stays-off).

# Access

## The page of the ONT does not open

- The ONT has its own address, in the *Hardware Specifications* of its page. The computer, or the router, needs an address in the same network, without VLAN and without PPPoE.
- Many ISPs disable the web page, Telnet and SSH, sometimes only after the ONT reaches `O5`: try without the fibre.
- If nothing answers, use the [serial port](/ttl-uart-adapter).

## The changes disappear after a restart

- Some firmwares save them only with a separate command: see the page of the device.
- The versions are often written back by the firmware. On the Realtek ONTs `OMCI_OLT_MODE` must be `3` to keep the custom ones.
- An ONT has two images: after an update it can start from the other one, with other values.

## It does not start any more

1. Do not write anything else: a second mistake can make it worse.
2. Connect the [serial port](/ttl-uart-adapter) and look at the log. If something appears, the boot loader is alive and it can almost always be recovered.
3. If the ONT has two images, start from the other one: many pages have the section *Booting to a different image*.
4. Write the backup, or the firmware in the page of the device, from the boot loader.

# Ask for help

If it is not here, look for it in the [issues](https://github.com/hack-gpon/hack-gpon.github.io/issues?q=is%3Aissue) or [open a new one](https://github.com/hack-gpon/hack-gpon.github.io/issues/new?template=problem.yml). Write:

- the ISP and, if you know it, the brand of the OLT;
- the original ONT and the new one, with their firmware version;
- the router and how the ONT is connected;
- the state of the ONU, the received power and what you have already tried.

Hide the serial number, the passwords and the MAC addresses, also in the images.

<hr>

[^g9842]: *G.984.2 Amendment 1: Industry best practice for 2.488 Gbit/s downstream, 1.244 Gbit/s upstream G-PON* https://www.itu.int/rec/T-REC-G.984.2
[^rtl960x]: *Hacking RTL960x*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x
[^rtl960x_vlan]: *OMCI VLAN*, Anime4000/RTL960x https://github.com/Anime4000/RTL960x/blob/main/Docs/OMCI_VLAN.md
