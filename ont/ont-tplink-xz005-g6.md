---
title: TP-Link XZ005-G6
has_children: false
parent: TP-Link
---

# Hardware Specifications

|                 |                                                              |
| --------------- | ------------------------------------------------------------ |
| Vendor/Brand    | TP-Link                                                      |
| Model           | XZ005-G6 (UN) V1.0                                           |
| Chipset         | [Realtek RTL9601D](/chipset-realtek-rtl960x)                 |
| CPU             | Lexra RLX5281 (MIPS), 300 MHz                                |
| Flash           | 4 MB SPI NOR (XMC XM25QH32CHIG, 32 Mbit)                     |
| RAM             | 32 MB DDR2 (embedded in the SoC)                             |
| System          | Linux 2.6.30.9 (Luna SDK V1.9.0), U-Boot 2011.12.NA         |
| 2.5GBaseT       | Yes, 1x 2.5 Gbit/s (PHY Realtek RTL8221B)                    |
| Optics          | SC/APC (laser driver / BOSA controller UX3320S)              |
| Power           | DC 9 V / 600 mA                                              |
| IP address      | 192.168.1.1 (`tplinkmodem.net`)                              |
| Web Gui         | ✅ no default password (set on first access, see Web Access) |
| SSH             | ❌ (can be enabled from the web UI, but returns an error)    |
| Telnet          | ✅ limited TP-Link CLI (see Telnet)                          |
| Serial          | ✅ 4-pin header next to the `VCC` silkscreen (unpopulated)   |
| Form Factor     | ONT                                                          |

<ImageFigure file="tp-link/xz005-g6-pcb-front.jpg" alt="TP-Link XZ005-G6 PCB front" caption="TP-Link XZ005-G6 (UN) V1.0: PCB front (source: tripleoxygen.net)" />
<ImageFigure file="tp-link/xz005-g6-pcb-back.jpg" alt="TP-Link XZ005-G6 PCB back" caption="TP-Link XZ005-G6 (UN) V1.0: PCB back, XMC SPI NOR flash (source: tripleoxygen.net)" />

# Default GPON Identifiers

|                  |                                                             |
| ---------------- | ----------------------------------------------------------- |
| ONU Type         | SFU (Ethernet UNI: 1, VEIP: 0)                              |
| Vendor ID        | TPLG                                                        |
| Equipment ID     | XZ005-G6                                                    |
| Hardware Version | TPLXZ005G6V1.0 (ME 256 `Version`)                          |
| OMCC Version     | 160 (0xA0)                                                   |
| Software Version | `WI_20251116` (both slots, firmware `XZ005-G6_1.0_WI_20251116`) |
| Traffic Mgmt Opt | 2 (priority controlled, ME 256 `TraffMgtOpt`)               |
| Security         | AES (SecCapability: 1, SecMode: 1)                           |
| T-CONTs          | 16                                                           |
| GEM ports        | 64                                                           |
| Priority queues  | 128 (16 schedulers)                                          |

The default GPON serial number in flash is `RTKG11111111` (`GPON_SN`). The default GPON authentication parameters logged by the firmware are LOID `tplink`, password `tplink`.

## List of software versions

- `V0.1-3.0.0` (`softwareVersion 0.1.0 3.0.0 v6066.0 Build 231212 Rel.36338n`)
- `XZ005-G6_1.0_WI_20251116` (Windtre, `INCLUDE_ITWIND3=y`, Luna SDK V1.9.0, BusyBox v1.23.2, kernel 2.6.30.9)

The stock firmware images are signed and verified (MD5 + RSA, `INCLUDE_FWUPGRADE_CHECK_RSA=y`) both by the web upgrade and by the OMCI upgrade, so no custom firmware is available. Loading an unsigned image would require more invasive methods (e.g. via serial/U-Boot).

# Flash Layout

The 4 MB SPI NOR flash (XMC XM25QH32CHIG) is memory-mapped at `0x94000000` (boot vector at `0x9fc00000`). The partition table from `/proc/mtd` (erase size 4 KB for all partitions):

