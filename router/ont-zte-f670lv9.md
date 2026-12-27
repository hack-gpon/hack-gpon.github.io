---
title: ZTE F670Lv9
has_children: false
parent: ZTE
redirect_from: /ont-zte-f670lv9
pon: GPON
---

The ZTE ZXHN F670L is an AC1200 dual-band Wi-Fi 5 (802.11ac) GPON optical network terminal (ONT) gateway commonly issued by ISPs such as Converge ICT in the Philippines for residential fiber broadband, VoIP, and IPTV services. Equipped with an SC/APC optical port supporting 2.488 Gbps downstream and 1.244 Gbps upstream speeds, four RJ-45 Ethernet ports (typically configured as 4 Gigabit Ethernet ports or 1 GE + 3 Fast Ethernet depending on hardware revision), one RJ-11 POTS telephone port, and one to two USB 2.0 ports, it provides simultaneous 2x2 MIMO wireless connectivity across 2.4 GHz (300 Mbps) and 5 GHz (866 Mbps) bands alongside dual-image firmware auto-rollback and remote management via OMCI and TR-069.

# Hardware Specifications

|              |                                                  |
| ------------ | ------------------------------------------------ |
| Vendor/Brand | ZTE                                              |
| Model        | F670L v9                                         |
| Ethernet     | 4x1G or 1x1G + 3x100M (depends on the revision)  |
| POTS ports   | 1xRJ11                                           |
| Optics       | SC/APC                                           |
| Form Factor  | ONT HGU                                          |

# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset |
| ------- | ------------------ | ---- | ------------ | ------- |
| 2.4 GHz | Wi-Fi 4 (802.11n)  | 2x2  | 300 Mbps     |         |
| 5 GHz   | Wi-Fi 5 (802.11ac) | 2x2  | 867 Mbps     |         |

# Advanced Configuration

## Removing or editing CLI restriction

rootfs/etc/tdsec/authority.txt is ZTE's shell policy database. Its bytes are XOR-inverted (XOR 0xFF) and must be transformed before editing.

The file is divided into policy sections, including:

[user_permit_list]: commands permitted by the shell.
[ops_permit_list]: permitted operations.
[file_forbid_list]: blocked files or filename patterns.
[forbid_list]: blocked commands or database operations.
[auditfilter_list]: operations logged or filtered.
The firmware parser has a strict entry limit per section. Keep the original section structure and do not assume that a wildcard will be accepted.

_(Note: Limit it to `<=99 entries` or else it will not work and produce an `ERRNO4`. upon a successful telnet connection.)_
