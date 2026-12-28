---
title: Zaram ZXOS11NPI
has_children: false
alias: Nokia XS-010S-Z
parent: Zaram
os: rtems
---

# Hardware Specifications

|                  |                                                                                   |
| ---------------- | --------------------------------------------------------------------------------- |
| Vendor/Brand     | Zaram Technology                                                                  |
| Model            | ZXOS11NPI (XGS-PON SFP+ ONU stick)                                                |
| Chipset          | Zaram ZX300                                                                       |
| Flash            | 16 MiB (128 Mbit) SPI NOR                                                         |
| RAM              | 64 MiB (512 Mbit) LPDDR                                                           |
| CPU              | SPARC big-endian 32-bit (LEON3)                                                   |
| System           | RTEMS 5.0.0 (ZXOS)                                                                |
| SFP interfaces   | 10GBASE-R (SFI/XFI 10.3125 Gbps)                                                  |
| Optics           | SC/UPC or SC/APC, TX 1270 nm / RX 1577 nm, 9.9532 Gbps XGS-PON                    |
| Power            | 3.3 V, typical < 2 W                                                              |
| IP address       | 192.168.200.1/24 (untagged only)                                                  |
| Web Gui          | ❌                                                                                |
| SSH              | ✅ user: `admin`, password: `zrmt123!@#`                                          |
| Telnet           | ✅ user: `admin`, password: `zrmt123!@#`                                          |
| Serial           | ✅ UART console                                                                   |
| Form Factor      | miniONT SFP+                                                                      |

<SfpDrawing name="zaram-zxos11npi" />

The Zaram ZXOS11NPI is an XGS-PON SFP+ ONU stick built around the Zaram ZX300
SoC. It runs RTEMS 5.0.0 with a main SMP image and separate `pon` and `ethc`
sub-CPU images.

## Rebrands and resellers

