---
title: Peter-Pon on the Zyxel PMG3000-D20B
has_children: false
parent: Peter-Pon
---

How [Peter-Pon](/firmware-peter-pon) `r684` was installed on a [Zyxel PMG3000-D20B](/ont-zyxel-pmg3000-d20b), entirely via SSH, by merging the two image partitions of the original layout into a single firmware partition.

::: danger Experimental procedure
This is a single report, not a tested conversion: the installer of the release does not support the Zyxel and refuses its layout. The procedure loses the dual image: if Peter-Pon does not boot, only the serial console (U-Boot prompt) and the backup can bring the stick back. Do it only if you have a 3.3 V USB-TTL adapter and you can open the stick.

Even then the stick is not lost: from the U-Boot prompt an image (Peter-Pon again, or the original images from the backup) can always be sent over the serial line with YMODEM and written to the flash, see [Recovery via serial (YMODEM)](#recovery-via-serial-ymodem).
:::

# Why the layout must change

The Zyxel has 8 MiB of flash, split in two image partitions of 3648 KiB each (`ImageA` and `ImageB`), each with a 512-byte T&W header followed by a 1280 KiB kernel and a SquashFS root filesystem. The Peter-Pon `r684` image is 6.75 MiB: it does not fit in one of them, but it fits in the space of both (7296 KiB, with about 383 KiB left).

Boot loader, environment, `Config` (the JFFS2 partition mounted on `/tmp/config`) and `SECTION_EGIS` (factory data: serial, MAC, optical calibration) stay where they are.

<svg viewBox="0 0 740 300" width="100%" role="img" aria-label="Flash layout of the Zyxel PMG3000-D20B before and after: the two image partitions ImageA and ImageB, 3648 KiB each, from 0x070000 to 0x790000, become one linux partition of 7296 KiB; Boot, Env, Config and SECTION_EGIS do not move" style="font-family:var(--vp-font-family-mono);font-size:13px">
  <text x="10" y="16" style="fill:var(--vp-c-text-1);font-weight:600">Original layout (8 MiB)</text>
  <rect x="10" y="28" width="33.75" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="43.75" y="28" width="5.625" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="49.375" y="28" width="320.625" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <rect x="370" y="28" width="320.625" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <rect x="690.625" y="28" width="33.75" height="50" style="fill:var(--vp-c-tip-soft);stroke:var(--vp-c-tip-1)" />
  <rect x="724.375" y="28" width="5.625" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <text x="26.9" y="57" text-anchor="middle" style="fill:var(--vp-c-text-1)">Boot</text>
  <text x="209.7" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">ImageA (mtd2)</text>
  <text x="209.7" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">3648 KiB: header + kernel + SquashFS</text>
  <text x="530.3" y="50" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">ImageB (mtd3)</text>
  <text x="530.3" y="67" text-anchor="middle" style="fill:var(--vp-c-text-2)">3648 KiB: header + kernel + SquashFS</text>
  <text x="49.375" y="92" style="fill:var(--vp-c-text-3)">0x070000</text>
  <text x="370" y="92" text-anchor="middle" style="fill:var(--vp-c-text-3)">0x400000</text>
  <text x="690.625" y="92" text-anchor="end" style="fill:var(--vp-c-text-3)">0x790000</text>
  <text x="10" y="166" style="fill:var(--vp-c-text-1);font-weight:600">Peter-Pon layout (8 MiB)</text>
  <rect x="10" y="178" width="33.75" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="43.75" y="178" width="5.625" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-text-2)" />
  <rect x="49.375" y="178" width="641.25" height="50" style="fill:var(--vp-c-brand-soft);stroke:var(--vp-c-brand-1)" />
  <rect x="656.9" y="178" width="33.7" height="50" style="fill:var(--vp-c-default-soft);stroke:var(--vp-c-brand-1);stroke-dasharray:4 3" />
  <rect x="690.625" y="178" width="33.75" height="50" style="fill:var(--vp-c-tip-soft);stroke:var(--vp-c-tip-1)" />
  <rect x="724.375" y="178" width="5.625" height="50" style="fill:var(--vp-c-warning-soft);stroke:var(--vp-c-warning-1)" />
  <text x="26.9" y="207" text-anchor="middle" style="fill:var(--vp-c-text-1)">uboot</text>
  <text x="353" y="200" text-anchor="middle" style="fill:var(--vp-c-text-1);font-weight:600">linux (mtd2 + mtd3)</text>
  <text x="353" y="217" text-anchor="middle" style="fill:var(--vp-c-text-2)">7296 KiB: Peter-Pon r684 uImage + EROFS (6.75 MiB)</text>
  <text x="673.8" y="207" text-anchor="middle" style="fill:var(--vp-c-text-3);font-size:10px">free</text>
  <text x="49.375" y="242" style="fill:var(--vp-c-text-3)">0x070000</text>
  <text x="690.625" y="242" text-anchor="end" style="fill:var(--vp-c-text-3)">0x790000</text>
  <path d="M46.5 228 V262 M707.5 228 V262 M727.2 228 V282" style="stroke:var(--vp-c-text-2)" />
  <text x="52" y="266" style="fill:var(--vp-c-text-2)">Env / uboot_env 64 KiB (single copy)</text>
  <text x="702" y="266" text-anchor="end" style="fill:var(--vp-c-text-2)">Config 384 KiB (kept)</text>
  <text x="722" y="290" text-anchor="end" style="fill:var(--vp-c-text-2)">SECTION_EGIS 64 KiB: factory data, calibration (kept)</text>
  <path d="M370 100 L370 150 M362 142 L370 152 L378 142" style="stroke:var(--vp-c-text-2);fill:none" />
