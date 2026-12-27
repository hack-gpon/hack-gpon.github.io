---
title: GPON G.984 Series
has_children: false
nav_order: 3
---

The information on this page is taken from the GPON standard and information from the major vendors of GPON equipment, each individual item containing a verifiable citation in the standard. Feel free to cite this page as: <CiteAs />.

GPON is a fibre shared by many users: one OLT of the operator talks with all the ONUs through a splitter that needs no power. ONU and ONT are used here for the same thing, the device in the house.

# Standards

| Recommendation      | Content                                                                          |
| ------------------- | -------------------------------------------------------------------------------- |
| G.984.1             | General characteristics: architecture, distance, split ratio, protection         |
| G.984.2             | Physical layer: speeds, wavelengths, optics and power budget                     |
| G.984.3             | Transmission convergence layer: GTC frames, activation, PLOAM, security, FEC     |
| G.984.4             | OMCI, replaced by G.988                                                          |
| G.984.5             | Wavelengths reserved for the coexistence with the next generation PONs           |
| G.984.6, G.984.7    | Reach extension and long reach                                                   |
| G.988               | OMCI for all the ITU-T PONs                                                      |

## The ITU-T PON family

GPON is the second generation of the ITU-T PONs. The following generations reuse most of its concepts (ONU-ID, Alloc-ID, T-CONT, GEM ports, PLOAM, OMCI), with a different physical layer and a different TC layer (XGTC, XGEM)[^g987],[^g9807]:

| Recommendation | Name          | Year | Downstream                 | Upstream                       | Downstream wavelength | Upstream wavelength             |
| -------------- | ------------- | ---- | -------------------------- | ------------------------------ | --------------------- | ------------------------------- |
| G.983          | BPON          | 1998 | 622 Mb/s                   | 155 Mb/s                       | 1490 nm               | 1310 nm                         |
| G.984          | GPON          | 2003 | 2.48832 Gb/s               | 1.24416 Gb/s                   | 1480 - 1500 nm        | 1260 - 1360 nm                  |
| G.987          | XG-PON        | 2010 | 9.95328 Gb/s               | 2.48832 Gb/s                   | 1575 - 1580 nm        | 1260 - 1280 nm                  |
| G.9807.1       | XGS-PON       | 2016 | 9.95328 Gb/s               | 9.95328 Gb/s (or 2.48832 Gb/s) | 1575 - 1580 nm        | 1260 - 1280 nm                  |
| G.989          | NG-PON2       | 2015 | 4-8 x 9.95328 Gb/s (TWDM)  | 4-8 x 2.48832/9.95328 Gb/s     | 1596 - 1603 nm        | 1524 - 1544 nm                  |
| G.9804         | 50G-PON (HSP) | 2021 | 49.7664 Gb/s               | 12.44, 24.88 or 49.77 Gb/s     | 1340 - 1344 nm        | several options, see G.9804.3   |

Since the wavelengths are different, GPON and XGS-PON can share the same ODN: the OLT uses either two ports combined with an external WDM filter (the *coexistence element*, WDM1r, defined in G.984.5), or a single *combo PON* port with both transceivers and the WDM filter integrated in the same optic. Each ONU only sees its own wavelengths, so a GPON ONU keeps working when XGS-PON is added to the same fiber.

The IEEE alternative to the ITU-T PONs is EPON, see [EPON IEEE 802.3ah/av Series](/epon-standard). For the fibre inside the house there is a standard similar to GPON, see [FTTR](/fttr-standard).

# Physical layer (G.984.2)[^g9842]

| Parameter               | Value                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------- |
| Downstream wavelength   | 1480 - 1500 nm (1490 nm)                                                                |
| Upstream wavelength     | 1260 - 1360 nm (1310 nm)                                                                |
| Video overlay           | 1550 - 1560 nm (RF video, enhancement band defined in G.984.5)                          |
| Line coding             | NRZ, scrambled with the polynomial x<sup>7</sup> + x<sup>6</sup> + 1 (no 8b/10b, unlike EPON) |
| Downstream transmission | continuous, broadcast to all the ONUs                                                   |
| Upstream transmission   | burst mode TDMA, the ONU laser is switched on only in its allocated time slots          |
| Fiber                   | single-mode, ITU-T G.652                                                                |
| Physical reach          | 20 km (10 km for some low budget optics)                                                |
| Logical reach           | 60 km, max differential distance 20 km                                                  |
| Split ratio             | up to 1:64 (1:128 at the TC layer)                                                      |
| Speed                   | 2.48832 Gb/s downstream, 1.24416 Gb/s upstream                                          |