| Company                                  | Product Number                                                | Notes                                              |
| ---------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------- |
| [Nokia](https://www.nokia.com/)          | [XS-010S-Z](https://onestore.nokia.com/asset/210630)          | OEM variant; Nokia datasheet references `ZXOS11NPI` |

## List of software versions

| Version         | Build date (UTC)  | Notes                                                                                  |
| --------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `ZR00_V090.02`  | 2023-09-14        | Board mask `0x3`                                                                       |
| `ZR00_V090.08`  | 2024-04-15        | Board mask `0x7` (adds board-ID group `0x4`), ONT ENV/`product-info`, PON/OMCI fixes   |

Changes in `ZR00_V090.08` compared with `ZR00_V090.02` (from firmware diff):

- OMCI: `MIBReset` retry path, new `disablePacketBasedTimeSync` attribute, and
  fixed `expectedPortCount` attribute name in two MIB XML blocks.
- PON/PLOAM: PLOAM buffer-overflow recovery, equalization-delay updates and
  O7/EmergencyStop handling.
- Multicast/IGMP: multicast ME/VLAN filtering, static group handling and group
  accounting improvements.
- Main image: flash-backed ONT ENV block (`OENV` at `0x62000`/`0x64000`) and
  `product-info` CLI for `equipment_id`/`equipment_ver` and SFP A0h/A2h fields.
- SFP/SyncE/PTP driver and diagnostic updates; `ppc.image`, all `*_boot.image`
  payloads and `ice40ul.bin` are unchanged.

## Default credentials

Management is available over SSH, Telnet and UART; the stick has no web UI.
The default management IP is `192.168.200.1/24` (untagged only, host side e.g.
`192.168.200.2/24`).

| Username | Password     |
| -------- | ------------ |
| `admin`  | `zrmt123!@#` |

The password can be changed with `passwd` (`passwd -u <user>` for a specific
user). SSH is Dropbear 2017.75; modern OpenSSH clients may require
`-o HostKeyAlgorithms=+ssh-rsa`. Telnet can be controlled with the `telnet_en`
environment variable.

## Flash layout

The 16 MiB SPI NOR flash layout derived from firmware code (not yet confirmed
with a hardware flash dump):

| Offset     | Size      | Purpose                                                    |
| ---------- | --------- | ---------------------------------------------------------- |
| `0x000000` | `0x040000`| Boot/FPGA area                                             |
| `0x040000` | `0x001000`| `fwenv` copy 1                                             |
| `0x050000` | `0x001000`| `fwenv` copy 2                                             |
| `0x062000` | `0x001000`| ONT ENV copy 1 (`ZR00_V090.08`)                            |
| `0x064000` | `0x001000`| ONT ENV copy 2 (`ZR00_V090.08`)                            |
| `0x080000` | `0x500000`| Firmware slot 0 (`image0_addr`, 5 MiB window)              |
| `0x580000` | `0x500000`| Firmware slot 1 (`image1_addr`, 5 MiB window)              |
| `0xa80000` | `0x200000`| JFFS2 log/config filesystem mounted at `/mnt`              |
| `0xc80000` | `0x380000`| Rest of flash                                             |

## Firmware format

- Custom big-endian ZXOS container (magic `0x2f029c4a`) with a 0x40-byte
  header, 16-word header checksum (`sum == 0xffffffff`), payload CRC32,
  board-compatibility mask at `0x34` and a fixed 32-slot section table at
  `0x40`.
- Sections are stored raw or Okumura-LZSS compressed (`flags = 1`); main
  sections are `.text`, `.rtemsroset` and `.data`.
- `.data` embeds an 18-entry TAR rootfs containing `/etc/passwd`, `/etc/group`,
  `/etc/xgspon_r2-default.xml` and `/firmware/*`.
- `/firmware` contains `pon.image`, `ethc.image`, `ppc.image` and the
  `*_boot.image` sub-CPU images (all SPARC RTEMS; `ppc` is not PowerPC) plus
  `ice40ul.bin`, a Lattice iCE40UL1K-CM36A FPGA bitstream.

### Board compatibility

The container header board mask (`0x34`) is checked against the runtime
`board_id`:

| board_id                                                   | Bit   | Product                    | Board                 |
| ---------------------------------------------------------- | ----- | -------------------------- | --------------------- |
| `0x00000000`, `0xbd100002`, `0xbd000002`, `0xbd000003`, `0xbd200003` | `0x1` | `ZXOS11NPI` | `ZX300R00`–`ZX300R03` |
| `0xbd200104`                                               | `0x2` | `ZXOS11EPI`                | `ZX300R04`            |
| `0xbd200005`, `0xbd200105`                                 | `0x4` | `ZXOS11NPI`/`ZXOS11EPI`    | `ZX300R03`/`ZX300R04` |

`ZR00_V090.02` (mask `0x3`) accepts bits `0x1` and `0x2`; `ZR00_V090.08`
(mask `0x7`) also accepts group `0x4`.

## Changing the ONU serial

The PLOAM serial and registration ID are stored in the persistent `fwenv`
environment:

| Field     | Description                                 | Factory default          |
| --------- | ------------------------------------------- | ------------------------ |
| `sn_vsid` | 4-byte vendor ID (ASCII, big-endian)       | `0x5a524d54` (`ZRMT`)    |
| `sn_vssn` | 4-byte serial number                        | `0xaaaa0002`             |
| `reg_id`  | 36-byte registration ID string              | `ZRMT` (rest zero)       |

Read the current values and set the required ones:

```sh
getenv sn_vsid
getenv sn_vssn
getenv reg_id

# Example values only
setenv sn_vsid 0x48575443   # "HWTC"
setenv sn_vssn 0x12345678
setenv reg_id HWTC12345678

saveenv
reset
```

`setenv` only updates RAM; `saveenv` persists both `fwenv` copies to flash and
`reset` applies the new identity. `reg_id` is independent of `sn_vsid`/`sn_vssn`
and must be set separately.

On `ZR00_V090.08`, equipment identity can also be overridden persistently
through the ONT ENV block:

```sh
product-info show all
product-info set equipment_id <20-byte string>
product-info set equipment_ver <14-byte string>
product-info save
reset
```

`ZR00_V090.02` has no `product-info`/ONT ENV block; these values are derived
from `board_id`. No PLOAM password field or handler is exposed in this
firmware.

## CLI

The CLI is available over UART, SSH and Telnet. The RTEMS shell provides common
built-ins (`help`, `ls`, `cat`, `ifconfig`, etc.) in addition to the Zaram
commands. Use `help <command>` on the device for exact syntax.

### Diagnostics

| Command                                                     | Description                                                                 |
| ----------------------------------------------------------- | --------------------------------------------------------------------------- |
| `ver`                                                       | Firmware/PON/ETHC versions and image slot state                             |
| `printenv`                                                  | Environment dump, `fwenv` location/CRC and reboot reason                    |
| `getenv <name>`                                             | Read one environment variable                                               |
| `sysmon cpu\|memory\|process\|mdsync`                       | CPU, memory, process and MIB sync status                                    |
| `onu show ponlink`                                          | PON link status                                                             |
| `onu show pon sync\|activation\|serdes\|counter\|optic`     | PON sync/activation, SerDes quality, counters and optics                    |
| `sfp info` / `sfp dump uni`                                 | SFP DDM: temperature, voltage, TX bias, TX/RX optical power                 |
| `switch show mac\|vlan\|port status\|counter\|sfp`          | Switch MAC table, VLANs, port state, counters and SFP status                |
| `switch serdes info`                                        | Host-side SerDes quality                                                    |
| `showme <class> <instance> [xml]`                           | OMCI ME/attribute view (`showme 256 0`, `showme * xml`)                     |
| `alarm show current`                                        | Active OMCI alarms                                                          |
| `zdump omci -10` / `zdump pon -10` / `zdump ethc -10`       | Recent OMCI/PLOAM/ETHC history                                              |
| `log show mod PON` / `log show dbg_level`                   | Logs and debug levels (`log show ... flash` for flash logs)                 |
| `mcast showg` / `mcast showh`                               | IGMP multicast group/host diagnostics                                       |
| `capture start\|stop\|show`                                 | CPU packet capture with filters/exclusions                                  |
| `ping <ip>` / `tftp ...`                                    | Connectivity test and file download to the stick                           |

### Environment variables

| Variable                                    | Description                                                        |
| ------------------------------------------- | ------------------------------------------------------------------ |
| `inet`, `netmask`                           | Management IP/netmask, default `192.168.200.1/24`; applied after reset |
| `mac_addr`                                  | Device MAC address                                                 |
| `telnet_en`                                 | Enable/disable Telnet                                              |
| `target_image`, `next_active_image`         | Image slot selection and boot state                                |
| `board_id`, `board_revision`, `equipment_id` | Board and equipment identity                                      |
| `sn_vsid`, `sn_vssn`, `reg_id`              | PLOAM serial and registration ID                                   |

`getenv`/`printenv` read values, `setenv <name> <value>` updates RAM and
`saveenv` persists them to flash.

### Other commands

| Command                             | Description                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------- |
| `passwd`                            | Change login password (`passwd -u <user>` for a specific user)              |
| `onu`                               | PON/QoS/FPGA diagnostics, resets, loopback/PRBS and `onu show` subcommands  |
| `sfp`                               | SFP info/DDM and EEPROM read/write (`sfp rd/wr`, `sfp wr_eeprom`, etc.)     |
| `switch`                            | MAC/VLAN/port/ACL/counter config and diagnostics                            |
| `mcast`                             | Multicast diagnostics and toggles                                           |
| `omci`                              | OMCI attribute test changes (`omci setattr`) and `omci pm status`           |
| `alarm` / `arc`                     | OMCI alarm generation and alarm reporting control                           |
| `zreg`                              | Direct SoC register read/write (`main`, `pon`, `ethc`)                      |
| `log`                               | Debug level and JFFS2 flash log management                                  |
| `cfm`                               | CFM/OAM diagnostics and configuration                                       |
| `product-info`                      | SFP EEPROM and equipment identity fields (`.08`)                            |
| `tx_state`                          | Optical transmitter on/off                                                  |
| `test` / `debug` / `synce`          | Feature test, debug and SyncE/FPGA controls                                 |
| `console` / `ssh`                   | Console output and SSH options (`ssh uni`, `ssh reset_passwd`)              |

## Firmware update

Firmware slots start at `0x80000` (`image0`) and `0x580000` (`image1`).
`fuse image0 <file>` / `fuse image1 <file>` verify the ZXOS container before
writing it to a slot; `wflash <file> <addr>` performs a raw erase/write without
image verification. `tftp` can download the image to the stick first.

::: warning
`wflash` does not validate image format or board compatibility. Do not power
off during `fuse`, `wflash`, `saveenv` or `product-info save` writes.
:::

## Good to know

- The stick resets on a 60 s watchdog timeout, 30 s without coming online after
  PON init, OMCI/PLOAM reset request, 600 s without T-CONT allocation, 20 s
  without a bandwidth map during activation, or OMCI Tx failure.
- The reboot reason is stored in `/mnt/reboot_reason` and shown by `printenv`;
  logs are saved in `/mnt/log_0.txt` and `/mnt/log_1.txt`.
- Firmware verification checks container magic, header checksum, board
  compatibility, file size and payload CRC32; there is no cryptographic
  signature.

# Miscellaneous Links

- [Zaram Technology](http://www.zaram.com)
- [Nokia ONT XS-010S-Z datasheet](https://onestore.nokia.com/asset/210630)