| Partition | Offset       | Size                 | Content                                           |
| --------- | ------------ | -------------------- | ------------------------------------------------- |
| mtd0      | `0x000000`   | `0x040000` (256 KB)  | Preloader (Bismarck 3.5) + LZMA-compressed U-Boot |
| mtd1      | `0x040000`   | `0x002000` (8 KB)    | U-Boot environment                                |
| mtd2      | `0x042000`   | `0x002000` (8 KB)    | U-Boot environment (redundant copy)               |
| mtd3      | `0x044000`   | `0x034000` (208 KB)  | Configuration (jffs2, mounted on `/var/config`)    |
| mtd4      | `0x078000`   | `0x100000` (1 MB)    | Linux kernel (uImage, LZMA)                       |
| mtd5      | `0x178000`   | `0x268000` (2464 KB) | Root filesystem (squashfs, read-only)             |
| mtd6      | `0x3E0000`   | `0x020000` (128 KB)  | Misc                                              |

::: info Note
The U-Boot command `bootm 0x94078000` loads the kernel from the memory-mapped flash address `0x94000000 + 0x78000` = mtd4. The partition layout (`mtdparts`) is compiled into U-Boot's default environment; the env partitions (mtd1/mtd2) are erased (`0xFF`), so `fw_setenv` (not present on this firmware) or raw writes to `/dev/mtdblock1` would be needed to override the layout.
:::

The runtime configuration files are `/var/config/lastgood.xml` and `/var/config/lastgood_hs.xml`; factory defaults are `/etc/config_default.xml` and `/etc/config_default_hs.xml`. The BOSA calibration is read from `/var/config/rtkbosa_k.bin` (falling back to `/var/config/ux3320s_bob.conf`).

# Serial

The serial console is available on the unpopulated 4-pin header near the `VCC` silkscreen (right side of the PCB front). U-Boot shows `Hit any key to stop autoboot` with a 0 second timeout.

::: details TP-Link XZ005-G6 boot log
<<< ./serial_dump/tp-link-xz005-g6-bootlog.txt
:::

# Web Access

The device ships **without** default credentials: the password is chosen by the user on first access.

1. Factory reset by holding the rear reset button for a few seconds.
2. Open `http://192.168.1.1/superadmin` and set (and confirm) the **superadmin** password.
3. Open `http://192.168.1.1` to set the normal **user** password (log out from superadmin first if needed).

The superadmin account must be created **before** the normal user password, otherwise a factory reset is needed. Afterwards use:

- Normal user: `http://192.168.1.1`
- Superadmin: `http://192.168.1.1/superadmin`

The superadmin account unlocks a few extra web settings (enable SNMP, CWMP, SSH) and a higher-privilege CLI over Telnet.

## Enabling Telnet

Using "Inspect Element", you can see that the blocks for Telnet and SSH are set to `display: none`; you can make them visible. SSH does not work (it returns an error), but Telnet does; you just need to use a port other than 23, as that one is filtered (e.g. 2323). Before clicking "Save", open the browser console and enter:

```js
INCLUDE_WEB_TELNET = 1;
INCLUDE_SSH_ACCESS = 1; // SSH returns an error
```

Then click "Save" and log in via Telnet using the same superadmin password set in the GUI.

# Telnet

Telnet exposes TP-Link's own (limited) CLI, not a Linux shell. The login prompt asks for the password only (no username). With the superadmin password, the CLI goes straight into configuration mode:

```
TP-Link>          # user EXEC
TP-Link#          # privileged EXEC
TP-Link(conf)#    # configuration mode (superadmin login)
```

The `exit` command drops one privilege level at a time (`conf` → `#` → `>` → password prompt). After 5 failed login attempts the device locks out for 600 seconds.

::: warning Note
Even the superadmin-level Telnet CLI is fairly restricted: there are no GPON, OMCI, PON or diagnostic commands. All GPON/OMCI configuration must be done via the web UI or by editing the config backup file (`conf.bin`).
:::