The recommendation also has 1.24416 Gb/s downstream, and 155.52 Mb/s, 622.08 Mb/s or 2.48832 Gb/s upstream[^cisco], but the speeds in the table are the ones in use. How much is left for the data is in the [speed calculator](/speed-gpon-eth).

The power budget is described by the optical classes. The *Channel Insertion Loss* (ChIL) is the attenuation of the ODN (fiber, splitters, connectors and splices) that the optics must support:

| Class | Min ChIL | Max ChIL | Notes                                                       |
| ----- | -------- | -------- | ----------------------------------------------------------- |
| A     | 5 dB     | 20 dB    |                                                             |
| B     | 10 dB    | 25 dB    |                                                             |
| B+    | 13 dB    | 28 dB    | the most common class for the ONUs and the OLTs             |
| C     | 15 dB    | 30 dB    |                                                             |
| C+    | 17 dB    | 32 dB    | used for longer reach or higher split ratios (e.g. 1:128)   |

For example a 1:32 splitter introduces about 17 dB of loss, plus about 0.35 dB/km of fiber at 1310 nm: with a class B+ optic a 1:32 split on 20 km of fiber is within the budget.

# How the fibre is shared[^standardgpon]

<GtcFrame />

- **Downstream**: the frame starts with a header for all the ONUs, the PCBd, that also has the turns of the upstream (BWmap). The rest is a sequence of GEM frames.
- **Upstream**: each ONU sends a burst in its turn. The ONUs are at different distances, so during the activation the OLT measures the delay of each one (*ranging*) and gives it an equalization delay: in this way all the ONUs look at the same distance and the bursts do not overlap.

The downstream and the upstream frames both last 125 μs. The upstream one is shifted, and it is made of the bursts of the ONUs:

<ImageFigure file="quick-start/gtc-layer-framing.png" alt="Downstream and Upstream GTC frame" caption="Downstream and Upstream GTC frame" />

The downstream frames follow each other without pauses, and the payload of each one is a sequence of GEM frames:

<ImageFigure file="quick-start/gtc-layer-frame.png" alt="GTC Layer framing" caption="GTC Layer framing" />

## Downstream: from the OLT to the user[^zyxel],[^cisco]

The key is the GEM Port-ID: each ONU has a filter, and keeps only the GEM frames of its ports.

<ImageFigure file="quick-start/downstream-multiplexing.png" alt="Downstream multiplexing (shaded GEM port indicates multicast)" caption="Downstream multiplexing (shaded GEM port indicates multicast)" />

1. The OLT receives the Ethernet frames from the uplink ports and, with its rules, chooses the PON port.
2. It puts the Ethernet frames into GEM frames, with the Port-ID of the connection.
3. The GTC frames with the GEM frames go to all the ONUs of the PON port.
4. Each ONU reads the Port-ID, keeps the GEM frames of its ports and discards the rest.
5. The ONU takes out the Ethernet frames and sends them to the user.

## Upstream: from the user to the OLT[^zyxel],[^cisco]

The GEM ports are grouped in the T-CONTs, and each T-CONT sends in the turns given by the OLT.

<ImageFigure file="quick-start/upstream-multiplexing.png" alt="Upstream multiplexing" caption="Upstream multiplexing" />

1. The ONU receives the Ethernet frames and, with its rules, chooses the GEM port.
2. It puts them into GEM frames, and adds these to the queue of the T-CONT of that GEM port.
3. The T-CONT sends the GEM frames in its turn.
4. The OLT takes out the Ethernet frames.
5. The OLT sends them to the uplink port, with its rules.

# Identifiers[^standardgpon]

An ONU has one ONU-ID, one or more T-CONTs, each one with its Alloc-ID, and many GEM ports. In this example there are 2 T-CONTs, one for the internet and the TV and one for the phone, and one GEM port for each VLAN:

<ImageFigure file="quick-start/gpon-terminology.png" alt="Overview of GPON Terminology" caption="Overview of GPON Terminology" />

`BWG` is the bandwidth given to the T-CONT. The T-CONT of the OMCI, with the Alloc-ID equal to the ONU-ID, is not in the drawing.

