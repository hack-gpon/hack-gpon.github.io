---
title: Peter-Pon
has_children: true
badge: foss
platform: OpenWrt (Lantiq FALC ON)
source: https://github.com/metal-stress/peter-pon-openwrt-falcon
devices: ont-huawei-ma5671a:works, ont-nokia-g-010s-p:works, ont-fs-com-gpon-onu-stick-with-mac:works, ont-zyxel-pmg3000-d20b:reported, ont-nokia-g-010s-a:works, ont-hilink-hl23446:untested, ont-halny-hl-gsfp:untested, ont-zisa-op151s:untested, ont-d-link-dpn-100-rev-a2:untested
---

Peter-Pon is a modern OpenWrt firmware for the GPON SFP sticks built on the [Lantiq FALC ON](/chipset-lantiq-falc-on) SoC: the [Huawei MA5671A](/ont-huawei-ma5671a) and its siblings. It replaces the OpenWrt 14.07 / Linux 3.10 system of the original firmwares with current OpenWrt and Linux, with the GPON drivers ported to the new kernel and a new OMCI engine.

- [Project page](https://metal-stress.github.io/peter-pon-falcon/)
- [Source code on GitHub](https://github.com/metal-stress/peter-pon-openwrt-falcon)

Peter-Pon started with the idea of using a SFP stick with an up-to-date version of Linux and OpenWRT of [Pedro Teixeira (@metal-stress](https://github.com/metal-stress) and from the userland of the [China firmware (right.com.cn)](/firmware-right-com-cn) by Wacke Cao, whose `omcid` was the base of the new OMCI engine (`omci-utils-ng`). Now everything has been rewritten except the firmware of the packet engine (PE) of the SoC, which will be rewritten as well.

# What changes from the original firmware

| | Original firmware | Peter-Pon |
| --- | --- | --- |
| System | OpenWrt 14.07, uClibc | OpenWrt main, musl |
| Kernel | Linux 3.10.49 | Linux 6.18 |
| Root filesystem | SquashFS (xz) | EROFS |
| CPUs used by Linux | 1 (the second VPE runs the SFP EEPROM emulation) | 2: the EEPROM emulation runs on a spare thread context, the GPON drivers are pinned to CPU0 |
| Instruction cache for Linux | 8 KiB (one way) | 32 KiB (four ways) |
| RAM reserved for the EEPROM emulation | 1 MiB | 16 KiB |
| Flash reads | 50 MHz, 4 bytes per command | 100 MHz, quad I/O, memory-mapped |
| Crash log | lost at reboot | 64 KiB of RAM kept across the watchdog reset |
| Web UI | vendor pages | LuCI, 12 GPON pages, simple and expert mode |

The firmware also includes:

- an OMCI engine that answers as a chosen ONT model: serial number, PLOAM password or LOID, Vendor ID, Equipment ID and ONT version are set from the *ONU Configuration* page;
- a *Connection* page with the services (lanes) set up by the OLT, each passed to the router as the OLT set it up, untagged or on another VLAN;
- the `omng` tool (`flash_map`, `flash_health`, `slot_inspect`, `uboot_inspect`, `stick_id`, `profile`, `vlan_hw`, `us_grant`, `goi_decode`, `gtop`, `otop`, `agent`);
- PON logger, realtime graphs, OMCI MIB explorer, QoS view;
- a *Flash* page (map of the chip, health and data checks, copy of the running firmware to the other slot, slot resize, full backup) and a *Boot loader* page for the U-Boot environment, with every option marked safe, caution or danger;
- a read-only monitoring API (e.g. for Home Assistant) and an optional API for AI agents, off by default, where every change is a trial that is reverted unless confirmed.

# Compatibility

<FirmwareCompatibility />

The project names three board designs and five models: one image runs on all of them, but the flash layout expected by the installer is the one of the Huawei MA5671A, so the other boards need their layout converted first.

| Board design | Devices | Flash | Installation |
| --- | --- | --- | --- |
| Huawei / Source Photonics | [Huawei MA5671A](/ont-huawei-ma5671a), [Nokia G-010S-P](/ont-nokia-g-010s-p), [FS.com GPON-ONU-34-20BI](/ont-fs-com-gpon-onu-stick-with-mac) | 16 MiB | [Directly](#installing) |
| Nokia G-010S-A | [Nokia G-010S-A](/ont-nokia-g-010s-a) | 16 MiB | [With the converter `g010sa.sh`](/firmware-peter-pon-nokia-g-010s-a) |
| T&W TW2362H-CDEL | [Zyxel PMG3000-D20B](/ont-zyxel-pmg3000-d20b) | 8 MiB | [With the converter `pmg3000.sh`](/firmware-peter-pon-zyxel-pmg3000-d20b) (experimental, single slot) |

The other FALC ON sticks with 64 MB of RAM can technically run it, but nobody tried yet:

- the [Hilink HL23446](/ont-hilink-hl23446) has the same flash layout as the MA5671A;
- the [HALNy HL-GSFP](/ont-halny-hl-gsfp), the [Zisa OP151S](/ont-zisa-op151s) and the [D-LINK DPN-100 Rev A2](/ont-d-link-dpn-100-rev-a2) are T&W sticks with 8 MiB of flash like the Zyxel, but their partitions and boot loaders are not always the same: `pmg3000.sh` accepts only the Zyxel layout and its known boot loader builds, so on these sticks it refuses without writing anything.

The [Sercomm FGS202](/ont-sercomm-fgs202) cannot run it: it has 1 MiB of RAM.

# Flash layout

Peter-Pon keeps the layout of the Huawei MA5671A: the boot loader, its environment (which also holds the serial number, the PLOAM password and the optical calibration) and two firmware slots. The image of `r709` is 6.5 MiB (6,816,558 bytes), so it does not fit in the 6 MiB slots of the original Nokia G-010S-A layout nor in the 3.56 MiB slots of the Zyxel: this is why these sticks need their layout changed. The Zyxel, with 8 MiB of flash, ends up with a single slot.

<svg viewBox="0 0 740 148" width="100%" role="img" aria-label="Flash layout of Peter-Pon on the Huawei MA5671A: uboot 256 KiB at 0x000000, uboot_env 512 KiB at 0x040000, image0 7424 KiB at 0x0C0000, image1 8192 KiB at 0x800000" style="font-size:13px">
  <text x="10" y="16" style="fill:var(--vp-c-text-1);font-weight:600">Huawei MA5671A / Nokia G-010S-P / FS.com: 16 MiB</text>
  <rect x="10" y="30" width="11.25" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="21.25" y="30" width="22.5" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <rect x="43.75" y="30" width="326.25" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <rect x="370" y="30" width="360" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <text x="206.9" y="52" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">image0</text>
  <text x="206.9" y="69" text-anchor="middle" style="fill:var(--vp-c-text-2)">7424 KiB, firmware slot</text>
  <text x="550" y="52" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">image1</text>
  <text x="550" y="69" text-anchor="middle" style="fill:var(--vp-c-text-2)">8192 KiB, firmware slot</text>
  <path d="M15.6 80 V116 M32.5 80 V136" style="stroke:var(--vp-c-text-2)" />
  <text x="20" y="120" style="fill:var(--vp-c-text-2)">uboot 256 KiB</text>
  <text x="37" y="140" style="fill:var(--vp-c-text-2)">uboot_env 512 KiB (2 copies, calibration)</text>
  <text x="48" y="96" style="fill:var(--vp-c-text-3)">0x0C0000</text>
  <text x="370" y="96" style="fill:var(--vp-c-text-3)">0x800000</text>
  <text x="730" y="96" text-anchor="end" style="fill:var(--vp-c-text-3)">0x1000000</text>
</svg>

```
mtdparts=sflash:256k(uboot)ro,512k(uboot_env),7424k(image0),8192k(linux)
```

The slot that is running is called `linux`, the other one `image0` or `image1`. From the *Flash* page the split between the two slots can be changed, or a single large slot can be used.

# Installing

::: danger Before installing
- Make a full backup of the flash, e.g. as described in [Huawei MA5671A: backup of all partitions](/ont-huawei-ma5671a#backup-of-all-partition): it is the only way back to the original firmware with your calibration.
- Keep the serial console enabled and, if possible, have a 3.3 V USB-TTL adapter at hand: if the stick does not boot, only the U-Boot prompt can recover it.
- Do not connect the fibre before the first boot has been checked.
:::

The release archive contains the image (`openwrt-lantiq-falcon-huawei_ma5671a-erofs-sysupgrade.bin`), the installer `install.sh`, the Nokia G-010S-A converter (`g010sa.sh`, `g010sa_pc.sh`, `G010SA.txt`), the Zyxel PMG3000-D20B converter (`pmg3000.sh`, `pmg3000_pc.sh`, `PMG3000.txt`), the language packages of the web UI (`lang/*.apk`), `README.txt` and `CHANGELOG.txt`. Since `r705` it also contains `ponfigurator`, a program for the PC (Linux, Windows, macOS) that reads the stick, makes a backup and runs the script of the release; since `r709` the releases are signed, and both the stick and `ponfigurator` say whether a file is signed, not signed or changed after signing (nothing is refused).

## Huawei MA5671A, Nokia G-010S-P, FS.com

`install.sh` is the only installer, for a first install from any firmware and for the upgrades:

```sh
scp -O images/install.sh images/*sysupgrade.bin root@<module>:/tmp/
ssh root@<module> 'sh /tmp/install.sh'
```

Wait 3 minutes, then open the address printed by the script (usually `http://192.168.1.1`, user `root`). On the original firmwares the stick must be rooted first, see e.g. [Huawei MA5671A root procedure](/ont-huawei-ma5671a-root-web).

What `install.sh` does depends on what the stick runs:

- **on another firmware** (original, modded, Nokia/ALU): it writes the image to the free slot (the one the running system did not boot), reads it back, then points U-Boot to that slot for good (`committed_image`; a `bootcmd=run boot_image0/1` that bypasses the slot choice becomes `run flash_flash`) and reboots. U-Boot and the running slot are never written, the environment (which holds the laser calibration) is written only with `fw_setenv`, one variable at a time, after the new slot has been verified. At the end it prints the commands to go back to the old firmware and to come back to Peter-Pon;
- **on Peter-Pon**: it upgrades in place with OpenWrt's `sysupgrade`, keeping the settings (`--free-slot` installs in the other slot instead: when the stick already runs `r708` or later the settings go along and the PON line stays up until the restart).

Before writing, the script checks the U-Boot environment of the stick: two copies of `0x10000` at `uboot_env+0x0` and `+0x40000` in `/etc/fw_env.config`, no boot counter in U-Boot. Otherwise it refuses without writing anything: do not bypass these checks.

| Option | Effect |
| --- | --- |
| `--dry-run` | prints what it would do, writes nothing |
| `--free-slot` | on Peter-Pon too: installs in the free slot (settings carried over only when the stick already runs `r708` or later) |
| `--backup DIR` | (free-slot install) also saves `mtd0`, `mtd1`, the environment and the free slot to `DIR` first |

The web UI is in English: another language is installed from *System › Software › Upload Package...* with its file from `lang/` (e.g. `luci-i18n-peterpon-ru.apk`), again after every upgrade. Since `r709` `ponfigurator` can build the languages into the image instead: they stay after a reset, and after the upgrades made with `ponfigurator`.

Since `r708` *System › Backup / Flash Firmware* can also write the new image to the other slot while the stick keeps working (not on the Zyxel PMG3000-D20B, which has one slot).

## Nokia G-010S-A

The first install is made by the converter `g010sa.sh`, not by `install.sh` (which refuses an unconverted G-010S-A): see [Peter-Pon on the Nokia G-010S-A](/firmware-peter-pon-nokia-g-010s-a). The next upgrades use `install.sh`.

## Zyxel PMG3000-D20B

The first install is made by the converter `pmg3000.sh` (experimental, have a serial adapter at hand), which merges the two firmware slots and `Config` into a single slot: see [Peter-Pon on the Zyxel PMG3000-D20B](/firmware-peter-pon-zyxel-pmg3000-d20b). The next upgrades are made in place and keep the settings.

# Usage

Peter-Pon takes the management (LCT) address that U-Boot passes to the kernel (`ip=`, added by `addip` from the `ipaddr` variable) when the boot command of its slot does it; otherwise it answers on the OpenWrt default `192.168.1.1` (this is the case of the Zyxel PMG3000-D20B after the `pmg3000.sh` of the releases, up to `r709`; the one of [PR #23](https://github.com/metal-stress/peter-pon-openwrt-falcon/pull/23) keeps the address of the original firmware). `install.sh` prints the address before rebooting. SSH and the web UI (LuCI, port 80, and since `r708` also HTTPS with a certificate made by the stick) use the `root` user without a password: set one with `passwd`.

Every setting is stored in UCI (`/etc/config/gpon`, `/etc/config/sfp_eeprom`, `/etc/config/network`): the web UI, the shell and the agent API change the same options, e.g.:

```sh
uci set gpon.ui.expert='1'
uci set gpon.onu.mc_vlan='40'
uci set sfp_eeprom.default.a0_source='auto'
uci commit
```

Some settings still live in the U-Boot environment, and the web UI manages them from its own pages:

| U-Boot variable | Content | Web UI page |
| --- | --- | --- |
| `ipaddr`, `netmask`, `gatewayip`, `serverip` | Management (LCT) address | ONU Configuration |
| `nSerial` | GPON serial number | ONU Configuration |
| `nPassword` | PLOAM password | ONU Configuration |
| `ethaddr` | MAC address | ONU Configuration |
| `asc0` | Serial console on the SFP pins | ONU Configuration |
| `goi_config` | Optical calibration | Optical Calibration |
| `olt_type`, `image1_version` | Switches read by the start-up scripts and `omcid` | Boot loader |

::: warning
Disabling the serial console disconnects the serial pins: keep it enabled if you may need to recover the stick through the U-Boot prompt. Never change the optical calibration (`goi_config`) unless you know what you are doing.
:::

For the generic commands of the Lantiq sticks see [Lantiq SDK (OpenWrt)](/firmware-lantiq-openwrt): Peter-Pon has its own OMCI engine, so the `omcid` and `omci_pipe.sh` specific commands may differ.

# Going back to the original firmware

`install.sh` keeps the old firmware in the other slot and prints, with the real slot numbers, the command to boot it again: it is `fw_setenv committed_image 0|1` followed by a reboot (see [Huawei MA5671A: booting to a different image](/ont-huawei-ma5671a#booting-to-a-different-image)); the slot can also be chosen from the *Flash* page. If the old firmware has been overwritten, write back the backup made before installing.

On the Nokia G-010S-A the way back is made by `g010sa_pc.sh restore`, see [Peter-Pon on the Nokia G-010S-A](/firmware-peter-pon-nokia-g-010s-a#going-back-to-the-original-firmware); on the Zyxel PMG3000-D20B by `pmg3000_pc.sh restore`, see [Peter-Pon on the Zyxel PMG3000-D20B](/firmware-peter-pon-zyxel-pmg3000-d20b#going-back-to-the-original-firmware).

Problems are reported from *GPON › PON Logger*: *Download* saves the report, *Report to the project* opens an issue on GitHub.

# Forks

These forks are not part of Peter-Pon and are not supported by the project: report their problems to their own authors.

| Fork | Adds | Page |
| --- | --- | --- |
| [OpenWrt-Ponstick](https://github.com/wackejohn/OpenWrt-Ponstick) | Ports to the MaxLinear PRX126 XGS-PON sticks and to the Nokia XS-010S-Q and XS-010X-Q, TR-069, VoIP, IPTV relay, Simplified Chinese | [OpenWrt-Ponstick](/firmware-openwrt-ponstick) |

# List of software versions

This is the history for all the sticks; what concerns a single model is marked with its name.

::: danger Upgrade if you run one of these
- **`r703` and earlier**: the web server has a critical fault (OpenWrt advisory GHSA-788h-w5m4-j5xv), anyone who can open the web page of the stick can take it over without a password. Fixed in `r704`.
- **`r702` to `r706`**: they can wear out a weak flash block, because a failed write of the EEPROM copy was tried again every 30 seconds without end. Fixed in `r707`. Only the sticks where that write fails are affected: check with `logread | grep "EEPROM snapshot"`, which then shows `U-Boot environment write failed (EEPROM snapshot): error -5`. On the Zyxel PMG3000-D20B this can cost the settings of the boot loader: if the line is there make a backup, then do not upgrade, restart or unplug the stick before asking the project.
:::

The settings are kept when upgrading from `r685` or later; from `r684` or earlier the identity must be set again.

| Version | Notes |
| ------- | ----- |
| r709 | 26 December 2026. Image of 6,816,558 bytes, Linux 6.18.68. Signed releases; `ponfigurator` builds the languages of the web UI into the image; *Module Data for the Router* can be switched off for routers whose I2C bus locks up (reported with UniFi, effect not confirmed); pseudonyms instead of blanks in the masked PON Logger reports; new ONT models (Zyxel PMG3000-D20B V1.00 and V2.50, AVM FRITZ!Box 5530 Fiber, VNPT iGate GW020H and GW040H) and sixteen models rebuilt from the original firmware, so what the OLT reads may change. With the router port at 1 Gbit/s uploads no longer lose packets (on a 1000/400 line from 180-280 to 350-370 Mbit/s) and the download queue is twice as long; services set by the OLT on another port of the original ONT reach the router; SFP EEPROM reads answered more reliably; when the OLT sends the restart command the stick first signs in again. **Nokia G-010S-A**: its own EEPROM chip is found also in cages without pull-ups |
| r708 | 24 December 2026. Upgrade into the other slot while the line stays up (about 35 seconds, then one restart of about 20), and `install.sh --free-slot` carries the settings over; HTTPS; faster start (PON line in 11 seconds instead of 15, network in 14 instead of 18.5, web pages in 15 instead of 23.5); in-place upgrades write only the parts that differ; fixed the restarts every 10 minutes or so on lines where the OLT pushes its own firmware (since r697) and a false "transmit power too high" alarm; `omng flash_map start` replaces `config_onu switch`. **Zyxel PMG3000-D20B**: a restart or an upgrade while a setting was being saved could leave the stick unable to start, now the save is finished first; the upgrade into the other slot does not apply (single slot) |
| r707 | 23 December 2026. A failed write of the boot settings is tried at most three times (see the warning above); fixed VLAN services lost or on the wrong VLAN on lines with more than one port; a mistake in `/etc/config/gpon` no longer leaves the stick without network; `failsafe_delay` holds back only the PON line; start 1-3 seconds faster; progress bar in `ponfigurator`, used by a user on a real Nokia G-010S-A; ONT models closer to the originals (Electra G22, MPR 615, Junuo GP87, Ubiquiti Wave Fiber ONU, Nokia G-010G-R, Leox LXT-010S-H) |
| r706 | 22 December 2026. Linux 6.18.68; ONT models Electra G22, Junuo GP87 and Ubiquiti Wave Fiber ONU; fixed the web pages that stopped answering after about a thousand refreshes of the *Overview* page; a shared ONT profile can no longer switch off the LAN port or the web pages of the stick; the saved copy of the laser calibration is no longer overwritten when the original is lost. **Zyxel PMG3000-D20B**: a failed flash step while writing the single copy of the boot settings is tried again instead of losing them |
| r705 | 22 December 2026. First release with `ponfigurator`; `install.sh` writes the boot settings in a safer order (a power cut between two writes no longer leaves some sticks unable to start); security fix: a web login that may only read could get the login of the AI agent, which can write; switches to keep the laser at normal power and to take the PON line down. **Nokia G-010S-A**: its own EEPROM is read again after a short hold of the bus clock |
| r704 | 15 December 2026. Image of 6,816,391 bytes, Linux 6.18.67 and two months of OpenWrt fixes. When the upload queue fills, the stick sends Ethernet PAUSE frames to the router instead of dropping packets (on by default at 2.5 Gbit/s; an upload to a server 157 ms away went from about 200 to about 370 Mbit/s); *Link speed to the router* setting (Automatic, 1 or 2.5 Gbit/s, reverted after 5 minutes unless kept), the U-Boot variable `sgmii_mode` is no longer read; drops of the upstream and downstream queues shown (`omng qos_hw`); QinQ with untagged frames from the router; fixed the critical fault of the web server (see the warning above); GPON pages open much faster. **Zyxel PMG3000-D20B**: `pmg3000.sh` rewritten (it stops the original firmware and works from RAM) and completed on a simulated stick; the one of the earlier releases never finished and its printed U-Boot lines could leave the stick unbootable |
| r703 | Second QinQ arrangement (the router sends one VLAN, the stick adds the operator's one); power saving off by default; the vendor fields of the SFP EEPROM can be written to the stick's own EEPROM chip (experimental, `sfp_i2c --chip-test`); custom profiles can add entities the original ONT does not have; the pins driven by the stick reach their pads: on the Nokia G-010S-A the module-present pin works and the serial console goes quiet a few seconds after the start, on the Zyxel PMG3000-D20B the TX fault pin reaches the router |
| r702 | *Last-resort settings* page; automatic switch to OMCC version 128 on Huawei OLTs that keep disconnecting the stick; fixed the upload held to about 4 or 10 Mbit/s (rate limits in kbit/s read as bytes per second) and TV on Huawei OLTs at OMCC version 128/130; QinQ delivery to the router; firmware pushed by the OLT can be saved (`omng olt_image`), never installed; programs no longer built as MIPS16 (LuCI about twice as fast); start about 3 seconds faster (U-Boot `bootdelay` 1 s, no failsafe wait), EEPROM answered 0.5 s after power-on; 960 KiB for the settings; `kmod-*` packages can no longer be installed; Italian language package; fixes for Winbond W25Q128 and GigaDevice flash chips |
| r696 | Image of 6,816,390 bytes; first release with Zyxel PMG3000-D20B support: converter `pmg3000.sh` (experimental, it never finishes the conversion) and single-slot layout, the Zyxel calibration is read from its factory record (`SECTION_EGIS`) and its single copy of the U-Boot environment is read correctly; the G-010S-A `convert` unmounts `/configs` and `/logs` by itself; ONT profile editor, more ONT models; the identity settings of r684 and earlier are not carried over; fixed a restart after 12 hours of laser transmit time (every release since r663) |
| r684 | Image of 7,078,534 bytes, Linux 6.18.55; first version reported working on the Zyxel PMG3000-D20B (installed by hand) |
| r682 | Image of 6,816,390 bytes, Linux 6.18.55; *What the OLT sees* tab and ONT model list, monitoring API (Home Assistant, Prometheus), Nokia G-010S-A conversion (`G010SA.txt`, experimental), quad reads of the Macronix flash chips, Turkish language package; the U-Boot variables `mib_file` and `omci_iop_mask` are no longer read |
| r681 | 87 devices in 6 families in the OMCI library |
| r650 | Bench version used for the boot time comparison of the project page |