## CLI command reference

```
help / clear / exit / history / logout

wan
  wan add service <atm|eth> <vpi/vci>
      [--linktype <eoa|ipoa|pppoa>] [--encap <llc|vcmux>]
      --protocol <bridge|pppoe|staticip|dynamicip|ipoa|pppoa>
  wan set defaultgw <servicename>
  wan set service <servicename> --protocol <...>
  wan delete service <servicename>
  wan show defaultgw
  wan show service [<atm|eth>] [<vpi/vci>]
  wan show connection info [<servicename>]

lan
  lan show info

group
  group show info
  group add service [--groupname] <name> [--isolation] <enable/disable>
                    [--portList] <LAN1,LAN2,LAN3,WIFI1,WIFI2>
  group del service [--groupname] <name>

dev
  dev reset
  dev reboot
  dev version
  dev serial show
  dev show prodName | prodVer | prodSoftVer | prodHardVer
```

::: details Example: dev show output (firmware XZ005-G6_1.0_WI_20251116)
```
TP-Link(conf)# dev version
cmd:SUCC:softwareVersion=XZ005-G6_1.0_WI_20251116

TP-Link(conf)# dev show prodName
cmd:SUCC:modelName=XZ005-G6

TP-Link(conf)# dev show prodHardVer
cmd:SUCC:hardwareVersion=XZ005-G6 v1.0 00000000

TP-Link(conf)# dev serial show
cmd:SUCC:serialNumber=22611DT001663
```
:::

# Configuration backup (conf.bin) decryption

Several GPON/OMCI parameters have no web field but can be changed by exporting the configuration backup, editing it and importing it back.

