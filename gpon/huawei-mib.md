---
title: Huawei Vendor-Specific MIBs
has_children: false
nav_order: 5
---

Huawei uses vendor-specific OMCI Managed Entity (ME) class IDs in the 350–399 range (and 65280–65535 range) to implement proprietary extensions to the G.988 standard. These MEs are used for OLT–ONT communication on Huawei GPON/XGS-PON networks and are essential to understand for ONT bypass scenarios.

The data below was extracted from a Huawei ONT firmware binary (V300R015C10SPC106B225, GPON) by disassembling the `omci` daemon and tracing `OMCI_MIB_RegMe` calls. Attribute names are inferred from sizes, access modes and context — Huawei does not publish the ME specifications.

# Vendor-Specific MEs (350–399)

| Class ID | Name                              | Source file                       | Attrs | Max instances | OMCI operations    |
| -------- | --------------------------------- | --------------------------------- | ----- | ------------- | ------------------ |
| 350      | ONT Image Mode                    | `omci_me_ont-imagemode.c`         | 17    | 1             | GET, SET           |
| 351      | Ethernet PM History Data 4        | `omci_me_eth_pm4.c`              | 14    | dynamic       | GET, SET, CREATE, DELETE |
| 352      | HW Extended ONT Flow              | `omci_me_ont-flow.c`             | 8     | 32            | GET, SET           |
| 370      | HW Extended PPTP Ethernet UNI     | `omci_me_pptpeth_extend.c`       | 4     | dynamic       | GET, SET           |
| 373      | Extended ONT2 Ability             | `omci_me_extend_ont2_ability.c`  | 14    | 1             | GET                |
| 375      | HW Extended Ethernet Bundle       | `omci_me_extend-eth-bundle.c`    | 17    | dynamic       | GET, SET, CREATE, DELETE |

Classes 353–369, 371–372, 374, 376–399 are **not registered** in this firmware version.

# Vendor-Specific MEs (65280–65535)

| Class ID | Name                              | Source file                               | Notes |
| -------- | --------------------------------- | ----------------------------------------- | ----- |
| 65427    | Proprietary ME Capability         | `omci_me_proprietary_me_capability.c`     | Reports which proprietary MEs the ONT supports |

# ME 350 — ONT Image Mode

Manages ONT firmware/software image mode properties. Auto-instantiated by the ONT (1 instance).

| Attribute | Size (bytes) | Access | Description (inferred)                |
| --------- | ------------ | ------ | ------------------------------------- |
| 1         | 2            | R      | Managed entity ID                     |
| 2         | 1            | R/W    | Image mode                            |
| 3         | 1            | R      | Current running image                 |
| 4         | 1            | R/W    | Commit image                          |
| 5         | 1            | R/W    | Image activation policy               |
| 6         | 2            | R      | Image status                          |
| 7         | 4            | R/W    | Image operation control               |
| 8         | 1            | R      | Image result                          |
| 9         | 4            | R/W    | Image parameter 1                     |
| 10        | 4            | R/W    | Image parameter 2                     |
| 11        | 2            | R      | Reserved / status 1                   |
| 12        | 2            | R      | Reserved / status 2                   |
| 13        | 1            | R      | Reserved / status 3                   |
| 14        | 2            | R      | Reserved / counter 1                  |
| 15        | 4            | R      | Reserved / counter 2                  |
| 16        | 6            | R/W    | Extended image info                   |
| 17        | 1            | R      | Image mode capability                 |

Total attribute data: 39 bytes.

Handler functions: `OMCI_ME_OntImageMode_Get`, `OMCI_ME_OntImageMode_Set`, `OMCI_ME_OntImageMode_GetAttrFive`, `OMCI_ME_OntImageMode_GetAttrEightAndNine`, `OMCI_ME_OntImageMode_GetAttrSixteen`, `OMCI_ME_OntImageMode_SetAttrOne`, `OMCI_ME_OntImageMode_SetAttrThree`, `OMCI_ME_OntImageMode_SetAttrEightAndNine`, `OMCI_ME_OntImageMode_SetAttrFifteen`.

# ME 351 — Ethernet PM History Data 4

A fourth set of proprietary Ethernet performance monitoring counters, extending the standard MEs 24 (Ethernet PM 1), 89 (Ethernet PM 2), and 296 (Ethernet PM 3). Created/deleted by the OLT (dynamic instances).

| Attribute | Size (bytes) | Access | Description (inferred)        |
| --------- | ------------ | ------ | ----------------------------- |
| 1         | 2            | R/C    | Managed entity ID             |
| 2         | 1            | R      | Interval end time             |
| 3         | 2            | R      | Threshold data ID pointer     |
| 4–14      | 4 each       | R      | PM counters                   |

Total: 14 attributes. Supports GET, SET, CREATE, DELETE. Subject to PM threshold crossing alerts via threshold data (ME 273/274).

# ME 352 — HW Extended ONT Flow

Extended flow management for Huawei-specific traffic handling. Supports up to 32 instances, created/managed by OLT.

| Attribute | Size (bytes) | Access | Description (inferred)        |
| --------- | ------------ | ------ | ----------------------------- |
| 1         | 2            | R/C    | Managed entity ID             |
| 2         | 2            | R/W/C  | Flow type                     |
| 3         | 2            | R/W/C  | Flow parameter 1              |
| 4         | 2            | R/W/C  | Flow parameter 2              |
| 5         | 1            | R/W/C  | Flow control                  |
| 6         | 4            | R/W/C  | Flow counter / parameter 3    |
| 7         | 4            | R/W/C  | Flow counter / parameter 4    |
| 8         | 1            | R/W/C  | Flow status                   |

