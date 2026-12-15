---
title: Peter-Pon on the Nokia G-010S-A
has_children: false
parent: Peter-Pon
---

The [Nokia G-010S-A](/ont-nokia-g-010s-a) (CIG board) is supported by [Peter-Pon](/firmware-peter-pon), but its flash has a different layout from the one of the Huawei MA5671A / Nokia G-010S-P and a different U-Boot (`U-Boot 2015.04-lantiq-gpon-1.3.6.1`). The release includes a converter, `g010sa.sh`, with its PC side `g010sa_pc.sh` and the instructions in `G010SA.txt`: it converts the flash to the two-slot layout of the G-010S-P and installs Peter-Pon in one step, and it can undo everything from a backup kept on the PC.

::: warning
The conversion keeps the laser calibration (`goi_config`, in the U-Boot environment), but it overwrites the identity partitions (`ri`, `sfp`, `ribackup`) and the Nokia settings (`configfs`, `logfs`): from then on they exist only in the backup on the PC. Write down the GPON serial number and the PLOAM password before starting: Peter-Pon asks for them.
:::

`install.sh` refuses an unconverted G-010S-A, and also a G-010S-A whose U-Boot is not the `1.3.6.1` build: do not run it for the first install, `g010sa.sh` installs Peter-Pon itself.

# Flash layout before and after

The original layout has two 6 MiB firmware slots, followed by the Nokia partitions. The Peter-Pon image (6.5 MiB for `r696`) does not fit in a 6 MiB slot. The conversion moves the slot boundaries to the ones of the G-010S-P (`0x0C0000` and `0x800000`): boot loader and environment do not move, the original firmware stays in the new `image0` for the way back, and Peter-Pon is written in the new `image1`, over the end of the old `image1`, `configfs` and `logfs`.

