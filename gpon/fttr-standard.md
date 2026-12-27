---
title: FTTR (Fibre to the room), G.fin (G.9940, G.9941, G.9942)
section: PON
nav_title: FTTR, fibre to the room
nav_order: 3
has_children: false
description: The ITU-T standard for the fibre inside the house
---

The information on this page is taken from the ITU-T recommendations and technical papers, each individual item containing a verifiable citation. Feel free to cite this page as: <CiteAs />.

FTTR (Fibre to the room) brings the fibre from the router to the rooms, where each unit usually has its own Wi-Fi access point. It is a small PON inside the house: it starts where the one of the operator ends. The ITU-T collected the use cases in 2021[^gstp-fttr], with the provisional name *G.fin* for the standard, that became G.9940, G.9941 and G.9942. They are not related to G.994.1, with the point, that is for the DSL modems.

```mermaid
graph LR
    OLT[OLT of the operator] ---|GPON or XGS-PON| MFU[MFU: ONT and router]
    MFU ---|G.fin| S{{Splitter}}
    S --- A[SFU: Wi-Fi and Ethernet]
    S --- B[SFU: Wi-Fi and Ethernet]
    S --- C[SFU: Wi-Fi and Ethernet]
```

- **MFU** (Main Fibre Unit): it is connected to the operator, works as a router and controls the units in the rooms, like an OLT.
- **SFU** (Sub Fibre Unit): the unit in the room, normally with a Wi-Fi access point[^g9940]. It is not the *Single Family Unit*, that is also shortened to SFU and is an ONT without router.
- **IFDN** (Indoor Fibre Distribution Network): the fibre and the splitters inside the house. With only one SFU the splitter is not needed.

# Standards

| Recommendation | Year | Content                                                       |
| -------------- | ---- | ------------------------------------------------------------- |
| GSTP-FTTR      | 2021 | Technical paper: use cases and requirements[^gstp-fttr]       |
| G.9940         | 2023 | System architecture[^g9940]                                   |
| G.9941         | 2024 | Physical layer at 2.5 Gbps[^g9941]                            |
| G.9942         | 2024 | Data link layer[^g9942]                                       |
| G.9943         | 2025 | Network management[^sg15]                                     |
| G.9949         | 2025 | WMCI, for the control of the Wi-Fi[^sg15]                     |
| G.9930         | 2024 | G.p2pf: point-to-point Ethernet on fibre, without splitter[^sg15] |

The 10 Gbps version, *G.Xfin*, was not yet approved in March 2026[^sg15].

# Physical layer (G.9941)[^g9941]

| Parameter                 | Value                                      |
| ------------------------- | ------------------------------------------ |
| Speed                     | 2.48832 Gbps in both directions            |
| Downstream wavelength     | 1480 - 1500 nm                             |
| Upstream wavelength       | 1300 - 1320 nm                             |
| Line coding               | NRZ, scrambled                             |
| FEC                       | optional, RS(255,239)                      |
| Fibre                     | one, single-mode G.657                     |
| Maximum distance          | 1 km                                       |

There are two types of link[^g9940]:

| Type | Use                  | Attenuation | Units | Typical splitter |
| ---- | -------------------- | ----------- | ----- | ---------------- |
| Ra   | home                 | 0 - 18 dB   | 8     | 1:8              |
| Rb   | small and medium enterprise | 13 - 28 dB | 32 | 1:32            |

The power of the optics[^g9941]:

| Parameter                       | Ra           | Rb             |
| ------------------------------- | ------------ | -------------- |
| Tx power of the MFU             | -4 to 0 dBm  | 1.5 to 5 dBm   |
| Tx power of the SFU             | -4 to 0 dBm  | 0.5 to 5 dBm   |
| Rx power accepted by the MFU    | -22 to 0 dBm | -27.5 to -8 dBm |
| Rx power accepted by the SFU    | -22 to 0 dBm | -26.5 to -8 dBm |

With the type Ra the unit can be connected directly to the MFU, without attenuation. The type Rb needs at least 13 dB: without the splitter the receiver gets too much light.

# Comparison with GPON

The data link layer is very similar to the one of [GPON](/g_984_series), with other names[^g9942]:

| GPON     | G.fin          | Use                                            |
| -------- | -------------- | ---------------------------------------------- |
| OLT      | MFU            | controls the network                           |
| ONU-ID   | SFU-ID         | identifies the unit                            |
| GEM      | FEM            | frames with a header of 5 bytes                |
| BWmap    | TAmap          | tells when each unit can send                  |
| DBA      | DTA            | shares the upstream time between the units     |
| PLOAM    | F-PLOAM        | activation, keys and alarms                    |
| OMCI     | FMCI           | configuration of the units                     |
|          | WMCI           | control of the Wi-Fi of the units              |

- **Authentication**: serial number or F-PLOAM password, and it can be disabled.
- **Encryption**: AES-128 in counter mode; SM4 is optional.
- **From a room to another**: the traffic always goes through the MFU[^g9940].

# Requirements of the use cases

These are the needs collected before writing the standard, not what the devices do[^gstp-fttr]:

| Use case                 | Requirement                                                                |
| ------------------------ | -------------------------------------------------------------------------- |
| Wi-Fi in all the rooms   | 10 Gbps in total and up to 8 units                                         |
| Moving between the rooms | fast messages between the access points                                    |
| Apartment buildings      | 10 Gbps, up to 64 units, authentication and encryption                     |
| Offices                  | 10 Gbps, up to 64 units, splitters with unequal outputs                    |
| Smart home               | low power mode, and possibly power for the devices                         |
| Games and virtual reality | 1 ms of latency and no collisions                                         |
| Houses with more floors  | one fibre with more splitters in cascade                                   |

The first standard has only the 2.5 Gbps speed: the 10 Gbps are left to G.Xfin.

# Real speed

The [speed calculator](/speed-gpon-eth) has FTTR between the choices of the LAN.

---

[^gstp-fttr]: *Use cases and requirements of fibre-to-the-room (FTTR)*, ITU-T Technical Paper GSTP-FTTR, April 2021 https://www.itu.int/dms_pub/itu-t/opb/tut/T-TUT-HOME-2021-1-PDF-E.pdf
[^g9940]: *High speed fibre-based in-premises transceivers - system architecture*, ITU-T G.9940, December 2023 https://www.itu.int/rec/T-REC-G.9940/en
[^g9941]: *High speed fibre-based in-premises transceivers - physical layer specification*, ITU-T G.9941, July 2024 https://www.itu.int/rec/T-REC-G.9941/en
[^g9942]: *High speed fibre-based in-premises transceivers - data link layer*, ITU-T G.9942, July 2024 https://www.itu.int/rec/T-REC-G.9942/en
[^sg15]: *ITU-T SG15 Standards Update*, OFC, March 2026 https://www.itu.int/en/ITU-T/studygroups/2025-2028/15/Documents/OFC26-ITU-T-SG15-session.pdf