</svg>

| Partition | Offset | Original | Peter-Pon |
| --- | --- | --- | --- |
| mtd0 | `0x000000` | `Boot`, 384 KiB | `uboot`, 384 KiB (read only) |
| mtd1 | `0x060000` | `Env`, 64 KiB | `uboot_env`, 64 KiB |
| mtd2 | `0x070000` | `ImageA`, 3648 KiB | `linux`, 7296 KiB |
| mtd3 | `0x400000` | `ImageB`, 3648 KiB | (part of `linux`) |
| mtd4 | `0x790000` | `Config`, 384 KiB | `Config`, 384 KiB (read only) |
| mtd5 | `0x7F0000` | `SECTION_EGIS`, 64 KiB | `SECTION_EGIS`, 64 KiB (read only) |

The original partitions are passed to the kernel on the command line, but they are not computed from the `addmtdparts0`/`addmtdparts1` variables: the boot command `tw_boot` reads the layout from the T&W header of the image. Peter-Pon has no such header (it starts with a standard uImage, load address and entry point `0x80002000`, like the original kernel), so `tw_boot` has to be replaced with the generic Lantiq boot command, which uses the variables of the environment.

```mermaid
flowchart LR
  subgraph ST [Original firmware]
    A1["bootcmd=tw_boot"] --> A2["reads the T&W header<br/>at 0x70000 / 0x400000"] --> A3["kernel at +0x200<br/>(kernel0_offs=0x70200)"] --> A4["mtdparts from the header<br/>ImageA / ImageB"]
  end
  subgraph PP [Peter-Pon]
    B1["bootcmd=run boot_image0"] --> B2["kernel0_from_sf<br/>sf read kernel0_offs=0x70000<br/>max_kernel_size=0x200000"] --> B3["flashargs: rootfstype=erofs<br/>addip: LCT address<br/>addmtdparts0: new layout"] --> B4["bootm"]
  end
```

# Procedure

```mermaid
flowchart TD
  A[Root shell on the original firmware] --> B[Full backup of the 8 MiB, copied to the PC]
  B --> C[Image copied to /tmp and checked]
  C --> D[Image split in two parts of the size of ImageA and ImageB]
  D --> E[U-Boot environment changed]
  E --> F[mtd write ImageB, then ImageA]
  F --> G[mtd verify both]
  G --> H[Power cycle]
  H --> I{Peter-Pon boots?}
  I -- yes --> J[SSH root at 10.10.1.1, web UI]
  I -- no --> K[Serial console, restore the backup]
```

Keep the fibre disconnected until the end.

## 1. Root shell

Connect to the stick (default address `10.10.1.1`) with SSH user `admin`, password `admin`, then log in to the CLI as `twmanu` / `twmanu` and open the Linux shell (see [Zyxel PMG3000-D20B](/ont-zyxel-pmg3000-d20b)):

```
ZYXEL# linuxshell
```

The original firmware `V1.00(ABVJ.1)` may not have SSH enabled. The report was made with `V2.50(ABVJ.1)`.

## 2. Full backup

Save every partition and the environment in the RAM of the stick:

```sh
mkdir -p /tmp/backup
for i in 0 1 2 3 4 5; do
    dd if=/dev/mtd${i}ro of=/tmp/backup/mtd${i}.bin bs=65536
done
fw_printenv > /tmp/backup/uboot-env.txt
cat /tmp/backup/mtd0.bin /tmp/backup/mtd1.bin /tmp/backup/mtd2.bin /tmp/backup/mtd3.bin /tmp/backup/mtd4.bin /tmp/backup/mtd5.bin > /tmp/backup/fullflash.bin
ls -l /tmp/backup
md5sum /tmp/backup/*.bin
```