Total attribute data: 18 bytes.

# ME 370 — HW Extended PPTP Ethernet UNI

Extends the standard PPTP Ethernet UNI (ME 11) with proprietary Huawei attributes. Number of instances matches the physical Ethernet port count (queried via `AMP_API_GetPptpEthUniNum`).

| Attribute | Size (bytes) | Access | Description (inferred)        |
| --------- | ------------ | ------ | ----------------------------- |
| 1         | 2            | R      | Managed entity ID             |
| 2         | 1            | R/W    | Extended UNI config 1         |
| 3         | 1            | R/W    | Extended UNI config 2         |
| 4         | 8            | R      | Extended UNI status            |

Total attribute data: 12 bytes.

# ME 373 — Extended ONT2 Ability

Reports extended ONT capabilities to the OLT. All attributes are read-only — the ONT populates these automatically to describe its feature set. This ME is relevant for XGS-PON bypass scenarios: an ONT spoofing must report the same capabilities as the original[^withblack].

| Attribute | Size (bytes) | Access | Description (inferred)        |
| --------- | ------------ | ------ | ----------------------------- |
| 1         | 2            | R      | Managed entity ID             |
| 2         | 2            | R      | Capability flags 1            |
| 3         | 2            | R      | Capability flags 2            |
| 4         | 2            | R      | Capability flags 3            |
| 5         | 2            | R      | Capability flags 4            |
| 6         | 2            | R      | Capability flags 5            |
| 7         | 2            | R      | Capability flags 6            |
| 8         | 2            | R      | Capability flags 7            |
| 9         | 2            | R      | Capability flags 8            |
| 10        | 2            | R      | Capability flags 9            |
| 11        | 4            | R      | Extended capability 1         |
| 12        | 4            | R      | Extended capability 2         |
| 13        | 2            | R      | Extended capability 3         |
| 14        | 2            | R      | Extended capability 4         |

Total: 14 attributes, all read-only.

# ME 375 — HW Extended Ethernet Bundle

Proprietary Ethernet bundle/bonding management. Supports CREATE/DELETE — instances are managed by the OLT.

| Attribute | Size (bytes) | Access | Description (inferred)        |
| --------- | ------------ | ------ | ----------------------------- |
| 1         | 2            | R/W/C  | Managed entity ID             |
| 2         | 2            | R/W/C  | Bundle parameter 1            |
| 3         | 2            | R/W/C  | Bundle parameter 2            |
| 4         | 2            | R/W/C  | Bundle parameter 3            |
| 5         | 2            | R/W/C  | Bundle parameter 4            |
| 6         | 2            | R/W/C  | Bundle parameter 5            |
| 7         | 2            | R/W/C  | Bundle parameter 6            |
| 8         | 2            | R/W/C  | Bundle parameter 7            |
| 9         | 2            | R/W/C  | Bundle parameter 8            |
| 10        | 2            | R/W/C  | Bundle parameter 9            |
| 11        | 2            | R/W/C  | Bundle parameter 10           |
| 12        | 2            | R/W/C  | Bundle parameter 11           |
| 13        | 2            | R/W/C  | Bundle parameter 12           |
| 14        | 2            | R/W/C  | Bundle parameter 13           |
| 15        | 2            | R/W/C  | Bundle parameter 14           |
| 16        | 2            | R/W/C  | Bundle parameter 15           |
| 17        | 2            | R/W/C  | Bundle parameter 16           |

Total attribute data: 34 bytes. All attributes are 2-byte unsigned integers with R/W/C access.

# ME 65427 — Proprietary ME Capability

Reports to the OLT which vendor-specific MEs the ONT supports. This allows the OLT to discover and use vendor extensions without trial-and-error.

# Note on ME 367

ME 367 is referenced in some XGS-PON bypass guides[^withblack] but is **not registered** via `OMCI_MIB_RegMe` in this GPON firmware (V300R015C10SPC106B225). It may be present in XGS-PON firmware variants or handled through a different mechanism (e.g. OLT-side only, or dynamically loaded).

# Other known vendor-specific MEs

From the [tripleoxygen OMCI MIB wiki](https://www.tripleoxygen.net/wiki/misc/gpon/omci-mib#privados):

| Class ID | Vendor  | Name                       |
| -------- | ------- | -------------------------- |
| 242      | ?       | Unknown                    |
| 243      | ZTE     | ZTE ME 243                 |
| 245      | HSQ     | Default to factory         |
| 247      | ZTE     | Extended ONU-G ZTE         |
| 248      | HSQ     | Config WAN interface       |
| 65282    | ZTE     | Multicast Tag              |
| 65294    | ZTE     | SNTP                       |
| 65320    | FiberHome | Unknown                  |
| 65330    | FiberHome | Unknown                  |
| 65331    | FiberHome | Unknown                  |
| 65334    | FiberHome | Unknown                  |
| 65346    | FiberHome | Unknown                  |
| 65349    | FiberHome | Unknown                  |
| 65408    | Various | Extended ONU-G             |
| 65489    | FiberHome | Unknown                  |
| 65528    | CTC     | Loop Detection             |
| 65529    | Various | ONU Capability             |
| 65530    | Various | LOID Authentication        |

---

[^withblack]: *Bypassing a Huawei MA5671A with a BFW Solutions WAS-110*, withblack.ink, describes the use of ME 350, 367 and 373 in a MEO (Portugal) XGS-PON bypass scenario using `LD_PRELOAD` hooks.
