---
title: Nokia G-010S-Q
has_children: false
parent: Nokia
alias: CIG G-97S
---

# Hardware Specifications

|                  |                                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------- |
| Vendor/Brand     | Nokia                                                                                                             |
| Model            | G-010S-Q                                                                                                          |
| ODM              | CIG                                                                                                               |
| ODM Product Code | G-97S                                                                                                             |
| Chipset          | [Realtek RTL9601CI](/chipset-realtek-rtl960x)                                                                     |
| Flash            | 16 MB (Macronix MX25L12835F)                                                                                      |
| RAM              | 32 MB (DDR2)                                                                                                      |
| CPU Clock        | 112 MHz                                                                                                           |
| Bootloader       | U-Boot 2011.12.NA-svn141204 (CIG 3.04.11)                                                                        |
| System           | Linux 2.6.30.9 (luna SDK V1.9.0, cramfs)                                                                         |
| SFP interfaces   |                                                                                                                   |
| Optics           |                                                                                                                   |
| IP address       | 192.168.100.1                                                                                                     |
| Web Gui          | ✅ Port 80 (⚠️ *only available when the PON connection **IS NOT** estabilished*), user `admin`, password `1234`    |
| Telnet           | ✅ user `admin`, password `1234`, but has access to limited GponSLID, full shell can be unlocked.                 |
| SSH              |                                                                                                                   |
| Telnet           |                                                                                                                   |
| Serial           |                                                                                                                   |
| Form Factor      | miniONT SFP                                                                                                       |

<NokiaName name="G-010S-Q" />

<ImageFigure file="g-010s-q-teardown-1.jpg" alt="Nokia G-010S-Q Teardown Up" caption="Nokia G-010S-Q Teardown Up" />
<ImageFigure file="g-010s-q-teardown-2.jpg" alt="Nokia G-010S-Q Teardown Down" caption="Nokia G-010S-Q Teardown Down" />

<!--@partial: ./_partials/ont-nokia-useful-command.md-->

## Root shell via LAN telnet (factory mode unlock)

Full telnet and a root shell can be enabled over LAN by sending a [Nokia magic packet](https://github.com/YuukiJapanTech/CA8271x/blob/main/doc/rootShell.md#nokia-xs-010x-r) — no UART or SPI clip is needed.

The `0xC199` Ethernet frame is caught by the `l2_drv.ko` kernel driver, which installs an ACL rule at boot to trap it. When the first 4 payload bytes are `00 00 00 01`, the driver raises a kernel event that `MecMgr` listens for. `MecMgr` then starts `telnetd`, adds a secondary IP `192.168.188.1/24` to the LAN interface, and writes `/tmp/.factory_test_en` to unlock factory-mode logins.

::: warning
Factory mode is volatile — a reboot clears it. Re-send the magic packet to get back in.
:::

### Step 1: Send the magic packet

From a PC wired to the stick:

```sh
sudo python3 -c '
from scapy.all import *
[sendp(Ether(dst="ff:ff:ff:ff:ff:ff", type=0xc199)/Raw(load=b"\x00\x00\x00\x01" + b"\x00"*42), iface=i, count=1, verbose=False) for i in get_if_list() if i != "lo"]
'
```

### Step 2: Join the 188 subnet and telnet in

```sh
sudo ip addr add 192.168.188.2/24 dev eth0
telnet 192.168.188.1
```

::: info
You must connect from the `192.168.188.0/24` subnet — the stick rejects `ONTUSER` logins from `192.168.100.0/24`.
:::

### Step 3: Log in

Two accounts are available, both running GponCLI as `uid=0(root)`:

| User       | Password                                                                 |
| ---------- | ------------------------------------------------------------------------ |
| `ATE`      | `CATS2388`                                                               |
| `ONTUSER`  | SHA-256 of the serial in **lowercase** (e.g. `ALCLxxxxxxxx`, not uppercase) |

The telnet login prompt prints the exact serial string used, e.g. `sn [ALCLxxxxxxxx]`. Hash it to get the `ONTUSER` password:

```sh
printf '%s' 'ALCLxxxxxxxx' | sha256sum
```

### Step 4: Drop to root shell

```
#ONT> system/shell
# id
uid=0(root) gid=0
```

## Boot log

::: details Boot log (stock firmware, ImageB, R4.2.104.046)
<<< ./serial_dump/nokia-g-010s-q-bootlog.txt
:::

# Miscellaneous Links

- [Nokia G-010S-Q](https://github.com/Anime4000/RTL960x/issues/52) — includes the [root shell method](https://github.com/Anime4000/RTL960x/issues/52#issuecomment-5835247049)
- [CIG G-97S DataSheet](https://web.archive.org/web/20230803034001/https://www.cigtech.com/wp-content/uploads/2018/09/G-97S_DataSheet_V2.pdf)
- [MIB file parser](https://github.com/nanomad/nokia-ont-mib-parser) for NOKIA's GPON ONTs (*helps you parsing the .mib file located in `/mnt/rwdir`*)


