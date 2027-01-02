---
title: Sandlight SA976V
has_children: false
parent: Sandlight
kernel: 4.4.140
pon: GPON
---

# Hardware Specifications

|                 |                                                           |
| --------------- | --------------------------------------------------------- |
| Vendor/Brand    | Sandlight                                                 |
| Model           | SA976V                                                    |
| Chipset         | [Realtek RTL9607C](/chipset-realtek-rtl960x) (`rtk,9607c`, Formosa platform) |
| RAM             | ~158.5 MB usable (`158576 kB`, likely 256 MB physical)    |
| CPU             | MIPS interAptiv (multi) V2.0 (2 cores / 4 VPEs)           |
| BogoMIPS        | 766.77                                                    |
| System          | Linux 4.4.140 (`V4.0.0-250831`)                           |
| OMCI SW Version | `V3.1.0-160815` (`OMCI_SW_VER1` & `OMCI_SW_VER2`)         |
| PON Vendor ID   | `HWTC`                                                    |
| BOSA Vendor     | Realtek                                                   |
| IP address      | 192.168.1.1                                               |
| Web Gui         | ✅ (`Boa/0.93.15`)                                        |
| SSH             | ✅ (`dropbear_2019.78`, `admin` gives `uid=0` root shell) |
| Form Factor     | HGU                                                       |

# List of partitions (MTD)

NAND flash with `128 KiB` (`0x20000`) erase size and dual-image A/B layout:

| dev   | size     | erasesize | name        |
| ----- | -------- | --------- | ----------- |
| mtd0  | 000c0000 | 00020000  | boot        |
| mtd1  | 00020000 | 00020000  | env         |
| mtd2  | 00020000 | 00020000  | env2        |
| mtd3  | 00a80000 | 00020000  | config      |
| mtd4  | 00020000 | 00020000  | static_conf |
| mtd5  | 004e0000 | 00020000  | k0          |
| mtd6  | 01400000 | 00020000  | r0          |
| mtd7  | 004e0000 | 00020000  | k1          |
| mtd8  | 01400000 | 00020000  | r1          |
| mtd9  | 00800000 | 00020000  | framework1  |
| mtd10 | 00800000 | 00020000  | framework2  |
| mtd11 | 03020000 | 00020000  | app         |
| mtd12 | 004e0000 | 00020000  | linux       |
| mtd13 | 01400000 | 00020000  | rootfs      |

# Loaded Kernel Modules (Notable)

- `omcidrv` (OMCI driver)
- `rtk_tr142` (TR-142 OMCI/provisioning integration)
- `pf_rt_fc` (Realtek Flow Cache / hardware acceleration)
- `rtk_igmp_hook`
- `smuxdev`

# Config Backup Decryption (`config.xml`)

The exported `config.xml` backup from the web UI is obfuscated using a repeating-key XOR cipher with the 8-byte ASCII key `tecomtec`.

```python
data = open("config.xml", "rb").read()
key = b"tecomtec"
dec = bytes(b ^ key[i % len(key)] for i, b in enumerate(data))
open("config_dec.xml", "wb").write(dec)

```

Once decrypted, the XML contains the device credentials and configuration fields (e.g. `SUSER_NAME`, `SUSER_PASSWORD`, `MIB_TELNENT_USERNAME`, `MIB_TELNET_PASSWD`, `GPON_PLOAM_PASSWD`).

# Root / SSH Access

SSH (`dropbear_2019.78`) listens on port `22` when enabled in the configuration. Logging in as `admin` provides a root shell:

```console
# id
uid=0(admin) gid=0(root) groups=0(root)

```