<svg viewBox="0 0 740 330" width="100%" role="img" aria-label="Flash layout of the Nokia G-010S-A before and after g010sa.sh. Before: uboot, uboot_env, linux 6 MiB at 0x0C0000, image1 6 MiB at 0x6C0000, configfs at 0xCC0000, logfs at 0xDC0000, ri, sfp and ribackup from 0xFD0000. After: image0 of 7424 KiB at 0x0C0000 holds the original Nokia firmware followed by 1.25 MiB erased; image1 of 8192 KiB at 0x800000 holds Peter-Pon, written over the end of the old image1, configfs and logfs; ri, sfp and ribackup become part of the Peter-Pon settings area at its first start" style="font-family:var(--vp-font-family-mono);font-size:13px">
  <text x="10" y="16" style="fill:var(--vp-c-text-1);font-weight:600">Original G-010S-A layout (16 MiB)</text>
  <rect x="10" y="28" width="11.25" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="21.25" y="28" width="22.5" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <rect x="43.75" y="28" width="270" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="313.75" y="28" width="270" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="583.75" y="28" width="45" height="50" style="fill:var(--vp-c-tip-soft);stroke:var(--vp-c-tip-1)" />
  <rect x="628.75" y="28" width="92.81" height="50" style="fill:var(--vp-c-tip-soft);stroke:var(--vp-c-tip-1)" />
  <rect x="721.56" y="28" width="8.44" height="50" style="fill:var(--vp-c-danger-soft);stroke:var(--vp-c-danger-1)" />
  <text x="178.75" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">linux (image0)</text>
  <text x="178.75" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">6144 KiB, Nokia firmware</text>
  <text x="448.75" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">image1</text>
  <text x="448.75" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">6144 KiB, Nokia firmware</text>
  <text x="606.25" y="57" text-anchor="middle" style="fill:var(--vp-c-text-1);font-size:10px">configfs</text>
  <text x="675.15" y="57" text-anchor="middle" style="fill:var(--vp-c-text-1)">logfs</text>
  <text x="43.75" y="92" style="fill:var(--vp-c-text-3)">0x0C0000</text>
  <text x="313.75" y="92" text-anchor="middle" style="fill:var(--vp-c-text-3)">0x6C0000</text>
  <text x="583.75" y="92" text-anchor="middle" style="fill:var(--vp-c-text-3)">0xCC0000</text>
  <path d="M725.8 78 V112" style="stroke:var(--vp-c-text-2)" />
  <text x="720" y="116" text-anchor="end" style="fill:var(--vp-c-text-2)">ri, sfp, ribackup: identity, 3 × 64 KiB at 0xFD0000</text>
  <path d="M313.75 28 V228 M583.75 78 V228 M628.75 78 V228 M721.56 112 V228" style="stroke:var(--vp-c-text-3);stroke-dasharray:3 4" />
  <text x="10" y="166" style="fill:var(--vp-c-text-1);font-weight:600">After g010sa.sh convert (G-010S-P / MA5671A layout)</text>
  <rect x="10" y="178" width="11.25" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="21.25" y="178" width="22.5" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <rect x="43.75" y="178" width="270" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="313.75" y="178" width="56.25" height="50" style="fill:var(--vp-c-bg-soft);stroke:var(--vp-c-text-2);stroke-dasharray:4 3" />
  <rect x="370" y="178" width="303.8" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <rect x="673.8" y="178" width="56.2" height="50" style="fill:var(--vp-c-bg-soft);stroke:var(--vp-c-brand-1);stroke-dasharray:4 3" />
  <text x="178.75" y="200" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">image0: Nokia firmware</text>
  <text x="178.75" y="217" text-anchor="middle" style="fill:var(--vp-c-text-2)">kept for the way back</text>
  <text x="341.9" y="207" text-anchor="middle" style="fill:var(--vp-c-text-3);font-size:10px">erased</text>
  <text x="521.9" y="200" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">image1: Peter-Pon</text>
  <text x="521.9" y="217" text-anchor="middle" style="fill:var(--vp-c-text-2)">uImage + EROFS</text>
  <text x="701.9" y="202" text-anchor="middle" style="fill:var(--vp-c-text-3);font-size:10px">settings</text>
  <text x="701.9" y="215" text-anchor="middle" style="fill:var(--vp-c-text-3);font-size:10px">(overlay)</text>
  <text x="43.75" y="242" style="fill:var(--vp-c-text-3)">0x0C0000</text>
  <text x="370" y="242" text-anchor="middle" style="fill:var(--vp-c-text-3)">0x800000</text>
  <text x="730" y="242" text-anchor="end" style="fill:var(--vp-c-text-3)">0x1000000</text>
  <path d="M43.75 252 H368 M372 252 H730" style="stroke:var(--vp-c-text-2)" />
  <path d="M43.75 247 V257 M368 247 V257 M372 247 V257 M730 247 V257" style="stroke:var(--vp-c-text-2)" />
  <text x="205.9" y="272" text-anchor="middle" style="fill:var(--vp-c-text-2)">image0, 7424 KiB</text>
  <text x="551" y="272" text-anchor="middle" style="fill:var(--vp-c-text-2)">image1, 8192 KiB</text>
  <path d="M15.6 228 V296 M32.5 228 V316" style="stroke:var(--vp-c-text-2)" />
  <text x="20" y="300" style="fill:var(--vp-c-text-2)">uboot 256 KiB: never written</text>
  <text x="37" y="320" style="fill:var(--vp-c-text-2)">uboot_env 512 KiB (2 copies, goi_config calibration): only variables changed</text>
</svg>

| Range | Original | After the conversion |
| --- | --- | --- |
| `0x000000`–`0x040000` | `uboot` | `uboot` (never written) |
| `0x040000`–`0x0C0000` | `uboot_env` | `uboot_env` (only the boot variables change) |
| `0x0C0000`–`0x6C0000` | `linux` / `image0`, 6 MiB | `image0`: the original Nokia firmware, untouched |
| `0x6C0000`–`0x800000` | first 1.25 MiB of `image1` | `image0`: erased (the tail of the new 7424 KiB slot) |
| `0x800000`–`0xCC0000` | rest of `image1` | `image1`: Peter-Pon |
| `0xCC0000`–`0xDC0000` | `configfs` (Nokia settings) | `image1`: Peter-Pon |
| `0xDC0000`–`0xFD0000` | `logfs` (logs) | `image1`: Peter-Pon and its settings area |
| `0xFD0000`–`0x1000000` | `ri`, `sfp`, `ribackup` (identity) | `image1`: settings area, formatted by Peter-Pon at its first start |

