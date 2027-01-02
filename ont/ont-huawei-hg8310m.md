---
title: Huawei HG8310M
has_children: false
parent: Huawei
pon: GPON
settings: serial, vendor, equipment
kernel: 3.10.53
---

# Hardware Specifications

|                 |                                  |
| --------------- | -------------------------------- |
| Vendor/Brand    | Huawei                           |
| Model           | EchoLife HG8310M                 |
| Chipset         | HiSilicon SD5115 (SD511X)        |
| Flash           |                                  |
| RAM             |                                  |
| System          | Linux 3.10.53-HULK2 (uClibc, busybox); dual-bank |
| 2.5GBaseT       | No (1x GE)                       |
| Optics          | SC/UPC                           |
| IP address      | 192.168.1.200                    |
| Web Gui         | ✅                               |
| SSH             |                                  |
| Telnet          | ✅ (`root` / `admin` → restricted `WAP>` diagnose CLI) |
| Serial          | UART, console on `ttyAMA1` (header not yet located) |
| Serial baud     | 115200                           |
| Serial encoding | 8-N-1                            |
| Form Factor     | ONT                              |

<OntDrawing name="huawei-hg8310m" />

The EchoLife HG8310M is a bridge type GPON ONT with one GE port. Some resellers sell it as an XPON (GPON/EPON) ONT, but the datasheet only lists GPON.

The HG8310M is also sold rebadged by small ISPs. One confirmed example is the **UBIQCOM UB5010G** ("XPON ONU", seen on Instanet Broadband, India): identical hardware under a different skin, same Huawei firmware and `WAP>` CLI. `display equipId` on it returns `HG8310M`.

::: info
Values below were read from a unit running firmware **V300R017C00SPC150** (U-Boot 2010.03), so some may differ on other releases.
:::

## Access

### Telnet

Telnet (port 23) is open. On the observed build the login `root` / `admin` works and drops into the Huawei **SmartAX diagnose CLI** (`WAP>`) — a *restricted* shell, not a full root shell: commands are backed by `/bin/sh` scripts, and `cat`, `shell` and a generic `help` are not available. Enter `?` for the command list (234 commands on this build).

::: warning
Five failed telnet logins lock the service for 300 seconds. Do not brute-force.
:::

Useful read-only commands:

```console
WAP> display equipId        # real model -> HG8310M
WAP> display version         # software + hardware version
WAP> display inner version   # full build string, e.g. V300R017C00SPC150B235
WAP> display sn              # GPON serial number (see below)
WAP> display onu info        # GPON registration state (O5 = operational)
WAP> display optic           # Rx/Tx power, temperature, voltage, bias
WAP> display pon statistics  # PLOAM up/down counters, link health
WAP> ifconfig                # confirms br0 bridges gem1 (GPON) <-> eth0 (LAN)
```

### Web UI

Standard Huawei login stack (`/login.cgi`, `/asp/GetRandCount.asp`, `md5.js`, `RndSecurityFormat.js` = SHA-256). The default `admin` account is forced through a password change before it serves any content page. The token returned by `GetRandCount.asp` carries a UTF-8 BOM that must be stripped before hashing.

## Serial

`/proc/cmdline` shows `console=ttyAMA1,115200`, so the boot console is UART `ttyAMA1` at 115200 8-N-1. The physical header pads have not been located/photographed yet — contributions welcome.

## Finding the vendor ID / serial number

`display sn` returns 16 hex characters. The first 4 bytes are the **vendor ID in ASCII**: `48 57 54 43` = `HWTC` (Huawei). So the GPON-SN presented to the OLT is `HWTC` + the remaining 4 bytes. `display equipId` returns the **equipment ID** `HG8310M`.

On the observed bridge-mode line, no PLOAM password or LOID was set (checked via OMCI MIB and CLI) → **SN-only authentication**. This makes it a candidate for GPON SFP-stick replacement (clone `HWTC` vendor ID + SN onto an RTL960x stick); your ISP's auth mode may differ, so verify first.

## Specifications

From the datasheet:

|                           |                                                                              |
| ------------------------- | ---------------------------------------------------------------------------- |
| GPON port                 | Class B+, receiver sensitivity -27 dBm, wavelengths US 1310 nm, DS 1490 nm   |
| Authentication            | SN or password (ITU-T G.984.3)                                               |
| Management                | OMCI, Web UI, dual-system software backup and rollback                       |
| Dimensions (H x W x D)    | 115 x 94 x 27 mm (V300R015C00 and earlier), 82 x 90 x 27 mm (V300R015C10)    |
| Weight                    | < 500 g                                                                      |
| Operating temperature     | 0 °C ~ +40 °C                                                                |
| Static power consumption  | 3 W (V300R015C00), 2 W (V300R015C10)                                         |
| Maximum power consumption | 3.5 W (V300R015C00), 2.5 W (V300R015C10)                                     |
| Indicators                | POWER/PON/LOS/LAN                                                            |

# Miscellaneous Links

- [EchoLife HG8310M Datasheet (hi-network.com)](https://www.hi-network.com/action/download?file=huawei-echolife-hg8310m-brochure-datasheet)
- [UBIQCOM UB5010G = HG8310M teardown, CLI reference & web-login client (GitHub)](https://github.com/iwtga/ubiqcom-ub5010g)
