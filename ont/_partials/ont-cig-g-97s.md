<ImageFigure file="g-010s-q-teardown-1.jpg" alt="Nokia G-010S-Q Teardown Up" caption="Nokia G-010S-Q Teardown Up" />
<ImageFigure file="g-010s-q-teardown-2.jpg" alt="Nokia G-010S-Q Teardown Down" caption="Nokia G-010S-Q Teardown Down" />

::: danger Warning
Do not flash the firmware of other sticks with the same chipset, like the [V-SOL V2801F](/ont-vsol-v2801f). The U-Boot of CIG starts only a kernel inside a [cramfs image with a CRC at the end](/ont-cig-g-97cp#firmware-image-format). Do not write a full dump of another stick either: a user did it with a dump of the V2801F on a G-010S-Q, and the stick [did not start anymore](https://github.com/Anime4000/RTL960x/issues/52).
:::

## List of software versions

| Version       | Stick                 | Notes                    |
| ------------- | --------------------- | ------------------------ |
| R4.2.104.033e | D-Link DPN-100 Rev C1 | Wind, has telnet enabled |
| R4.2.104.035a | CIG G-97S             | Vendor ID `RSHF`         |
| R4.2.104.039  | D-Link DPN-100 Rev C1 | Wind, no telnet access   |
| R4.2.104.046  | Nokia G-010S-Q        | From its boot log        |
| R4.2.104.049  | GO Fiber G-97S        | Vendor ID `DRCO`         |
| R4.2.104.049  | GO Fiber GF25         | Vendor ID `GFBD`         |

## List of partitions

Read on the D-Link DPN-100 Rev C1. The boot log of the Nokia G-010S-Q shows the same ones:

| dev  | size     | erasesize | name     |
| ---- | -------- | --------- | -------- |
| mtd0 | 00080000 | 00010000  | "Boot"   |
| mtd1 | 00180000 | 00010000  | "Config" |
| mtd2 | 00700000 | 00010000  | "ImageA" |
| mtd3 | 00700000 | 00010000  | "ImageB" |

## Root shell via LAN telnet (factory mode unlock)

With the firmware of the Nokia G-010S-Q, full telnet and a root shell can be enabled over LAN by sending a [Nokia magic packet](https://github.com/YuukiJapanTech/CA8271x/blob/main/doc/rootShell.md#nokia-xs-010x-r) — no UART or SPI clip is needed.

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
| `ONTUSER`  | SHA-256 of the serial, with the last 8 digits in **lowercase**, e.g. `ALCLa1b2c3d4` |

The telnet login prompt prints the exact serial string used, e.g. `sn [ALCLa1b2c3d4]`. Hash it to get the `ONTUSER` password:

<OntPassword variant="cig-g97s" script-lang="bash">

```sh
printf '%s' 'ALCLa1b2c3d4' | sha256sum
```

</OntPassword>

### Step 4: Drop to root shell

```
#ONT> system/shell
# id
uid=0(root) gid=0
```