```
before: mtdparts=sflash:256k(uboot)ro,512k(uboot_env),6144k(linux),6144k(image1),1024k(configfs),2112k(logfs),64k(ri),64k(sfp),64k(ribackup)
after:  mtdparts=sflash:256k(uboot)ro,512k(uboot_env),7424k(image0),8192k(linux)
```

## How the slot is chosen

The G-010S-A U-Boot chooses the slot with the Nokia variables `commit` / `next_active` and keeps a boot counter (`boot_fail`) that it increments and saves at every start: at 8 it switches to the other slot. The conversion replaces the slot choice with the MA5671A one, which uses `committed_image` and `imageN_is_valid` and resets the counter at every start.

```mermaid
flowchart LR
  subgraph ST [Original G-010S-A]
    A1["bootcmd=run flash_flash"] --> A2["select_image<br/>commit / next_active"] --> A3["boot_image0/1<br/>6144k slots"]
    A2 -. "boot_fail = 8" .-> A4["other slot"]
  end
  subgraph PP [After the conversion]
    B1["bootcmd=run flash_flash"] --> B2["select_image (MA5671A)<br/>committed_image=1<br/>boot_fail reset to 0"] --> B3["boot_image1<br/>kernel1_offs=0x800000<br/>addmtdparts1: 7424k/8192k"]
  end
```

| Variable | After the conversion |
| --- | --- |
| `select_image` | the MA5671A one (`committed_image`, `image0_is_valid`, `image1_is_valid`), with `setenv boot_fail 0` |
| `bootcmd` | `run flash_flash` |
| `addmtdparts0` | `setenv mtdparts mtdparts=sflash:256k(uboot)ro,512k(uboot_env),7424k(linux),8192k(image1)` |
| `addmtdparts1` | `setenv mtdparts mtdparts=sflash:256k(uboot)ro,512k(uboot_env),7424k(image0),8192k(linux)` |
| `kernel1_offs` | `0x800000` |
| `max_kernel_size` | raised when the Peter-Pon kernel needs it |
| `image0_is_valid`, `image1_is_valid` | `1`, `1` |
| `committed_image` | `1` (Peter-Pon) |
| `g010sa_backup` | the MD5 of the nine verified backup files, used by the way back and to resume after a power cut |

`goi_config` (laser calibration) and the identity variables are never written. If `goi_config` is the generic default built into this U-Boot (the settings of the stick were reset at some time), the script warns that the laser runs on generic values on any firmware.

# Procedure

You need a PC on the network of the stick with `ssh` and `scp`, the files `g010sa.sh`, `g010sa_pc.sh` and `*sysupgrade.bin` of the release, and about 20 minutes. The stick must be running from its first slot (`image0`), the normal case. `<user>` is the login of the stick: `ONTUSER` on the Nokia firmware, `root` on the other ones.

::: warning Legacy SSH algorithms
The SSH server (Dropbear) of the original Nokia firmware only offers the legacy `ssh-rsa` host key, which the recent OpenSSH clients disable: `ssh` and `scp` then fail with `no matching host key type found. Their offer: ssh-rsa`. Enable it for the stick on every command:

```sh
ssh -o HostKeyAlgorithms=+ssh-rsa <user>@<module>
scp -O -o HostKeyAlgorithms=+ssh-rsa FILE <user>@<module>:/tmp/
```

For the PC script, pass it with `SSH_OPTS`:

```sh
SSH_OPTS='-o HostKeyAlgorithms=+ssh-rsa' sh images/g010sa_pc.sh backup <user>@<module> g010sa_backup
```

`-O` makes `scp` use the legacy SCP protocol, because the stick has no SFTP server.
:::

```mermaid
flowchart TD
  A["1. backup: g010sa_pc.sh copies the nine partitions<br/>to the PC, each copy verified on the stick"] --> B["2. convert --dry-run: every check, the plan, no writes"]
  B --> C["convert M: MD5 of the backup into the env, boot_fail 0"]
  C --> D["convert W: Peter-Pon into the new image1<br/>(0x800000-0x1000000), each block read back"]
  D --> E["convert E: one env write<br/>select_image, addmtdparts, committed_image 1"]
  E --> F["reboot: Peter-Pon starts from image1"]
  F --> G{"starts?"}
  G -- no --> H["serial console: U-Boot prompt"]
```

