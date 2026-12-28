<ImageFigure file="g-010s-q-teardown-1.jpg" alt="Nokia G-010S-Q Teardown Up" caption="Nokia G-010S-Q Teardown Up" />
<ImageFigure file="g-010s-q-teardown-2.jpg" alt="Nokia G-010S-Q Teardown Down" caption="Nokia G-010S-Q Teardown Down" />

::: danger Warning
Do not flash the firmware of other sticks with the same chipset, like the [V-SOL V2801F](/ont-vsol-v2801f). The U-Boot of CIG starts only a kernel inside a [cramfs image with a CRC at the end](/ont-cig-g-97cp#firmware-image-format). Do not write a full dump of another stick either: a user did it with a dump of the V2801F on a G-010S-Q, and the stick [did not start anymore](https://github.com/Anime4000/RTL960x/issues/52).
:::

## List of software versions

| Version       | Stick                 | Notes                    |
| ------------- | --------------------- | ------------------------ |
| R4.2.104.033e | D-Link DPN-100 Rev C1 | Wind, has telnet enabled |
| R4.2.104.039  | D-Link DPN-100 Rev C1 | Wind, no telnet access   |
| R4.2.104.046  | Nokia G-010S-Q        | From its boot log        |

## List of partitions

Read on the D-Link DPN-100 Rev C1. The boot log of the Nokia G-010S-Q shows the same ones:

| dev  | size     | erasesize | name     |
| ---- | -------- | --------- | -------- |
| mtd0 | 00080000 | 00010000  | "Boot"   |
| mtd1 | 00180000 | 00010000  | "Config" |
| mtd2 | 00700000 | 00010000  | "ImageA" |
| mtd3 | 00700000 | 00010000  | "ImageB" |

## Enable full telnet shell

With the firmware of the Nokia G-010S-Q, the full telnet and a second factory IP can be enabled by sending the [Nokia magic packet](https://github.com/YuukiJapanTech/CA8271x/blob/main/doc/rootShell.md#nokia-xs-010x-r).

If the factory mode is enabled successfully, the second IP `192.168.188.1/24` is assigned to the SFP LAN interface: use this IP to log in to the privileged accounts.

The new login credentials are `ATE` / `CATS2388` and `ONTUSER` / `sha256 of SN formated as GPONa1b2c3d4` with GponCLI shell.

