---
title: Peter-Pon on the Zyxel PMG3000-D20B
has_children: false
parent: Peter-Pon
---

The [Zyxel PMG3000-D20B](/ont-zyxel-pmg3000-d20b) (T&W board, 8 MiB of flash) is supported by [Peter-Pon](/firmware-peter-pon) since `r696`: the release includes a converter, `pmg3000.sh`, with its PC side `pmg3000_pc.sh` and the instructions in `PMG3000.txt`. It writes the same image as every other stick over the two firmware slots and the `Config` partition, as a single slot, and it can undo everything from a backup kept on the PC. What changed in each release is in the [list of software versions](/firmware-peter-pon#list-of-software-versions) of Peter-Pon.

This page describes the converter of [PR #23](https://github.com/metal-stress/peter-pon-openwrt-falcon/pull/23) of the project, which is not in any release yet (`r709` included): see [Procedure](#procedure).

::: warning
The flash has no room for both firmwares at once: for about one minute, while the last part is written, there is no firmware the boot loader can start. If the power fails in that minute, the stick stops at the U-Boot prompt and only the serial console brings it back ([if it stops at the boot loader](#if-it-stops-at-the-boot-loader)). The same holds for one minute of the way back. Use a stable power source and do not touch the stick while it works by itself.

Have a 3.3 V USB-TTL adapter (115200 8N1) on the UART pins and a terminal program that can send a file with YMODEM in case of recovery.
:::

The converter checks the boot loader against the two builds it knows (`U-Boot 2011.12-lantiq-gpon-1.2.16`, releases `svn24575` and `gDCC7715`) and refuses anything but 64 MiB of RAM: the other T&W sticks (HALNy, Zisa, D-LINK) are not supported by it.

# Flash layout before and after

The original layout has two firmware slots of 3648 KiB (`ImageA` and `ImageB`), each with a 512-byte T&W header followed by the kernel and a SquashFS root filesystem, the JFFS2 settings partition `Config` (mounted on `/tmp/config`) and the factory record `SECTION_EGIS` (laser calibration, MAC address, factory identity). Peter-Pon is written as it is (uImage, EROFS root filesystem, settings) over `ImageA`, `ImageB` and `Config`, as one 7680 KiB slot called `linux`. Boot loader, environment and `SECTION_EGIS` do not move, and `Boot` and `SECTION_EGIS` are never written.

<svg viewBox="0 0 740 300" width="100%" role="img" aria-label="Flash layout of the Zyxel PMG3000-D20B before and after pmg3000.sh: ImageA, ImageB and Config, from 0x070000 to 0x7F0000, become one linux partition of 7680 KiB with Peter-Pon and its settings; Boot, Env and SECTION_EGIS do not move" style="font-family:var(--vp-font-family-mono);font-size:13px">
  <text x="10" y="16" style="fill:var(--vp-c-text-1);font-weight:600">Original layout (8 MiB)</text>
  <rect x="10" y="28" width="33.75" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="43.75" y="28" width="5.625" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <rect x="49.375" y="28" width="320.625" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="370" y="28" width="320.625" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="690.625" y="28" width="33.75" height="50" style="fill:var(--vp-c-tip-soft);stroke:var(--vp-c-tip-1)" />
  <rect x="724.375" y="28" width="5.625" height="50" style="fill:var(--vp-c-danger-soft);stroke:var(--vp-c-danger-1)" />
  <text x="26.9" y="57" text-anchor="middle" style="fill:var(--vp-c-text-1)">Boot</text>
  <text x="209.7" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">ImageA (mtd2)</text>
  <text x="209.7" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">3648 KiB: T&amp;W header + kernel + SquashFS</text>
  <text x="530.3" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">ImageB (mtd3)</text>
  <text x="530.3" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">3648 KiB: T&amp;W header + kernel + SquashFS</text>
  <text x="707.5" y="57" text-anchor="middle" style="fill:var(--vp-c-text-1);font-size:10px">Config</text>
  <text x="49.375" y="92" style="fill:var(--vp-c-text-3)">0x070000</text>
  <text x="370" y="92" text-anchor="middle" style="fill:var(--vp-c-text-3)">0x400000</text>
  <text x="690.625" y="92" text-anchor="middle" style="fill:var(--vp-c-text-3)">0x790000</text>
  <path d="M370 100 L370 150 M362 142 L370 152 L378 142" style="stroke:var(--vp-c-text-2);fill:none" />
  <text x="10" y="166" style="fill:var(--vp-c-text-1);font-weight:600">After pmg3000.sh convert (8 MiB)</text>
  <rect x="10" y="178" width="33.75" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="43.75" y="178" width="5.625" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <rect x="49.375" y="178" width="585" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <rect x="634.375" y="178" width="90" height="50" style="fill:var(--vp-c-bg-soft);stroke:var(--vp-c-brand-1);stroke-dasharray:4 3" />
  <rect x="724.375" y="178" width="5.625" height="50" style="fill:var(--vp-c-danger-soft);stroke:var(--vp-c-danger-1)" />
  <text x="26.9" y="207" text-anchor="middle" style="fill:var(--vp-c-text-1)">uboot</text>
  <text x="341.9" y="200" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">linux: Peter-Pon</text>
  <text x="341.9" y="217" text-anchor="middle" style="fill:var(--vp-c-text-2)">uImage + EROFS</text>
  <text x="679.4" y="202" text-anchor="middle" style="fill:var(--vp-c-text-3);font-size:10px">settings</text>
  <text x="679.4" y="215" text-anchor="middle" style="fill:var(--vp-c-text-3);font-size:10px">(overlay)</text>
  <text x="49.375" y="242" style="fill:var(--vp-c-text-3)">0x070000</text>
  <text x="724.375" y="242" text-anchor="end" style="fill:var(--vp-c-text-3)">0x7F0000</text>
  <path d="M46.5 228 V266 M727.2 228 V290" style="stroke:var(--vp-c-text-2)" />
  <text x="52" y="270" style="fill:var(--vp-c-text-2)">Env / uboot_env 64 KiB (one copy)</text>
  <text x="722" y="294" text-anchor="end" style="fill:var(--vp-c-text-2)">SECTION_EGIS 64 KiB: calibration, MAC, identity (never written)</text>
</svg>

| Range | Original | After the conversion |
| --- | --- | --- |
| `0x000000`–`0x060000` | `Boot`, 384 KiB | `uboot`, 384 KiB (read only, never written) |
| `0x060000`–`0x070000` | `Env`, 64 KiB, one copy | `uboot_env`, 64 KiB, one copy (only the boot chain changes) |
| `0x070000`–`0x400000` | `ImageA`, 3648 KiB | `linux`, 7680 KiB: Peter-Pon and its settings |
| `0x400000`–`0x790000` | `ImageB`, 3648 KiB | (part of `linux`) |
| `0x790000`–`0x7F0000` | `Config`, 384 KiB | (part of `linux`) |
| `0x7F0000`–`0x800000` | `SECTION_EGIS`, 64 KiB | `SECTION_EGIS`, 64 KiB (read only, never written) |

```
before: mtdparts=sflash:384k(Boot),64k(Env),3648k(ImageA),3648k(ImageB),384k(Config),64k(SECTION_EGIS),...
after:  mtdparts=sflash:384k(uboot)ro,64k(uboot_env),7680k(linux),64k(SECTION_EGIS)ro
```

The original firmware and its settings then exist only in the backup on the PC. The stick has a single slot: upgrades keep the settings, and the *Flash* page shows the one slot without copy, switch or test.

## How the stick boots

The original boot command `tw_boot` is a command inside the T&W boot loader: it reads `active_image` (`A` / `B`), checks the 512-byte T&W header of the slot and the CRC of the image behind it, flips to the other slot on a failure and stops at the prompt when both are bad. It cannot start Peter-Pon, which has no T&W header, and it always hands the kernel the original partition names. The converter writes in the environment the generic Lantiq boot chain, which the built-in settings of the boot loader already carry unused, with the new map:

```mermaid
flowchart LR
  subgraph ST [Original firmware]
    A1["bootcmd=tw_boot"] --> A2["active_image A/B<br/>T&W header + CRC check"] --> A3["kernel at +0x200<br/>original partition names"]
    A2 -. "both slots bad" .-> A4["U-Boot prompt"]
  end
  subgraph PP [Peter-Pon]
    B1["bootcmd=run boot_image0"] --> B2["kernel0_from_sf<br/>sf read 0x70000"] --> B3["flashargs, addmtdparts0, addmisc<br/>7680k(linux)"] --> B4["bootm ${ram_addr}"]
  end
```

```
bootcmd=run boot_image0
boot_image0=run kernel0_from_sf flashargs addmtdparts0 addmisc && bootm ${ram_addr}
kernel0_from_sf=sf probe 0;sf read ${ram_addr} ${kernel0_offs} ${max_kernel_size}
kernel0_offs=0x70000
max_kernel_size=<the kernel + 10 %>
ram_addr=80F00000
machtype=SFP
flashargs=setenv bootargs rootfstype=squashfs,jffs2
addmtdparts0=setenv mtdparts mtdparts=sflash:384k(uboot)ro,64k(uboot_env),7680k(linux),64k(SECTION_EGIS)ro
addmisc=setenv bootargs ${bootargs} ethaddr=${ethaddr} machtype=${machtype} ip=${ipaddr}:::::eth0:off ignore_loglevel vpe1_load_addr=0x83f00000 vpe1_mem=1M mem=63M ${mtdparts}
ethaddr=<the MAC address in SECTION_EGIS>
```

There is no `console=`, like with `tw_boot`: the serial console stays as the stick had it. `ip=${ipaddr}` makes Peter-Pon answer on the vendor's IP address (`10.10.1.1` on the Zyxel): the boot loader reads `ipaddr` from its own environment at every start. If `ipaddr` is not set Peter-Pon falls back to `192.168.1.1`. The converter of the releases does not write `ip=`: after it Peter-Pon always answers on `192.168.1.1`.

::: warning The environment has one copy
If the power fails while the environment is being written (by the converter, an upgrade or a setting), the boot loader loses it and saves its built-in settings, which start with `tw_boot` and find no image they can start: the stick stops at the U-Boot prompt. `sh /tmp/pmg3000.sh recovery` prints the lines that start Peter-Pon again from there, with the MAC address and kernel size of the stick: keep a copy after each upgrade.
:::

# Optical calibration

On the Zyxel the laser calibration is not in the `goi_config` U-Boot variable like on the Huawei MA5671A: it is a `tar.gz` in `SECTION_EGIS` (`mtd5`, `0x7F0000`), together with the factory identity and the MAC address. The original firmware unpacks it at boot with `/etc/init.d/load_egis_file.sh` into `/tmp/egis`, linked from `/etc/config`:

```
/etc/config/goi_config -> /tmp/egis/config/goi_config
/etc/config/goi_defaults -> /tmp/egis/config/goi_defaults
```

| File | Content |
| --- | --- |
| `goi_config` | optical calibration |
| `goi_defaults` | reference values |
| `goi_table_laser_ref.csv`, `goi_table_laser_ref_base.csv` | laser references |
| `goi_table_mpd_resp_corr.csv` | monitor photodiode correction |
| `goi_table_pth_corr.csv` | laser threshold correction |
| `goi_table_vapd_bd.csv` | APD voltage |
| `goi_table_text_corr.csv` | temperature compensation |
| `goi_table_rssi1490_corr.csv` | received power calibration |
| `rssi_parameter` | RSSI parameters |

Since `r696` Peter-Pon reads the calibration from `SECTION_EGIS` by itself at every start, with the APD supply calibration and the TX fault pin of this board. The converter of [PR #23](https://github.com/metal-stress/peter-pon-openwrt-falcon/pull/23) also packs the calibration from `SECTION_EGIS` into the `goi_config` U-Boot variable during W3, so the first boot has it available even before the firmware reads the partition. The boot loader reads `SECTION_EGIS` at every start and rewrites it with built-in defaults when its CRC is wrong, so it must never be written, on any firmware.

::: danger
Every stick must use its own calibration: never copy the calibration or the `SECTION_EGIS` of another stick.
:::

# Procedure

::: danger Use the converter of PR #23
`--direct` and the PC side without `scp` are only in [PR #23](https://github.com/metal-stress/peter-pon-openwrt-falcon/pull/23), still open: no release has them, `r709` included. Take `pmg3000.sh` and `pmg3000_pc.sh` from the `install/` folder of that PR, and the image `*sysupgrade.bin` from the latest release.

The `pmg3000.sh` of `r696` to `r703` never finished the conversion and must not be used. The one of `r704` to `r709` stops the processes and works from RAM, and the T&W watchdog kernel module (`watchDog.ko`) blocks it: it cannot be unloaded, and it restarts the stick when a process it monitors stops. With `--direct` the flash is written while the original firmware runs, so the watchdog has nothing to react to.

A converted stick is upgraded with `sysupgrade /tmp/<the .bin file>` (or `install.sh`), which keeps the settings.
:::

You need a PC on the network of the stick (`10.10.1.2` by default), the two scripts of the PR in the same folder, the image, Python 3 on the PC, and 30 minutes. Before starting, write down the GPON serial number and the PLOAM password used on your line (the original web UI shows them): Peter-Pon asks for them.

::: warning Legacy SSH algorithms and interactive login
The SSH server (Dropbear) of the original firmware may offer only legacy algorithms and requires an interactive login (no piped commands, no `scp`). Connect with:

```sh
ssh -o HostKeyAlgorithms=+ssh-rsa -o KexAlgorithms=+diffie-hellman-group1-sha1 admin@10.10.1.1
```

Then enter the second-tier credentials (`twmanu` / `twmanu`) and type `linuxshell` to reach the shell. `pmg3000_pc.sh` uses `wget` (PC→module) and `nc` (module→PC) instead of `scp`, so it works with this interactive SSH.
:::

```mermaid
flowchart TD
  A["1. backup: pmg3000_pc.sh copies the six partitions<br/>to the PC, then each copy is verified on the stick"] --> B["2. convert --direct --dry-run: every check<br/>and the plan, no write"]
  B --> C["convert --direct: writes flash while<br/>the vendor firmware keeps running"]
  C --> D["W1: Peter-Pon into ImageB<br/>(power cut: the original firmware starts)"]
  D --> E["W2: Peter-Pon over ImageA,<br/>whole image read back and verified"]
  E --> F["W3: the boot chain into the env<br/>(calibration from SECTION_EGIS included)"]
  F --> G["sync && reboot -f: Peter-Pon,<br/>same IP as before (10.10.1.1)"]
  E -. "power cut in W2-W3 (about a minute)" .-> H["U-Boot prompt: serial recovery"]
```

The `--direct` flag writes the flash while the vendor firmware and its watchdog stay running: the T&W watchdog kernel module (`watchDog.ko`) cannot be unloaded and reboots the stick when any process it monitors stops, so the earlier staged approach (stop processes, work from RAM) cannot complete. With `--direct`, `fw_setenv` and `mtd write` do the work while everything else keeps going.

Every step stops with a plain message when something is not as expected, and nothing is written before all its checks have passed. A power cut before W2: start the stick again and run the same command again. `sh /tmp/pmg3000.sh status` says where the stick is and what comes next.

`pmg3000_pc.sh` prints the line to type on the stick at each step, with the address of the PC and the ports already filled in: the lines below are examples with the PC on `10.10.1.2`. It uses the TCP ports 18273 (HTTP) and 18275 to 18280, which the firewall of the PC must let in. If the stick is not on `10.10.1.1`, put `MODULE_IP=<address>` before the command.

## 1. Backup

On the PC (on Windows, run it from Git Bash, not PowerShell, cmd or WSL):

```sh
sh pmg3000_pc.sh backup pmg3000_backup
```

On the stick (SSH into `admin@10.10.1.1`, then `twmanu` / `twmanu`, then `linuxshell`), the line it prints, e.g.:

```sh
wget http://10.10.1.2:18273/pmg3000.sh -O /tmp/pmg3000.sh && sh /tmp/pmg3000.sh __pc_backup 10.10.1.2 18275
```

The stick sends each partition with `nc`; the PC then writes `MD5SUMS`, `SHA256SUMS` and `manifest_crc.txt`, with the CRC32 of `imageb.bin` needed by the [serial recovery](#if-it-stops-at-the-boot-loader). Leave the script running and verify the copies from the stick:

```sh
sh /tmp/pmg3000.sh __pc_verify 10.10.1.2 18273
```

The script calls this step optional, but it is not if you want to convert: `convert` refuses to start until all six copies have been verified. It must print `every partition verified: convert can run`; then stop the script on the PC with Ctrl+C.

Keep the folder twice (e.g. on a second disk): it is the only way back and the only other copy of the laser calibration and of the identity of the stick, so never send it to anyone. Do not restart the stick between this step and the next one: the verification is lost at a restart.

## 2. Convert

On the PC:

```sh
sh pmg3000_pc.sh convert <the .bin file> --direct --dry-run
```

On the stick, the line it prints, e.g.:

```sh
wget http://10.10.1.2:18273/pmg3000.sh -O /tmp/pmg3000.sh && sh /tmp/pmg3000.sh --direct --dry-run __pc_convert 10.10.1.2 18273
```

The dry run downloads the image to `/tmp/firmware.bin`, makes every check and names every write, without writing: keep its output with the backup (it contains the MAC address, mask it if you send it). If it reports no errors, convert for real, still on the stick:

```sh
sh /tmp/pmg3000.sh convert --direct /tmp/firmware.bin
```

It writes the flash while the original firmware keeps running (W1: ImageB, W2: ImageA, W3: boot chain with calibration; W1 and W2 are swapped if the stick runs from ImageB). When it finishes:

```sh
sync && reboot -f
```

Peter-Pon starts (the first start takes about two minutes) and answers on the same IP as before (`10.10.1.1`). Do not power it off before that. `reboot` alone may not restart the stick: use `reboot -f`.

Once Peter-Pon runs, copy `pmg3000.sh` to its `/tmp`, run `sh /tmp/pmg3000.sh recovery` and keep the output with the backup: it holds the lines to type at the U-Boot prompt if the boot settings are ever lost. The conversion does not print them.

# Going back to the original firmware

From Peter-Pon (user `root`), with the backup folder, on the PC:

```sh
sh pmg3000_pc.sh restore pmg3000_backup
```

On the stick, the line it prints, e.g.:

```sh
wget http://10.10.1.2:18273/pmg3000.sh -O /tmp/pmg3000.sh && sh /tmp/pmg3000.sh __pc_restore 10.10.1.2 18273
```

The stick downloads the six files and starts the way back from RAM: `Config`, the environment (the backup's, with `tw_boot` again), `ImageB`, `ImageA`, then a restart into the original firmware (about three minutes, with the same one-minute rule). Then repeat both commands once more from the original firmware: it ends with `the way back is complete`.

By hand: send `pmg3000.sh` to `/tmp` and the six files to `/tmp/pmg3000/`, then run `sh /tmp/pmg3000.sh restore`.

# If it stops at the boot loader

The serial console shows `ImageA head check ERROR` and `ImageB ... ERROR`, or `Bad Magic Number` / `Bad Data CRC`, then the U-Boot prompt. Boot loader and `SECTION_EGIS` are untouched. Type or paste one line at a time:

**A.** Peter-Pon was running and nothing was being converted, restored or upgraded when the power failed (only the boot settings were lost): type the `setenv` lines printed by the last `sh /tmp/pmg3000.sh recovery`, then `saveenv`, then `boot`.

**B.** In every other case, or when you are not sure, put the original firmware back from `imageb.bin` of the backup, sent with YMODEM (about 6 minutes at 115200 baud). `XXXXXXXX` is the CRC32 printed by the backup and written in `manifest_crc.txt`:

```
loady 0x80F00000
crc32 0x80F00000 ${filesize} 0x80E00000
if itest *0x80E00000 == 0xXXXXXXXX; then sf probe 0 && sf erase 0x400000 0x390000 && sf write 0x80F00000 0x400000 ${filesize} && echo WRITTEN; else echo FILE-BAD; fi
boot
```

Only `WRITTEN` means that the flash was written; after `FILE-BAD` send the file again. The original firmware starts, then `sh /tmp/pmg3000.sh status` says the next step: convert again, or restore with the six files uploaded.

::: danger
Type nothing else at that prompt, and no other `sf erase`: `0x000000`–`0x070000` is the boot loader and its environment, `0x7F0000` is the factory record of the stick.
:::

# The first installation by hand (r684)

Before the converter existed, Peter-Pon `r684` was installed by hand on a PMG3000-D20B via SSH. It used a different layout, which kept `Config`: `ImageA` and `ImageB` merged into a 7296 KiB `linux` partition.

| Variable | Original | By hand |
| --- | --- | --- |
| `bootcmd` | `tw_boot` | `run boot_image0` |
| `kernel0_offs` | `0x70200` (after the T&W header) | `0x70000` |
| `max_kernel_size` | `180000` | `200000` |
| `flashargs` | `setenv bootargs rootfstype=squashfs,jffs2` | `setenv bootargs rootfstype=erofs,jffs2` |
| `addmtdparts0` | `...3648k(ImageA),3648k(ImageB),0x60000(Config),0x10000(SECTION_EGIS),2624k@1472k(rootfs)` | `...384k(uboot)ro,64k(uboot_env),7296k(linux),384k(Config)ro,64k(SECTION_EGIS)ro` |

::: details The commands used
```sh
dd if=/tmp/r684.bin of=/tmp/r684-A.bin bs=65536 count=57
dd if=/tmp/r684.bin of=/tmp/r684-B.bin bs=65536 skip=57
fw_setenv kernel0_offs 0x70000
fw_setenv max_kernel_size 200000
fw_setenv flashargs 'setenv bootargs rootfstype=erofs,jffs2'
fw_setenv addmtdparts0 'setenv mtdparts mtdparts=sflash:384k(uboot)ro,64k(uboot_env),7296k(linux),384k(Config)ro,64k(SECTION_EGIS)ro'
fw_setenv bootcmd 'run boot_image0'
mtd write /tmp/r684-B.bin ImageB
mtd write /tmp/r684-A.bin ImageA
mtd verify /tmp/r684-A.bin ImageA
mtd verify /tmp/r684-B.bin ImageB
```

The image was split at the size of `ImageA` (57 × 64 KiB) because the `mtd` tool of the original firmware cannot write across two partitions. `reboot` did not restart the stick: it had to be pulled out and inserted again.
:::

`r684` did not read the calibration of the Zyxel: it used generic values, so the stick stayed in O1, with zero received power and a temperature of about −118 °C. The calibration was still in `SECTION_EGIS` (and in the full backup): `goi_config` and the optical tables were taken from there and adapted to the format of `r684` (header of the laser table, APD converter parameters in the right sections, receiver voltage table rebuilt from the original values), without raising the laser power. `/etc/fw_env.config` was also corrected: the firmware looked for two copies of the U-Boot environment while the Zyxel has one, so reading it gave `Bad CRC`, although the CRC of the real data was valid. After a reboot the optical temperature was 47–49 °C and the stick reached O5:

| | Value |
| --- | --- |
| Board shown by the web UI | `PMG3000-D20B` |
| PLOAM state | O5, in service |
| Received power (1490 nm) | −22.0 dBm |
| Transmitted power (1310 nm) | 3.0 dBm |
| Temperature (laser / chip) | 47.9 °C / 65.8 °C |
| Link to the router | 1000M, full duplex |

Since `r696` both fixes are part of the firmware: it reads the single copy of the environment and the calibration of `SECTION_EGIS` by itself.