Every step stops with a plain message when something is not as expected, and nothing is written before all its checks have passed. After a power cut during a step, start the stick again and run the same command again. `sh /tmp/g010sa.sh status` says where the stick is and what comes next.

## 1. Backup (Linux / macOS)

```sh
sh images/g010sa_pc.sh backup <user>@<module> g010sa_backup
```

It copies the nine partitions (`uboot uboot_env image0 image1 configfs logfs ri sfp ribackup`, 16 MiB) to the folder `g010sa_backup`, with `MD5SUMS`, `SHA256SUMS` and a manifest, and checks every copy on the stick. `logfs` changes at every login, so it is saved as it was when read. Keep the folder twice (e.g. on a second disk): it is the only way back, and it holds the serial number, the password and the laser calibration of the stick, so never send it to anyone. Do not restart the stick between this step and the next one.

## 2. Convert and install

```sh
scp -O images/*sysupgrade.bin <user>@<module>:/tmp/
ssh <user>@<module> 'sh /tmp/g010sa.sh convert --dry-run /tmp/<the .bin file>'
ssh <user>@<module> 'sh /tmp/g010sa.sh convert /tmp/<the .bin file>'
ssh <user>@<module> reboot
```

On the Nokia firmware, `convert` stops the log service and unmounts `/configs` and `/logs` by itself (since `r696`; with `r684` this had to be done by hand with `killall syslogd; umount /logs; umount /configs`). It leaves the serial console off, so that the router sees the module. Since `r703` the serial console also goes quiet a few seconds after the start, as on the Nokia firmware: the module-present pin shares its pad and is set by Peter-Pon. U-Boot and the first lines of the start are still printed.

The stick keeps its network until Peter-Pon is written. After the reboot Peter-Pon runs from `image1`; the next versions are installed with `install.sh` like on the G-010S-P.

## Windows

The same steps, one command at a time from `cmd.exe` (not PowerShell), in the folder with the files:

```bat
scp -O g010sa.sh <user>@<module>:/tmp/g010sa.sh
ssh <user>@<module> "sh /tmp/g010sa.sh backup"
ssh <user>@<module> "mkdir -p /tmp/g010sa"
```

Then for each `NAME` in `uboot uboot_env image0 image1 configfs logfs ri sfp ribackup`:

```bat
ssh <user>@<module> "sh /tmp/g010sa.sh read NAME" > NAME.bin
scp -O NAME.bin <user>@<module>:/tmp/g010sa/NAME.bin
ssh <user>@<module> "sh /tmp/g010sa.sh verify-backup NAME"
```

If a check fails, read that partition again and repeat the other two commands. Then continue with step 2.

# Going back to the original firmware

The way back has two stages and puts back every byte of the flash from the backup folder:

```sh
sh images/g010sa_pc.sh restore <user>@<module> g010sa_backup
ssh <user>@<module> reboot
sh images/g010sa_pc.sh restore <user>@<module> g010sa_backup
```

```mermaid
flowchart LR
  A["Stage 1, on Peter-Pon (root)<br/>image0 written back<br/>committed_image 0, Nokia map in addmtdparts0"] --> B["reboot<br/>Nokia firmware on its own partitions"]
  B --> C["Stage 2, on the Nokia firmware<br/>image1, configfs, logfs, ri, sfp, ribackup written back<br/>uboot_env last"]
  C --> D["flash equal to the backup"]
```

Stage 2 also unmounts `/configs` and `/logs` by itself. `sh images/g010sa_pc.sh compare <user>@<module> g010sa_backup` reads every partition again and compares it with the folder (`logfs` differs, as expected).

On Windows: copy `g010sa.sh` to the stick again, upload `image0.bin` and `uboot_env.bin` to `/tmp/g010sa/`, run `sh /tmp/g010sa.sh restore`, reboot, then copy `g010sa.sh` again, upload `image1`, `configfs`, `logfs`, `ri`, `sfp`, `ribackup` and `uboot_env` and run it again.

# Problems

Send the project the output of `sh /tmp/g010sa.sh status`, the error message and what the serial console prints: never the backup folder.
