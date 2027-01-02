---
title: TP-Link XZ000-G7
has_children: false
parent: TP-Link
kernel: 3.16.0
---

# Hardware Specifications

|              |                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------- |
| Vendor/Brand | TP-Link                                                                                     |
| Model        | XZ000-G7 (v1.0 / v1.20 TR)                                                                  |
| Chipset      | [Faraday/GalaChip GC1601](/chipset-galachip)                                                |
| CPU          | ARMv5l 32-bit (Faraday FA626TE @ 533 MHz)                                                   |
| Flash        | 4MB (cFeon QH32B-104HIP) on v1.0<br>8MB SPI-NOR (JEDEC ID 0x204017) on v1.20                |
| RAM          | 32MB                                                                                        |
| System       | Linux (Kernel 3.16.0, uClibc)                                                               |
| HSGMII       | No                                                                                          |
| 2.5GBaseT    | No                                                                                          |
| Optics       | UX3320S SC/APC                                                                              |
| IP address   | `192.168.1.1/24` (v1.0)<br>`192.168.10.254/24` (v1.20 TR)                                   |
| Web Gui      | ✅ username `admin`, password `admin` (v1.0) or `TsPeLbN<last 4 bytes of LAN MAC>` (v1.20)  |
| SSH          | ❌                                                                                          |
| Telnet       | ✅ Locked down CLI                                                                          |
| Serial       | ✅ 115200 8-N-1 (Direct UID 0 root shell on v1.20)                                          |
| Form Factor  | ONT                                                                                         |

<OntDrawing name="tp-link-xz000-g7" />

::: info Note
This ONT uses the Faraday/Galachip GC1601 chipset, which is relatively uncommon. The device uses a custom Galachip-specific SDK. Very little public documentation exists about this chipset.
:::

## Default Admin Password (v1.20 TR)

On hardware revision **v1.20** (tested on build `0.8.0 3.0.0 v608e.0 Build 250926`), the default Web GUI and Telnet password for the `admin` user is derived from the device's **LAN MAC address**:

- **Format:** `TsPeLbN` + last 4 bytes of the LAN MAC address in uppercase hexadecimal.
- **Example:** For LAN MAC `02:00:00:12:34:56`, the default password is `TsPeLbN00123456`.

<OntPassword variant="tplink-xz000g7" />

# Internal Photo

<ImageFigure file="tp-link/tp-link-XZ000-G7-V1.0.jpg" alt="XZ000-G7 V1.0" caption="XZ000-G7 V1.0" />

# Flash Layout

## v1.0 (4MB Flash)

| dev  | size   | erasesize | name       | Notes           |
| ---- | ------ | --------- | ---------- | --------------- |
| mtd0 | 400000 | 1000      | "whole"    | Full flash      |
| mtd1 | 20000  | 1000      | "uboot"    | loader + U-Boot |
| mtd2 | 170000 | 1000      | "kernel"   | zImage + DTB    |
| mtd3 | 240000 | 1000      | "rootfs"   | Squashfs        |
| mtd4 | 20000  | 1000      | "misc"     | XML Config      |
| mtd5 | 10000  | 1000      | "hwconfig" | MAC+BOSA config |

## v1.20 TR (8MB Dual-Bank Flash)

| dev  | size   | name      | Notes              |
| ---- | ------ | --------- | ------------------ |
| mtd0 | 800000 | "whole"   | Full flash         |
| mtd1 | 20000  | "uboot"   | Bootloader         |
| mtd2 | 160000 | "kernel1" | Kernel Bank 1      |
| mtd3 | 260000 | "rootfs1" | Rootfs Bank 1      |
| mtd4 | 160000 | "kernel2" | Kernel Bank 2      |
| mtd5 | 260000 | "rootfs2" | Rootfs Bank 2      |
| mtd6 | 50000  | "misc"    | XML Config         |
| mtd7 | 10000  | "hwconfig"| MAC + BOSA config  |

# Running CDATA FD511G firmware ("CDATA-Link")

Because the GalaChip GC1601 is a standalone SoC built around a reference design, the
CDATA FD511G-X-F670 and the XZ000-G7 share the same kernel, SerDes code, device tree and
U-Boot codebase. The CDATA firmware brings a far less restricted feature set and can be made
to run on XZ000-G7 hardware. The two obstacles are the laser-driver (UX3320) calibration and
a couple of GPIO lines, which CDATA's init script does not program correctly for this BOSA.

::: warning
The v1.0 unit only has a 4 MB flash, which is too small for the CDATA image. A replacement
**64 Mbit (8 MB)** SPI-NOR chip with a 64 KiB erase block is required
(Winbond W25Q64, GigaDevice GD25Q64, XMC XM25QH64, XTX XT25F64B, Eon EN25Q64, …). Some
Brazilian and Turkish units already ship with a large chip and may be reprogrammed in place
with a clip. Preheat the board before desoldering — the cheap PCB delaminates easily.
:::