The backup (`conf.bin`) is a compressed XML blob encrypted with **DES in ECB mode** (zero-padded to an 8-byte boundary), prefixed by a 16-byte MD5 digest of the compressed payload. Support for this exact model was merged into [`sta-c0000/tpconf_bin_xml`](https://github.com/sta-c0000/tpconf_bin_xml) ([PR #45](https://github.com/sta-c0000/tpconf_bin_xml/pull/45)), so the tool handles compression, hashing and encryption automatically:

```sh
# decrypt / unpack conf.bin to XML
python3 tpconf_bin_xml.py conf.bin conf.xml

# edit conf.xml, then pack it back
python3 tpconf_bin_xml.py conf.xml conf.bin
```

The DES key used for the `XZ005-G6 (UN) V1.0` is the 8-byte constant:

```
45 EE 92 32 CF 5B 1D FE
```

::: info Note
The product ID for this variant is `0x1c796e01` (readable at offset `0x34` of a same-format firmware update file).
:::

# Root Shell

The stock firmware does not provide a root shell. The root filesystem is squashfs (read-only) and no init script sources anything from the writable `/var/config` partition, so there is no persistent method without modifying the firmware image.

A volatile root shell can be obtained through the serial console during boot:

1. Connect to the serial console (115200 8N1, pinout: VCC GND TX RX on the 4-pin header)
2. During boot there is a window of about **30 seconds** where the BusyBox shell is accessible before `cos` takes over the console
3. Run `telnetd -p 2324 -l /bin/sh` to start a BusyBox shell listener on port 2324
4. Connect from the LAN: `telnet 192.168.100.1 2324`

This BusyBox shell gives full root access and must be restarted after each reboot. The Luna SDK tools (`omcicli`, `flash get/set`, `mib get/set`, `diag`) are available from this shell. For file transfers use `tftp` (BusyBox applet); `dd`, `nc`, `wget`, `scp` and `ssh` are not compiled in.

# Architecture

Block diagram of the TP-Link XZ005-G6 box ONT. The SoC is a Realtek RTL9601D (die RTL9602C, Lexra RLX5281 CPU), the same die used in the GPON SFP sticks, here driving a 2.5GBaseT copper port through an external Realtek RTL8221B PHY. The BOSA module uses a UX3320S controller (laser driver and limiting amplifier); the SoC controls it through a dedicated interface.

```mermaid
%%{ init: { 'flowchart': { 'htmlLabels': false, 'curve': 'stepBefore' } } }%%
flowchart LR
  Z[" "] <-- GPON ODN --> A(BOSA)

  subgraph OPT ["Optics (UX3320S BOSA controller)"]
    B("LDD") ~~~
    C("LA/TIA")
  end

  subgraph SOC [Realtek RTL9601D]
    D("PON<br/>SERDES") <-->
    E("GPON<br/>MAC") <-->
    F("Switch<br/>core") <-->
    G("UNI<br/>SERDES")
    N("CPU port<br/>NIC") <--> P("Lexra<br/>RLX5281")
    H("MDIO<br/>master")
    F <--> N
  end

  B --> A
  A --> C
  D --> B
  C --> D

  G <-- HSGMII --> PHY
  H <-- MDIO --> PHY

  subgraph PHY [Realtek RTL8221B]
    Q("2.5GBASE-T<br/>PHY")
  end

  Q <-- 2.5GBaseT --> X[" "]

  SOC ~~~ I("SPI NOR<br/>Flash 4 MB")
  SOC ~~~ R("DRAM<br/>32 MB")

  classDef ghost fill:transparent,stroke:transparent,color:transparent
  class Z,X ghost
```

# GPON/OMCI settings

::: info Note
All commands in this section require a [root shell](#root-shell) (not the TP-Link CLI). The `mib set` and `flash set` commands write to persistent flash; changes take effect after reboot.
:::

## Setting OMCI OLT mode to customized

This prevents the firmware from resetting custom OMCI values on boot:

```
mib set OMCI_OLT_MODE 3
```

## Setting OMCI software version (ME 7)

```
mib set OMCI_SW_VER1 YOURSWVER
mib set OMCI_SW_VER2 YOURSWVER
```

## Setting OMCI vendor ID (ME 256)

```
flash set PON_VENDOR_ID VEND
```

## Setting ONU GPON Serial Number

```
flash set GPON_SN VEND1234ABCD
```

## Setting OMCI hardware version (ME 256)

```
mib set HW_HWVER YOURHWVER
```

## Setting OMCI equipment ID (ME 257)

```
mib set GPON_ONU_MODEL YOUREQUIPMENTID
```

## Setting OMCC version (ME 257)

```
mib set OMCC_VER 0xa0
```

## Setting GPON PLOAM password

```
flash set GPON_PLOAM_PASSWD 1234567890
```

# Verification commands

All persistent settings take a reboot to apply. After rebooting, verify OMCI identity from the root shell:

## Verify SwVer (ME 7)

```
omcicli mib get 7
```

## Verify Vendor ID, HwVer, and G984 Serial (ME 256)

```
omcicli mib get 256
```

## Verify OMCC version and Equipment ID (ME 257)

```
omcicli mib get 257
```

# Known limitations

- The root filesystem is squashfs (read-only); there is no way to start a persistent shell or service without modifying the firmware image. The root shell must be re-established from the serial console after each reboot.
- Firmware images are signed (MD5 + RSA, `INCLUDE_FWUPGRADE_CHECK_RSA=y`), so no custom firmware can be loaded through the standard upgrade paths.
- BusyBox `dd`, `nc`, `base64`, `hexdump`, `wget`, `scp`, `ssh` are not compiled in; file transfers are limited to `tftp`.

# References

- [TP-Link XZ005-G6 (UN) V1.0 — tripleoxygen wiki](https://www.tripleoxygen.net/wiki/ont/tplink/xz005-g6-un-v1) (photos and boot log, CC BY-NC-SA 4.0)
- [tpconf_bin_xml — configuration backup tool](https://github.com/sta-c0000/tpconf_bin_xml) ([PR #45](https://github.com/sta-c0000/tpconf_bin_xml/pull/45))
- [TP-Link XZ000-G3](/ont-tplink-xz000-g3) — related TP-Link ONT