| Identifier  | Size    | What it identifies                        | Assigned with                                   |
| ----------- | ------- | ----------------------------------------- | ----------------------------------------------- |
| ONU-ID      | 8 bits  | the ONU                                   | PLOAM, during the activation                    |
| Alloc-ID    | 12 bits | who can send in a turn of the upstream    | PLOAM; the first one is equal to the ONU-ID     |
| GEM Port-ID | 12 bits | a connection, for example one service     | OMCI; only the port of the OMCI uses PLOAM      |

| Value      | ONU-ID                    | Alloc-ID                                                    |
| ---------- | ------------------------- | ----------------------------------------------------------- |
| 0 - 253    | assignable                | default of the ONU with the same ONU-ID, used for the OMCI  |
| 254        | reserved                  | broadcast, for the ONUs that do not have an ONU-ID yet      |
| 255        | broadcast or not assigned | not assigned                                                |
| 256 - 4095 |                           | assignable, for the other T-CONTs                           |

The ONU-ID is valid until the ONU is turned off or deactivated by the OLT.

# T-CONT and DBA

A T-CONT (Transmission Container) is a queue of the ONU for the upstream: the OLT gives the bandwidth to the T-CONTs, not to the single GEM ports. Typically an ONU has 4 T-CONTs, one for each class of traffic, plus one for the OMCI[^broadbandforum].

With the DBA (Dynamic Bandwidth Assignment) the OLT changes the turns in real time, looking at how much data is waiting[^zyxel]. The ONU can say it with the DBRu of its burst, the OLT answers with the BWmap of the next frames:

<ImageFigure file="quick-start/pon_dba.jpg" alt="PON DBA Abstraction" caption="PON DBA Abstraction" />

The bandwidth is given in this order[^standardgpon]: fixed, assured, non-assured, best effort. The type of T-CONT tells which ones it can have:

| Type | Fixed | Assured | Extra         | Maximum              | Suitable for                                |
| ---- | ----- | ------- | ------------- | -------------------- | ------------------------------------------- |
| 1    | Yes   |         |               | = fixed              | constant traffic, sensitive to the delay    |
| 2    |       | Yes     |               | = assured            | traffic with a known limit                  |
| 3    |       | Yes     | non-assured   | > assured            | variable traffic with a guaranteed average  |
| 4    |       |         | best effort   | any                  | variable traffic, not sensitive to the delay |
| 5    | Yes   | Yes     | any           | >= fixed + assured   | everything                                  |

The type is only a name for the configuration of the OLT: it is not sent to the ONU.

An example of a T-CONT during the time, in blue the bandwidth that it asks for and in green the one that it gets:

<ImageFigure file="quick-start/bda-pratical.jpg" alt="Bandwidth Assignment practical example" caption="Bandwidth Assignment practical example" />

- The fixed bandwidth is always given, also when the T-CONT asks for less.
- Up to the assured bandwidth, the T-CONT gets what it asks for.
- Above the assured bandwidth it depends on the other ONUs, so it can get less than what it asks for.

# Protocol stack[^cisco],[^fs]

GPON has its own layer 2, the GTC layer, below Ethernet:

<ImageFigure file="gpon.jpg" alt="GPON Layering" caption="GPON Layering" />

The ATM cells on the left were only in the first version of G.984.3: they were removed in 2008, and the devices in use do not have them.

The GTC layer has two parts. The framing puts together the header, the PLOAM and the GEM frames, and filters them by Alloc-ID. The adaptation filters them by Port-ID and gives the data to the client:

<ImageFigure file="quick-start/uplane.png" alt="The U-plane protocol stack and identification by Port-ID" caption="The U-plane protocol stack and identification by Port-ID" />

## Ethernet over GEM[^standardgpon]

The Ethernet frame goes in the GEM frame without the preamble and the start delimiter (SFD), and with 5 bytes of GEM header. Usually an Ethernet frame is one GEM frame, but it can also be divided into more of them.

<ImageFigure file="quick-start/gem_frame.jpg" alt="Frame structure for Ethernet mapping into GEM frame" caption="Frame structure for Ethernet mapping into GEM frame" />

# Channels between OLT and ONU[^standardgpon]

| Channel      | Where it is                             | Use                                                      |
| ------------ | --------------------------------------- | -------------------------------------------------------- |
| Embedded OAM | fields of the header of the frame       | what must be fast: turns, change of the key, DBA reports |
| PLOAM        | 13 bytes of the header                  | activation, ranging, password, keys                      |
| OMCI         | dedicated GEM port                      | configuration of the services, alarms, statistics        |
| Data         | the other GEM ports                     | Ethernet frames of the user                              |