## 1. Preserve the stock BOSA calibration

Before swapping the flash, dump the stock `hwconfig` partition (`mtd5` at `0x3F0000` on the
4 MB layout) and keep note of the MAC address and GPON serial from the label. The BOSA struct
lives at `hwconfig + 0x1000` and is 1000 bytes long.

## 2. Rebuild the CDATA hwconfig

Take a CDATA donor `mtd1` (`0x10000` bytes) and replace bytes `0x1000..0x13E7` with the
TP-Link BOSA struct (the CTN_GPON repo ships a `splice_hwconfig.py` helper). The key values
TP-Link programs and CDATA omits are Table 3 reg 209 = `0x40`, reg 210 = `0x1F` (internal
calibration), LOS DAC 157 = 48 and LOS polarity 158 = 96.

## 3. Build and flash the 8 MB image

Swap the broken temperature-check init script for the loader script, repack the rootfs and
assemble the full 8 MB image (see the `build_8mb.py` / `make_update.py` helpers), then write
it to the replacement chip:

```sh
unsquashfs -d root -no-xattrs mtd2
rm root/etc/init.d/S99UX3320TempCheck
cp S99ux3320load root/etc/init.d/ && chmod 755 root/etc/init.d/S99ux3320load
mksquashfs root sq_new.img -comp xz -b 131072 -noappend -no-xattrs -all-root
```

8 MB flash layout used by the CDATA image:

| dev  | size     | name         | Notes                                       |
| ---- | -------- | ------------ | ------------------------------------------- |
| mtd0 | 00040000 | "uboot"      | U-Boot with hardcoded ENV                   |
| mtd1 | 00010000 | "hwconfig"   | Factory ENV, BOSA config, ISP customization |
| mtd2 | 00490000 | "rootfs-1"   | Main GPON firmware image                    |
| mtd3 | 002d0000 | "rootfs-2"   | Recovery OS (telnet only)                   |
| mtd4 | 00050000 | "userconfig" | JFFS2 config partition                      |

## 4. First boot

The unit comes up as an `FD511G-X-F670` on `192.168.101.1/24` (DHCP on). Factory login is
`manu` / `435f2fab` (the second half of the MACKEY), superadmin `adminisp` / `adminisp`,
admin `admin` / `admin`. All OMCI identifiers (SN, LOID, vendor, equipment ID, MACKEY) can
then be customised. A new MACKEY can be generated with the
[CDATA MACKEY tool](https://tools.qqwee.net/CDATA-MACKEY/).

SSH is present but firewalled off; enable it from the device:

```sh
gcsUtil -s InternetGatewayDevice.X_GC_EXT.ServiceControl.3 Policy string Permit
ssh manu@192.168.101.1 -o PubkeyAcceptedAlgorithms=ssh-rsa -o HostKeyAlgorithms=ssh-rsa
```

## GalaChip command reference

With a root shell the `gc_omcicli` and `gccli` tools manage OMCI and NVRAM. Enable console
redirection first to see most output:

```sh
gccli consoleRedir on
```

```sh
# OMCI
gc_omcicli mib get {all | meClasId [meInstId]}
gc_omcicli mib set meClasId meInstId offset len 0abc(hex)
gc_omcicli mib dump save /tmp/mib.txt
gc_omcicli dbg {1~7}            # OMCI debug level
gc_omcicli capture enable file  # OMCI sniffer

# NVRAM identifiers (gccli sys save to commit, back up mtd1 first)
gccli sys mac [aa:bb:cc:dd:ee:ff]
gccli sys mackey [hex]
gccli sys gponsn [HWTCA1B2C3D4]
gccli sys gponpw [password]
gccli sys loid / loidpw [value]
gccli sys ponmode {AUTO|GPON|EPON}
gccli sys onutype {SFU|HGU}
gccli sys vendor / vendorid [HWTC]
gccli sys equipmentid [value]
gccli sys save
```

# Miscellaneous Links

- [TP-Link XZ000-G7 product page](https://www.tp-link.com/nordic/service-provider/gpon/xz000-g7/)
- [CDATA firmware cross-flash ("CDATA-Link") research and files](https://github.com/Troll338cz/CTN_GPON/tree/main/TP-Link_XZ000-G7/CDATA_Mod)
- [XZ000-G7 additional info (Portuguese)](https://www.tripleoxygen.net/wiki/ont/tplink/xz000-g7-br-v1)
- [XZ000-G7 v1.2 (TR) hardware, flash layout, and password derivation research](https://codeberg.org/exsheal/tplink-xz000-g7-v1.2-research)