`fullflash.bin` must be 8,388,608 bytes. Copy it to the PC (e.g. `busybox httpd -p 8080 -h /tmp/backup` on the stick and a browser on the PC, or `nc`) and compare the hash. Then remove the backup from `/tmp`, the RAM is needed for the image:

```sh
rm -rf /tmp/backup
```

::: warning
The backup contains the serial number, the PLOAM password, the MAC address and the factory data of the stick: keep it private.
:::

## 3. Copy and check the image

Copy `openwrt-lantiq-falcon-huawei_ma5671a-erofs-sysupgrade.bin` from the release to the stick, e.g. from an HTTP server on the router or on the PC:

```sh
wget -O /tmp/peterpon.bin http://ROUTER_IP:PORT/openwrt-lantiq-falcon-huawei_ma5671a-erofs-sysupgrade.bin
ls -l /tmp/peterpon.bin
md5sum /tmp/peterpon.bin
hexdump -C -n 64 /tmp/peterpon.bin
```

The size must be the one of the release (7,078,534 bytes for `r684`) and the header must start with the uImage magic `27 05 19 56` and contain `Peter-Pon rNNN OpenWrt`.

## 4. Split the image

The `mtd` tool of the original firmware cannot write across two partitions (`ImageA:ImageB` is not accepted), so the image is split at the size of `ImageA` (57 × 64 KiB = 3648 KiB):

```sh
dd if=/tmp/peterpon.bin of=/tmp/peterpon-A.bin bs=65536 count=57
dd if=/tmp/peterpon.bin of=/tmp/peterpon-B.bin bs=65536 skip=57
ls -l /tmp/peterpon-A.bin /tmp/peterpon-B.bin
cat /tmp/peterpon-A.bin /tmp/peterpon-B.bin | md5sum
```

`peterpon-A.bin` must be 3,735,552 bytes and the `md5sum` of the two parts must be the same as the one of the whole image.

## 5. Change the U-Boot environment

```sh
fw_setenv kernel0_offs 0x70000
fw_setenv max_kernel_size 200000
fw_setenv flashargs 'setenv bootargs rootfstype=erofs,jffs2'
fw_setenv addmtdparts0 'setenv mtdparts mtdparts=sflash:384k(uboot)ro,64k(uboot_env),7296k(linux),384k(Config)ro,64k(SECTION_EGIS)ro'
fw_setenv bootcmd 'run boot_image0'
fw_printenv bootcmd kernel0_offs max_kernel_size flashargs addmtdparts0
```

| Variable | Original | Peter-Pon |
| --- | --- | --- |
| `bootcmd` | `tw_boot` | `run boot_image0` |
| `kernel0_offs` | `0x70200` (after the T&W header) | `0x70000` |
| `max_kernel_size` | `180000` | `200000` (the `r684` kernel is `0x1F0000` bytes with its header) |
| `flashargs` | `setenv bootargs rootfstype=squashfs,jffs2` | `setenv bootargs rootfstype=erofs,jffs2` |
| `addmtdparts0` | `...3648k(ImageA),3648k(ImageB),0x60000(Config),0x10000(SECTION_EGIS),2624k@1472k(rootfs)` | `...7296k(linux),384k(Config)ro,64k(SECTION_EGIS)ro` |

`boot_image0` is already in the original environment: `run kernel0_from_sf flashargs addip addmtdparts0 addmisc && bootm ${ram_addr}`. `addip` passes `ipaddr` (`10.10.1.1`) to the kernel, which Peter-Pon uses as its management address.

## 6. Write the image

Write `ImageB` first, then `ImageA`, which holds the running system, and verify both:

```sh
mtd write /tmp/peterpon-B.bin ImageB
mtd write /tmp/peterpon-A.bin ImageA
mtd verify /tmp/peterpon-A.bin ImageA
mtd verify /tmp/peterpon-B.bin ImageB
```

Both checks must end with `Success`.

## 7. First boot

`reboot` may not restart the stick (in the report the original system kept running): pull the stick out of the router, wait 10 seconds and insert it again. After about a minute Peter-Pon answers on `10.10.1.1`:

```sh
ssh root@10.10.1.1
```

The banner shows `Peter-Pon rNNN` and `Linux 6.18.55`; `root` has no password, set one with `passwd`. The web UI is on `http://10.10.1.1/`. Check the partitions seen by the kernel before changing anything:

```sh
cat /proc/mtd
cat /proc/cmdline
df -h
```

## 8. On the fibre