## PLOAM messages[^standardgpon]

PLOAM (Physical Layer OAM) is the message channel between the OLT and the ONU used for the activation, the ranging, the authentication and the encryption keys. The downstream PLOAM messages are carried in the PCBd of every frame, the upstream ones in the PLOAMu field of the burst. The most important messages are:

| Message               | Direction | Usage                                                                          |
| --------------------- | --------- | ------------------------------------------------------------------------------ |
| `Upstream_Overhead`   | OLT → ONU | preamble, delimiter and pre-assigned delay to use in the upstream bursts (`O2`) |
| `Serial_Number_ONU`   | ONU → OLT | the ONU sends its serial number (vendor ID + vendor specific serial number) (`O3`) |
| `Assign_ONU-ID`       | OLT → ONU | assigns the ONU-ID to the serial number (`O3`)                                 |
| `Ranging_Time`        | OLT → ONU | equalization delay computed with the ranging (`O4`)                            |
| `Request_Password`    | OLT → ONU | requests the password of the ONU                                               |
| `Password`            | ONU → OLT | the PLOAM password (10 bytes) of the ONU                                       |
| `Assign_Alloc-ID`     | OLT → ONU | assigns the Alloc-IDs of the T-CONTs                                           |
| `Encrypted_Port-ID`   | OLT → ONU | enables or disables the encryption of a GEM port                               |
| `Request_Key`         | OLT → ONU | requests a new encryption key                                                  |
| `Encryption_Key`      | ONU → OLT | the new encryption key, sent in two fragments                                  |
| `Key_Switching_Time`  | OLT → ONU | the frame from which the new key is used                                       |
| `Deactivate_ONU-ID`   | OLT → ONU | deactivates the ONU, which goes back to `O1`                                   |
| `Disable_Serial_Number` | OLT → ONU | disables (`O7`) or enables again the ONU with the given serial number       |
| `Dying_Gasp`          | ONU → OLT | the ONU is losing the power                                                    |

The serial number is the identifier of the ONU and the password is the only credential checked at the PLOAM level: this is why on Hack GPON the GPON serial number and the PLOAM password are the first parameters to change when an ONU is replaced. Other credentials, such as the LOID, are checked later through OMCI.

## OMCI[^cisco]

With OMCI (ONU Management and Control Interface) the OLT configures the ONU after the activation: it creates the connections, configures the Ethernet ports and the VLANs, reads the statistics and receives the alarms.

The configuration is a list of objects, the *Managed Entities* (ME), that together are the MIB of the ONU. Each ME has a class, a number of instance, attributes, actions (create, get, set) and notifications. Some are created by the ONU, others by the OLT.

| To know more                                    | Page                                          |
| ----------------------------------------------- | --------------------------------------------- |
| List of the ME                                  | [GPON MIB](/mib)                              |
| ME of the single vendors                        | [Vendor-Specific MIBs](/vendor-mib)           |
| ONU as a bridge (PPTP) or as a router (VEIP)    | [GPON PPTP and VEIP](/pptp_veip)              |
| VLAN table                                      | [OMCI VLAN parser](/gpon-omci-vlan-parser)    |

In an ONU with the router (HGU) the OMCI arrives up to the VEIP, the rest is managed by the router:

<ImageFigure file="quick-start/veip.jpg" alt="Service Process of HGU ONU" caption="Service Process of HGU ONU" />

## Activation and authentication

The states of the ONU, from `O1` to `O7`, are in [GPON Auth](/gpon-auth). The OLT can recognize the ONU in more ways, for example on the Zyxel ones[^zyxel]:

- Method A: serial number and password.
- Method C: PLOAM password or serial number.
- Method C-autolock: serial number.
- Method D: volatile auto provision by template.
- Method E: non-volatile auto provision by template.

# Security

The security model is very different between GPON and the next generation ITU-T PONs (XG-PON, XGS-PON, NG-PON2), which redesigned it from scratch.

## GPON (G.984.3)[^standardgpon]

- **Encryption**: AES-128 in counter mode, **downstream only**. The upstream is not encrypted, since an ONU cannot receive the upstream of the other ONUs (the splitter only sends it to the OLT). The encryption is enabled per GEM port (unicast GEM ports only, the multicast ones are not encrypted).
- **Key exchange**: the key is generated by the ONU and sent **in clear** to the OLT in the upstream PLOAM `Encryption_Key` message, requested by `Request_Key` and activated with `Key_Switching_Time`. The security relies on the fact that the upstream cannot be received by the other ONUs.
- **Authentication**: only the serial number and the PLOAM password, both sent in clear upstream, and optionally the LOID through OMCI. There is no authentication of the OLT and no integrity check of the PLOAM and OMCI messages.

## XG-PON, XGS-PON and NG-PON2 (G.987.3, G.9807.1, G.989.3)[^g987],[^g9807]

- **Encryption**: AES-128 in counter mode in **both directions**: the downstream unicast and broadcast/multicast GEM ports and, optionally, the upstream unicast GEM ports.
- **Key exchange**: the data encryption keys are generated by the ONU and sent to the OLT **encrypted** with the KEK (Key Encryption Key), using the PLOAM messages `Key_Control` and `Key_Report`; the broadcast keys are distributed through OMCI.
- **Integrity**: the PLOAM and OMCI messages have a MIC (Message Integrity Check), computed with the integrity keys derived from the master session key.
- **Authentication**: the serial number and the **Registration ID** (36 bytes, it replaces the 10 bytes GPON password) in the `Registration` PLOAM message. Optionally the ONU and the OLT can authenticate each other (mutual authentication) through OMCI (ME *Enhanced security control*) or IEEE 802.1X, which produces the master session key. Without the mutual authentication, the keys are derived from default values defined by the recommendation, so the encryption and the integrity check still work but the ONU and the OLT are not authenticated.

| Feature                | GPON                                  | XG-PON / XGS-PON                                       |
| ---------------------- | ------------------------------------- | ------------------------------------------------------ |
| Downstream encryption  | AES-128 CTR, unicast GEM ports        | AES-128 CTR, unicast and broadcast/multicast GEM ports |
| Upstream encryption    | No                                    | AES-128 CTR, optional, unicast GEM ports               |
| Key transport          | in clear, PLOAM upstream              | encrypted with the KEK, PLOAM `Key_Report`             |
| Message integrity      | No                                    | MIC on PLOAM and OMCI                                  |
| ONU credential         | PLOAM password (10 bytes)             | Registration ID (36 bytes)                             |
| Mutual authentication  | No                                    | Optional (OMCI or IEEE 802.1X)                         |

# FEC (Forward Error Correction)

| Technology        | Downstream FEC                       | Upstream FEC                        |
| ----------------- | ------------------------------------ | ----------------------------------- |
| GPON              | RS(255,239), optional                | RS(255,239), optional               |
| XG-PON            | RS(248,216), mandatory               | RS(248,232), optional               |
| XGS-PON           | RS(248,216), mandatory               | RS(248,216), optional               |

In GPON the FEC is optional and it is enabled by the OLT independently for each direction: the downstream FEC is signalled in the GTC header (the *FEC indication* bit of the PCBd), the upstream FEC is requested by the OLT for each allocation with the *Use FEC* flag of the BWmap. The RS(255,239) code adds 16 parity bytes every 239 data bytes (about 7% of overhead) and corrects up to 8 bytes per codeword, which gives about 3 dB of additional power budget[^standardgpon].

---

[^standardgpon]: *G.984.3: Gigabit-capable passive optical networks (GPON): Transmission convergence layer specification* https://www.itu.int/rec/T-REC-G.984.3
[^g9842]: *G.984.2: Gigabit-capable passive optical networks (GPON): Physical Media Dependent (PMD) layer specification* https://www.itu.int/rec/T-REC-G.984.2
[^g987]: *G.987.3: 10-Gigabit-capable passive optical networks (XG-PON): Transmission convergence (TC) layer specification* https://www.itu.int/rec/T-REC-G.987.3
[^g9807]: *G.9807.1: 10-Gigabit-capable symmetric passive optical network (XGS-PON)* https://www.itu.int/rec/T-REC-G.9807.1
[^zyxel]: *GPON E2E Fundamentals*, Zyxel 2018
[^broadbandforum]: *GPON in FTTx Broadband Deployments*, Broadband Forum 2010 https://www.broadband-forum.org/download/MR-246.pdf
[^cisco]: *Understand GPON Technology* https://www.cisco.com/c/en/us/support/docs/switches/catalyst-pon-series/216230-understand-gpon-technology.html
[^fs]: *Comparison of EPON and GPON* https://community.fs.com/blog/comparison-of-epon-and-gpon.html