After the first boot the laser driver did not start: reading the U-Boot environment gave a `bad CRC` error, and it had to be fixed before the optical driver could load (the exact commands are not documented yet). Then Peter-Pon `r684` reached the operation state on the fibre:

| | Value |
| --- | --- |
| Board shown by the web UI | `PMG3000-D20B` |
| PLOAM state | O5, in service |
| Received power (1490 nm) | −22.0 dBm |
| Transmitted power (1310 nm) | 3.0 dBm |
| Temperature (laser / chip) | 47.9 °C / 65.8 °C |
| Link to the router | 1000M, full duplex |
| Active partition | `image0` |

::: danger Still to be verified
- The kernel of `r684` has the partitions of the Huawei MA5671A in its device tree, and its tools expect two copies of the U-Boot environment at `0x40000`, which is inside the boot loader of the Zyxel, while the Zyxel has a single copy of 64 KiB at `0x60000`. The `bad CRC` is most likely this mismatch: Peter-Pon reads an environment that is not there, falls back to an empty one and finds no `goi_config` for the optical driver. A probable fix is a single-copy `/etc/fw_env.config` (`/dev/mtd1 0x0 0x10000 0x10000`, as on the original firmware) plus the calibration of `SECTION_EGIS` stored as `goi_config`, but it is not confirmed. Until it is solved, do not use `fw_setenv`, `sysupgrade`, the *Flash* and *Boot loader* pages of the web UI or anything else that writes to the flash.
- The upgrades with `install.sh` are not supported on the Zyxel: the script refuses its environment layout.
:::

# Optical calibration on the Zyxel

On the Zyxel the laser calibration is not in the `goi_config` U-Boot variable, which is not set, like on the Huawei MA5671A: the original firmware keeps it in the `SECTION_EGIS` partition (`mtd5`, `0x7F0000`) and loads it at boot with `/etc/init.d/load_egis_file.sh` into `/tmp/egis`, linked from `/etc/config`:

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

Other related files of the original firmware are `/etc/init.d/optic.sh`, `/etc/init.d/recover_goi.sh`, `/opt/lantiq/bin/goi_store_uboot.sh` and `/etc/optic/goi_age`; the emulated EEPROM A2h is in `/tmp/config/sfp_eeprom1` (`Config`, `mtd4`).

The procedure never writes `Config` and `SECTION_EGIS`, so the calibration stays where it is: there is no need to export it, the full backup of step 2 already holds it. The optical values read on the fibre (above) are plausible for a calibrated laser.

# Going back to the original firmware

Not tested. From the backup made at step 2, the original environment (`mtd1.bin`) and images (`mtd2.bin` + `mtd3.bin`) can be written back over `uboot_env` and `linux`, after checking with `cat /proc/mtd` that these partitions have the sizes of the table above:

```sh
cat /tmp/mtd2.bin /tmp/mtd3.bin > /tmp/stock-images.bin
mtd write /tmp/mtd1.bin uboot_env
mtd write /tmp/stock-images.bin linux
```

If the stick does not boot at all, use the serial console, see below.

# Recovery via serial (YMODEM)

Only an outline, not a tested procedure: the same idea as the [Huawei MA5671A YMODEM flash](/ont-huawei-ma5671a-ymodem), with the offsets of the Zyxel. Connect the USB-TTL adapter (115200 8N1), stop U-Boot at power on to get the `FALCON =>` prompt, and send the file with the YMODEM function of the terminal (e.g. Tera Term *File › Transfer › YMODEM › Send*, or `sb` from `lrzsz`). At 115200 baud a 7 MiB image takes more than 10 minutes. `loadx` (XMODEM) works the same way, but it is slower.

Peter-Pon again, over the merged `linux` partition (`0x070000`, `0x720000` bytes):

```
loady 0x80800000
sf probe 0 && sf erase 0x70000 0x720000 && sf write 0x80800000 0x70000 ${filesize} && reset
```

Back to the original firmware, from the backup of step 2: first the two images (`mtd2.bin` + `mtd3.bin` joined, `0x720000` bytes), then the original environment (`mtd1.bin`, `0x10000` bytes at `0x060000`), which brings back `bootcmd=tw_boot` and the original offsets:

```
loady 0x80800000
sf probe 0 && sf erase 0x70000 0x720000 && sf write 0x80800000 0x70000 0x720000
loady 0x80800000
sf erase 0x60000 0x10000 && sf write 0x80800000 0x60000 0x10000 && reset
```

The environment is written raw and followed by `reset`, without `saveenv`, so that the copy in RAM of U-Boot does not overwrite it. Never erase or write below `0x60000` (U-Boot) or from `0x790000` (`Config`, `SECTION_EGIS`).
