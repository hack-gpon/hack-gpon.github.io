---
title: Adtran SDX 631q
has_children: false
parent: Adtran
---

# Hardware Specifications

|                 |                                  |
| --------------- | -------------------------------- |
| Vendor/Brand    | Adtran                           |
| Model           | SDX 631q                         |
| Chipset         |                                  |
| Flash           |                                  |
| RAM             |                                  |
| System          |                                  |
| 2.5GBaseT       | Yes (1x 10M/100M/1G/2.5G)        |
| Optics          | SC/APC                           |
| IP address      |                                  |
| Web Gui         |                                  |
| SSH             |                                  |
| Telnet          |                                  |
| Serial          |                                  |
| Serial baud     |                                  |
| Serial encoding |                                  |
| Form Factor     | ONT                              |

The SDX 631q is the 2.5GbE indoor ONT of the Adtran SDX 630 series. The 10GbE variant is the [SDX 631](/xgs/ont-adtran-sdx-631), the variant with one FXS port is the SDX 631qv.

## Specifications

From the SDX 630 series datasheet:

|                        |                                                                      |
| ---------------------- | -------------------------------------------------------------------- |
| PON                    | XGS-PON (ITU-T G.9807.1), 9.9532 Gbit/s symmetric, up to 1:128 split |
| Wavelengths            | 1577 nm downstream, 1270 nm upstream                                 |
| Management             | OMCI (ITU-T G.988), BBF.247, TR-471 speedtest, Y.1731                |
| Operating temperature  | 0 °C ~ +40 °C                                                        |
| Dimensions (D x W x H) | 114.5 x 133.3 x 35.5 mm                                              |
| Weight                 | 0.75 lbs / 0.3 kg                                                    |
| Relative humidity      | up to 95%, non-condensing                                            |
| Mounting               | Desk, wall, fiber tray, wall mount box, DIN rail                     |

## boot log

U-Boot 2016.07-ADTRAN-v-0.6-MXL-v-3.1.261 (Jun 27 2023 - 08:34:11 +0000), Build: ML-2326_975fd9c

MAXLINEAR PRX120 REV 2
cps cpu/ddr run in 800/533 Mhz
       Watchdog enabled
DRAM:  256 MiB
NAND:  device found, Manufacturer ID: 0x2c, Chip ID: 0x24
NAND:  ident = 'SPI NAND 2Gbit 3,3v MT29F2G01'
NAND:  ecc_strength = 8, oobsize = 128
256 MiB
Bad block table found at page 131008, version 0x01
Bad block table found at page 130944, version 0x01
In:    serial
Out:   serial
Err:   serial
Reset cause: GLOBAL SW RESET
Net:   multi type
Internal GPHY firmware version: 0x879c
Board Net Initialization Failed
prx300-eth
Watchdog timer stopped
Committed image: B
Saving Environment to NAND...
Erasing NAND...

Erasing at 0x100000 --  50% complete.
Erasing at 0x120000 -- 100% complete.
Writing to NAND... OK
ubi0: attaching mtd1
Ecc correction detected: 01
Ecc correction detected: 01
Ecc correction detected: 01
Ecc correction detected: 01
Ecc correction detected: 01
Ecc correction detected: 01
Ecc correction detected: 01
ubi0: scanning is finished
ubi0: attached mtd1 (name "mtd=6", size 108 MiB)
ubi0: PEB size: 131072 bytes (128 KiB), LEB size: 126976 bytes
ubi0: min./max. I/O unit sizes: 2048/2048, sub-page size 2048
ubi0: VID header offset: 2048 (aligned 2048), data offset: 4096
ubi0: good PEBs: 864, bad PEBs: 0, corrupted PEBs: 0
ubi0: user volume: 4, internal volumes: 1, max. volumes count: 128
ubi0: max/mean erase counter: 2/1, WL threshold: 4096, image sequence number: 1277485875
ubi0: available PEBs: 589, total reserved PEBs: 275, PEBs reserved for bad PEB handling: 40
Read 0 bytes from volume bootcoreB to a0400000
Volume bootcoreB not found!
Read 0 bytes from volume kernelB to 82000000
No size specified -> Using max size (2412544)
Ecc correction detected: 01
Ecc correction detected: 01
Ecc correction detected: 01
Ecc correction detected: 01
## Booting kernel from Legacy Image at 82000000 ...
   Image Name:   631q_mxl-24_5-1-b
   Created:      2024-10-18   9:56:53 UTC
   Image Type:   MIPS Linux Kernel Image (lzma compressed)
   Data Size:    2334817 Bytes = 2.2 MiB
   Load Address: a0020000
   Entry Point:  a0020000
   Verifying Checksum ... OK
   Uncompressing Kernel Image ... OK
[    0.000000] Linux version 4.9.337 (builduser@ec72cfc3c768) (gcc version 8.4.0 (Buildroot 2021.02.1) ) #1 SMP Fri Oct 18 09:52:03 UTC 2024
[    0.000000] SoC: PRX300 rev 1.2
[    0.000000] CPU0 revision is: 0001a120 (MIPS interAptiv (multi))
[    0.000000] Enhanced Virtual Addressing (EVA 1GB) activated
[    0.000000] MIPS: machine is PRX321-SFU-QSPI-512-PON
[    0.000000] Coherence Manager IOCU detected
[    0.000000] Hardware DMA cache coherency disabled
[    0.000000] earlycon: lantiq0 at MMIO 0x16380000 (options '')
[    0.000000] bootconsole [lantiq0] enabled
[    0.000000] User-defined physical RAM map:
[    0.000000]  memory: 20000000 @ 20000000 (usable)
[    0.000000] Reserved memory: created CMA memory pool at 0x26400000, size 28 MiB
[    0.000000] OF: reserved mem: initialized node linux,cma@0x26400000, compatible id shared-dma-pool
[    0.000000] Reserved memory: created CMA memory pool at 0x31000000, size 240 MiB
[    0.000000] OF: reserved mem: initialized node bm_pool@31000000, compatible id shared-dma-pool
[    0.000000] Determined physical RAM map:
[    0.000000]  memory: 20000000 @ 20000000 (usable)
[    0.000000]  memory: 000082e7 @ 2075e6f0 (reserved)
[    0.000000]  memory: 01c00000 @ 26400000 (reserved)
[    0.000000]  memory: 0f000000 @ 31000000 (reserved)
[    0.000000] Initrd not found or empty - disabling initrd
[    0.000000] SMPCMP: CPU0: cmp_smp_setup
[    0.000000] VPE topology {2,2} total 4
[    0.000000] Detected 3 available secondary CPU(s)
[    0.000000] Primary instruction cache 32kB, VIPT, 4-way, linesize 32 bytes.
[    0.000000] Primary data cache 32kB, 4-way, PIPT, no aliases, linesize 32 bytes
[    0.000000] MIPS secondary cache 256kB, 8-way, linesize 32 bytes.
[    0.000000] Zone ranges:
[    0.000000]   DMA      [mem 0x0000000020000000-0x000000002fffffff]
[    0.000000]   Normal   [mem 0x0000000030000000-0x000000003fffffff]
[    0.000000] Movable zone start for each node
[    0.000000] Early memory node ranges
[    0.000000]   node   0: [mem 0x0000000020000000-0x000000003fffffff]
[    0.000000] Initmem setup node 0 [mem 0x0000000020000000-0x000000003fffffff]
[    0.000000] percpu: Embedded 12 pages/cpu s18160 r8192 d22800 u49152
[    0.000000] Built 1 zonelists in Zone order, mobility grouping on.  Total pages: 130048
[    0.000000] Kernel command line: ubi.mtd=system_sw,2048 rootfsname=rootfsB rootfstype=squashfs ip=192.168.1.1:192.168.1.2:192.162.1.254:255.255.255.0::eth0:on earlycon=lantiq,0x16380000 console=ttyLTQ0,115200 ethaddr=54:22:e0:62:63:c4 machtype=PRX120_EVA_QSPI_PON mtdparts=nand.0:1m(uboot),256k(ubootconfigA),256k(ubootconfigB),256k(gphyfirmware),1m(calibration),16m(bootcore),108m(system_sw),20m(mnt_data),12m(rcbsp),40m(exception),-(res) cpuclk=800000000 rst_cause=GLOBAL_SW_RESET mem=512M@512M
[    0.000000] PID hash table entries: 2048 (order: 1, 8192 bytes)
[    0.000000] Dentry cache hash table entries: 65536 (order: 6, 262144 bytes)
[    0.000000] Inode-cache hash table entries: 32768 (order: 5, 131072 bytes)
[    0.000000] Writing ErrCtl register=00000000
[    0.000000] Readback ErrCtl register=00000000
[    0.000000] Memory: 235964K/524288K available (5448K kernel code, 365K rwdata, 1360K rodata, 1260K init, 467K bss, 13892K reserved, 274432K cma-reserved)
[    0.000000] SLUB: HWalign=32, Order=0-3, MinObjects=0, CPUs=4, Nodes=1
[    0.000000] Hierarchical RCU implementation.
[    0.000000] NR_IRQS:527
[    0.000000] EIC is off
[    0.000000] VINT is on
[    0.000000] CPU Clock: 800000000Hz  mips_hpt_frequency 400000000Hz
[    0.000000] clocksource: GIC: mask: 0xffffffffffffffff max_cycles: 0xb881274fa3, max_idle_ns: 440795210636 ns
[    0.000010] sched_clock: 64 bits at 800MHz, resolution 1ns, wraps every 4398046511103ns
[    0.008370] Calibrating delay loop... 531.45 BogoMIPS (lpj=1062912)
[    0.041327] pid_max: default: 32768 minimum: 301
[    0.046341] Mount-cache hash table entries: 1024 (order: 0, 4096 bytes)
[    0.052535] Mountpoint-cache hash table entries: 1024 (order: 0, 4096 bytes)
[    0.060975] CCA is coherent, multi-core is fine
[    0.070792] Per DT Bootup LINUX not run on CPU 1
[    0.073995] Please retry with MAX_CPUS !!!
[    0.078030] cpu 1 is not available for Linux
[    1.107682] CPU1: failed to start
[    1.110179] [vmb_cpu_alloc]:[655] CPU vpet.cpu_status = 11

Outside WAIT got IPI interrupt to launch from cpu 02

 MSG_ID = 01[    1.121113] Primary instruction cache 32kB, VIPT, 4-way, linesize 32 bytes.
[    1.121121] Primary data cache 32kB, 4-way, PIPT, no aliases, linesize 32 bytes
[    1.121132] MIPS secondary cache 256kB, 8-way, linesize 32 bytes.
[    1.121364] CPU2 revision is: 0001a120 (MIPS interAptiv (multi))
[    1.152134] [vmb_cpu_alloc]:[655] CPU vpet.cpu_status = 11

Outside WAIT got IPI interrupt to launch from cpu 03

 MSG_ID = 01[    1.188581] Primary instruction cache 32kB, VIPT, 4-way, linesize 32 bytes.
[    1.188589] Primary data cache 32kB, 4-way, PIPT, no aliases, linesize 32 bytes
[    1.188598] MIPS secondary cache 256kB, 8-way, linesize 32 bytes.
[    1.188739] ITC Memory is already initialised for Core 1 at address 1c300000 !!!
[    1.188740] CPU3 revision is: 0001a120 (MIPS interAptiv (multi))
[    1.218775] Brought up 3 CPUs
[    1.255108] devtmpfs: initialized
[    1.269964] clocksource: jiffies: mask: 0xffffffff max_cycles: 0xffffffff, max_idle_ns: 7645041785100000 ns
[    1.278319] futex hash table entries: 1024 (order: 3, 32768 bytes)
[    1.301524] pinctrl core: initialized pinctrl subsystem
[    1.306778] NET: Registered protocol family 16
[    1.313776] intel-pinctrl 16310000.pinctrl: pinbank id: 0, reg: 0xb6310000, pinbase: 0, pin number: 32, pinmap: 0xffffffff
[    1.323696] intel-pinctrl 16310000.pinctrl: Total 22 groups, 17 functions
[    1.330391] intel-pinctrl 16310000.pinctrl: gpiochip membase: 0xb6300000
[    1.361071] Lantiq MIPSInterAptiv MPS driver, version 1.0.0.0, (c) 2006-2013 Lantiq Deutschland GmbH
[    1.369402] MPS: major Id 253
[    1.373951] dma0-grx500 16e00000.dma: base address b6e00000 chained_irq 36 irq_base 59
[    1.380481] dma0-grx500 16e00000.dma: Init done - hw rev: A, ports: 4, channels: 16
[    1.388565] dma-grx500 18200000.dma: dma1tx base address b8200000 chained_irq 40 irq_base 75
[    1.401229] dma-grx500 18200000.dma: Init done - rev: 30, ports: 1, channels: 17
[    1.407409] dma-grx500 18300000.dma: dma1rx base address b8300000 chained_irq 41 irq_base 92
[    1.419932] dma-grx500 18300000.dma: Init done - rev: 30, ports: 1, channels: 8
[    1.425930] dma-grx500 18500000.dma: dma2tx base address b8500000 chained_irq 42 irq_base 100
[    1.438457] dma-grx500 18500000.dma: Init done - rev: 30, ports: 1, channels: 2
[    1.444468] dma-grx500 18600000.dma: dma2rx base address b8600000 chained_irq 43 irq_base 102
[    1.457233] dma-grx500 18600000.dma: Init done - rev: 30, ports: 1, channels: 8
[    1.465317] [PP_DEV]:init_clocks:184: enabling pp clock 'ppv4'
[
1.469783] [PP_DEV]:init_clocks:184: enabling pp clock 'freq'
[    1.477132] [PP_QOS_UTILS]:qos_init_wred_ports:4603: Init QoS 128 ports
[    1.482292] [PP_QOS_UTILS]:qos_init_wred_queues:4614: Init QoS 256 queues
[    1.527444] prx300-cqm prx300-cqm.1: assigned reserved memory node bm_pool@31000000
[    1.721741] 0x71000000 0x3160000 0x400
[    1.724056] 0x71000000 0x3160000
[    1.786809] 0x74160000 0xfa0000 0x2800
[    1.789123] 0x74160000 0xfa0000
[    2.136716] 0x75100000 0x5a90000 0x400
[    2.139002] 0x75100000 0x5a90000
[    2.463203] 0x7ab90000 0x5460000 0x2800
[    2.465611] 0x7ab90000 0x5460000
[    2.475180] prx300-cqm prx300-cqm.1: fsqm init successfully, free buffers 7167
[    2.481242] Load spreader init successfully
[    2.485290] prx300-cqm prx300-cqm.1: CBM: Init Done !!
[    2.490515] pps_core: LinuxPPS API ver. 1 registered
[    2.495202] pps_core: Software ver. 5.3.6 - Copyright 2005-2007 Rodolfo Giometti <giometti@linux.it>
[    2.504348] PTP clock support registered
[    2.509866] clocksource: Switched to clocksource GIC
[    2.516805] NET: Registered protocol family 2
[    2.520003] IP idents hash table entries: 8192 (order: 4, 65536 bytes)
[    2.527409] TCP established hash table entries: 4096 (order: 2, 16384 bytes)
[    2.533326] TCP bind hash table entries: 4096 (order: 3, 32768 bytes)
[    2.539758] TCP: Hash tables configured (established 4096 bind 4096)
[    2.546108] UDP hash table entries: 256 (order: 1, 8192 bytes)
[    2.551863] UDP-Lite hash table entries: 256 (order: 1, 8192 bytes)
[    2.558371] NET: Registered protocol family 1
[    2.564445] No memory allocated for crashlog
[    2.567783] workingset: timestamp_bits=30 max_order=17 bucket_order=0
[    2.582563] squashfs: version 4.0 (2009/01/31) Phillip Lougher
[    2.593077] io scheduler noop registered
[    2.595565] io scheduler deadline registered (default)
[    2.601485] platform 1a300000.cb0phy: PHY(0:0) clock frequency set to 156250000 Success!
[    2.611095] 16380000.serial: ttyLTQ0 at MMIO 0x16380000 (irq = 24, base_baud = 0) is a lantiq,asc
[    2.623309] console [ttyLTQ0] enabled
[    2.623309] console [ttyLTQ0] enabled
[    2.629151] bootconsole [lantiq0] disabled
[    2.629151] bootconsole [lantiq0] disabled
[    2.637984] 163c0000.serial: ttyLTQ1 at MMIO 0x163c0000 (irq = 27, base_baud = 0) is a lantiq,asc
[    2.648432] brd: module loaded
[    2.650812] Gluebi: Found kernel commandline option 'rootfsname=rootfsB'
[    2.658107] Lantiq SoC SPI controller rev 9 (TXFS 32, RXFS 32, DMA 1)
[    2.663757] cadence-qspi 19300000.qspi: missing lantiq,qspi-physize; default to 128 MB
[    2.671071] cadence-qspi 19300000.qspi: DMA NOT enabled
[    2.677008] cadence-qspi 19300000.qspi: master is unqueued, this is deprecated
[    2.685534] spi_nand ecc_strength = 8, ecc_size = 512, ecc_bytes = 8
[    2.690461] nand: device found, Manufacturer ID: 0x2c, Chip ID: 0x24
[    2.696761] nand: Micron SPI NAND MT29F2G01ABAGD 256MiB
[    2.701974] nand: 256 MiB, SLC, erase size: 128 KiB, page size: 2048, OOB size: 128
[    2.710079] Bad block table found at page 131008, version 0x01
[    2.716028] Bad block table found at page 130944, version 0x01
[    2.721702] 11 cmdlinepart partitions found on MTD device nand.0
[    2.727237] Creating 11 MTD partitions on "nand.0":
[    2.732099] 0x000000000000-0x000000100000 : "uboot"
[    2.738603] 0x000000100000-0x000000140000 : "ubootconfigA"
[    2.743994] 0x000000140000-0x000000180000 : "ubootconfigB"
[    2.749670] 0x000000180000-0x0000001c0000 : "gphyfirmware"
[    2.755249] 0x0000001c0000-0x0000002c0000 : "calibration"
[    2.760665] 0x0000002c0000-0x0000012c0000 : "bootcore"
[    2.765813] 0x0000012c0000-0x000007ec0000 : "system_sw"
[    2.771728] 0x000007ec0000-0x0000092c0000 : "mnt_data"
[    2.776927] 0x0000092c0000-0x000009ec0000 : "rcbsp"
[    2.781995] 0x000009ec0000-0x00000c6c0000 : "exception"
[    2.787425] 0x00000c6c0000-0x000010000000 : "res"
[    2.792418] cadence-qspi 19300000.qspi: Cadence QSPI controller driver
[    2.797640] MACsec IEEE 802.1AE
[    2.802289] intel_xpcs 1a342000.lan_xpcs0: XPCS probe start
[    2.843707] intel_xpcs 1a342000.lan_xpcs0: XPCS probe success
[    2.861032] dp manager dummy init done
[    2.864320] ltq_thermal 16000000.ssx4:ts: ltq_thermal_probe: is done
[    2.870094] grx500wdt 12000000.watchdog: [grx500wdt_probe]:[466] cpu_clk=800000000
[    2.877240] grx500wdt 12000000.watchdog: [grx500wdt_probe]WDT reset is Bit31, RCU_IAP_WDT_RST_STAT=0x40000008
[    2.887120] grx500wdt 12000000.watchdog: [grx500wdt_probe]Not WDT reset.
[    2.893838] grx500wdt 12000000.watchdog: [grx500wdt_probe]:[575] grx500_wdt = 70426244
[    2.902196] grx500wdt 12000000.watchdog: [grx500wdt_probe]:[575] grx500_wdt = 7043e244
[    2.909936] grx500wdt 12000000.watchdog: [grx500wdt_probe]:[575] grx500_wdt = 7044a244
[    2.917683] grx500wdt 12000000.watchdog: H/w Watchdog Timer: (max 5) (nowayout= 0)
[    2.932508] NET: Registered protocol family 10
[    2.937106] NET: Registered protocol family 17
[    2.940196] 8021q: 802.1Q VLAN Support v1.8
[    2.951624] ubi0: attaching mtd6
[    3.389872] random: crng init done
[    3.495931] ubi0: scanning is finished
[    3.509167] ubi0: attached mtd6 (name "system_sw", size 108 MiB)
[    3.513742] ubi0: PEB size: 131072 bytes (128 KiB), LEB size: 126976 bytes
[    3.520577] ubi0: min./max. I/O unit sizes: 2048/2048, sub-page size 2048
[    3.527346] ubi0: VID header offset: 2048 (aligned 2048), data offset: 4096
[    3.534290] ubi0: good PEBs: 864, bad PEBs: 0, corrupted PEBs: 0
[    3.540275] ubi0: user volume: 4, internal volumes: 1, max. volumes count: 128
[    3.547485] ubi0: max/mean erase counter: 2/1, WL threshold: 4096, image sequence number: 1277485875
[    3.556598] ubi0: available PEBs: 589, total reserved PEBs: 275, PEBs reserved for bad PEB handling: 40
[    3.565999] ubi0: background thread "ubi_bgt0d" started, PID 473
[    3.571832] Gluebi: mtd 'rootfsB' set to be root filesystem
[    3.571841] rootdev: 0x01f0000e, mtd block: 0000001f, mtd in[    3.593378] VFS: Mounted root (squashfs filesystem) readonly on device 31:14.
[    3.603569] Freeing unused kernel: 1260k freed
[    3.606586] This architecture does not have kernel memory protection.
Thu Oct  3 12:00:00 UTC 2024
setting core file size: 153600
rcS:  Launch rcBSP
rcBSP:  Startup... nothing done
-------------> S005_led_ctrl_start.sh <----------------
-------------> S010_haveged.sh <----------------
haveged: command socket is listening at fd 3
haveged: haveged starting up

-------------> S011_mtdparts_adjust.sh <----------------
mtdparts_adjust: old: mtdparts=mtdparts=nand.0:1m(uboot),256k(ubootconfigA),256k(ubootconfigB),256k(gphyfirmware),1m(calibration),16m(bootcore),108m(system_sw),20m(mnt_data),12m(rcbsp),40m(exception),-(res)
mtdparts_adjust: new: mtdparts=nand.0:1m(uboot),256k(ubootconfigA),256k(ubootconfigB),256k(gphyfirmware),1m(calibration),16m(bootcore),108m(system_sw),20m(mnt_data),12m(rcbsp),40m(exception),-(res)
mtdparts_adjust: equal
-------------> S012_mount_ubi.sh <----------------
[    6.584219] ubi1: attaching mtd7
[    6.701791] ubi1: scanning is finished
[    6.714765] ubi1: attached mtd7 (name "mnt_data", size 20 MiB)
[    6.719223] ubi1: PEB size: 131072 bytes (128 KiB), LEB size: 126976 bytes
[    6.726057] ubi1: min./max. I/O unit sizes: 2048/2048, sub-page size 2048
[    6.732808] ubi1: VID header offset: 2048 (aligned 2048), data offset: 4096
[    6.739724] ubi1: good PEBs: 160, bad PEBs: 0, corrupted PEBs: 0
[    6.745743] ubi1: user volume: 1, internal volumes: 1, max. volumes count: 128
[    6.752976] ubi1: max/mean erase counter: 8/4, WL threshold: 4096, image sequence number: 2808845170
[    6.762090] ubi1: available PEBs: 0, total reserved PEBs: 160, PEBs reserved for bad PEB handling: 40
[    6.771299] ubi1: background thread "ubi_bgt1d" started, PID 597
[    6.835644] UBIFS (ubi1:0): background thread "ubifs_bgt1_0" started, PID 613
[    6.886783] UBIFS (ubi1:0): recovery needed
[    7.006715] UBIFS (ubi1:0): recovery completed
[    7.009804] UBIFS (ubi1:0): UBIFS: mounted UBI device 1, volume 0, name "mnt_data_ubi"
[    7.017703] UBIFS (ubi1:0): LEB size: 126976 bytes (124 KiB), min./max. I/O unit sizes: 2048 bytes/2048 bytes
[    7.027543] UBIFS (ubi1:0): FS size: 13459456 bytes (12 MiB, 106 LEBs), journal size 1015809 bytes (0 MiB, 6 LEBs)
[    7.037949] UBIFS (ubi1:0): reserved for root: 635722 bytes (620 KiB)
[    7.044318] UBIFS (ubi1:0): media format: w4/r0 (latest is w4/r0), UUID 3159A139-BFAD-420A-A051-3351C368F2D8, small LPT model
[    7.351871] ubi2: attaching mtd9
[    7.572306] ubi2: scanning is finished
[    7.585432] ubi2: attached mtd9 (name "exception", size 40 MiB)
[    7.589917] ubi2: PEB size: 131072 bytes (128 KiB), LEB size: 126976 bytes
[    7.596761] ubi2: min./max. I/O unit sizes: 2048/2048, sub-page size 2048
[    7.603531] ubi2: VID header offset: 2048 (aligned 2048), data offset: 4096
[    7.610475] ubi2: good PEBs: 320, bad PEBs: 0, corrupted PEBs: 0
[    7.616465] ubi2: user volume: 1, internal volumes: 1, max. volumes count: 128
[    7.623673] ubi2: max/mean erase counter: 4/2, WL threshold: 4096, image sequence number: 2244892031
[    7.632785] ubi2: available PEBs: 0, total reserved PEBs: 320, PEBs reserved for bad PEB handling: 40
[    7.642009] ubi2: background thread "ubi_bgt2d" started, PID 658
[    7.694462] UBIFS (ubi2:0): background thread "ubifs_bgt2_0" started, PID 673
[    7.744423] UBIFS (ubi2:0): recovery needed
[    7.808783] UBIFS (ubi2:0): recovery completed
[    7.811951] UBIFS (ubi2:0): UBIFS: mounted UBI device 2, volume 0, name "exception_ubi"
[    7.819777] UBIFS (ubi2:0): LEB size: 126976 bytes (124 KiB), min./max. I/O unit sizes: 2048 bytes/2048 bytes
[    7.829665] UBIFS (ubi2:0): FS size: 33775616 bytes (32 MiB, 266 LEBs), journal size 1650688 bytes (1 MiB, 13 LEBs)
[    7.840185] UBIFS (ubi2:0): reserved for root: 1595305 bytes (1557 KiB)
[    7.846712] UBIFS (ubi2:0): media format: w4/r0 (latest is w4/r0), UUID 8B3C4A1D-8995-40E1-A017-F47B9FC2B667, small LPT model
[    8.154694] ubi3: attaching mtd8
[    8.228522] ubi3: scanning is finished
[    8.241576] ubi3: attached mtd8 (name "rcbsp", size 12 MiB)
[    8.245726] ubi3: PEB size: 131072 bytes (128 KiB), LEB size: 126976 bytes
[    8.252558] ubi3: min./max. I/O unit sizes: 2048/2048, sub-page size 2048
[    8.259324] ubi3: VID header offset: 2048 (aligned 2048), data offset: 4096
[    8.266269] ubi3: good PEBs: 96, bad PEBs: 0, corrupted PEBs: 0
[    8.272171] ubi3: user volume: 1, internal volumes: 1, max. volumes count: 128
[    8.279379] ubi3: max/mean erase counter: 11/5, WL threshold: 4096, image sequence number: 3347122332
[    8.288578] ubi3: available PEBs: 0, total reserved PEBs: 96, PEBs reserved for bad PEB handling: 40
[    8.297711] ubi3: background thread "ubi_bgt3d" started, PID 718
[    8.349739] UBIFS (ubi3:0): background thread "ubifs_bgt3_0" started, PID 733
[    8.453465] UBIFS (ubi3:0): UBIFS: mounted UBI device 3, volume 0, name "rcbsp_ubi"
[    8.459692] UBIFS (ubi3:0): LEB size: 126976 bytes (124 KiB), min./max. I/O unit sizes: 2048 bytes/2048 bytes
[    8.469564] UBIFS (ubi3:0): FS size: 5332992 bytes (5 MiB, 42 LEBs), journal size 1015809 bytes (0 MiB, 6 LEBs)
[    8.479631] UBIFS (ubi3:0): reserved for root: 251889 bytes (245 KiB)
[    8.486060] UBIFS (ubi3:0): media format: w4/r0 (latest is w4/r0), UUID 6A099D21-D251-4452-BCC5-D2E2A1A64A1E, small LPT model
-------------> S013_provisioning.sh <----------------
uci: Entry not found
uci: Entry not found
uci: Entry not found
[    9.006179] UBIFS (ubi3:0): un-mount UBI device 3
[    9.009440] UBIFS (ubi3:0): background thread "ubifs_bgt3_0" stops
[    9.270633] ubi3: detaching mtd8
[    9.272935] ubi3: mtd8 is detached
========== Recall uboot env provs ==================
uboot=ADTN_MODEL_NUM    uci=system.board.model             val="SDX631q"
uboot=ethaddr           uci=system.board.mac               val="54:22:e0:12:34:56"
uboot=ADTN_PART_NUM     uci=system.board.partnum           val="1287944F2"
uboot=ADTN_NUM_MACS     uci=system.board.num_macs          val="4"
uboot=ADTN_CLEI_CODE    uci=system.board.clei_code         val="ADTRAN-SDX-631q"
uboot=ADTN_COUNTRY_CODE uci=system.board.country_code      val="2"
uboot=ADTN_SER_NUM      uci=gpon.ploam.nSerial             val="ADTN2401234D"
====================================================
========== Recall nvtext rcBSP_data provs ==========
Name= PON_MODE          uci=gpon.ponip.pon_mode            val="xgspon"
Name= PON_VENDOR_ID     uci=system.board.vendor_id         val="ADTN"
Name= HARDWARE_REVISION uci=system.board.hw_rev            val="Rev-D"
Name= RX_APD_CAL        uci=optic.cal.rx_apd               val="0x99"
Name= RX_APD_TEMP_CAL   uci=optic.cal.rx_apd_temp          val="0x2d"
Name= ATP_COMPLETE      uci=atp.test.atp_complete          val="1"
====================================================
-------------> S014_rcbsp.sh <----------------
rcBSP:  Startup...
found fw_env RCBSP_NVOL_UB_APPSEL1_PART_NUMBER=1287944F2
..ok
found fw_env RCBSP_NVOL_UB_APPSEL2_PART_NUMBER=1287944F2
..ok
[   11.133494] ubi3: attaching mtd8
[   11.192426] ubi3: scanning is finished
[   11.203587] ubi3: attached mtd8 (name "rcbsp", size 12 MiB)
[   11.207753] ubi3: PEB size: 131072 bytes (128 KiB), LEB size: 126976 bytes
[   11.214567] ubi3: min./max. I/O unit sizes: 2048/2048, sub-page size 2048
[   11.221334] ubi3: VID header offset: 2048 (aligned 2048), data offset: 4096
[   11.228286] ubi3: good PEBs: 96, bad PEBs: 0, corrupted PEBs: 0
[   11.234183] ubi3: user volume: 1, internal volumes: 1, max. volumes count: 128
[   11.241389] ubi3: max/mean erase counter: 11/5, WL threshold: 4096, image sequence number: 3347122332
[   11.250589] ubi3: available PEBs: 0, total reserved PEBs: 96, PEBs reserved for bad PEB handling: 40
[   11.259930] ubi3: background thread "ubi_bgt3d" started, PID 1117
[   11.306996] UBIFS (ubi3:0): background thread "ubifs_bgt3_0" started, PID 1132
[   11.405669] UBIFS (ubi3:0): UBIFS: mounted UBI device 3, volume 0, name "rcbsp_ubi"
[   11.411897] UBIFS (ubi3:0): LEB size: 126976 bytes (124 KiB), min./max. I/O unit sizes: 2048 bytes/2048 bytes
[   11.421773] UBIFS (ubi3:0): FS size: 5332992 bytes (5 MiB, 42 LEBs), journal size 1015809 bytes (0 MiB, 6 LEBs)
[   11.431840] UBIFS (ubi3:0): reserved for root: 251889 bytes (245 KiB)
[   11.438269] UBIFS (ubi3:0): media format: w4/r0 (latest is w4/r0), UUID 6A099D21-D251-4452-BCC5-D2E2A1A64A1E, small LPT model
rcBSP: UBI partition rcbsp -> /rcBSP_data already mounted...
rcBSP: UBI partition exception -> /exception already mounted...
[   11.606058] UBIFS (ubi3:0): un-mount UBI device 3
[   11.609328] UBIFS (ubi3:0): background thread "ubifs_bgt3_0" stops
[   11.830748] ubi3: detaching mtd8
[   11.833154] ubi3: mtd8 is detached
rcBSP: APP1(sel=2, dev=pg_2, valid=1, commit=1)
rcBSP: APP2(sel=1, dev=pg_1, valid=1, commit=0)
rcBSP: bootcnt=5, num_aps=2, bsofs=0, running_sel=2
rcBSP: omci_cm=1, once=0
rcBSP: ds_ub_commit_bank=B ds_ub_img_activate=
rcBSP: ------------------------------------------------
rcBSP: app12_grp   = 2 1
rcBSP: mtd_grp     = 11 13
rcBSP: run_sel     = 2
rcBSP: commit_boot = B
rcBSP: commit_bank = B
rcBSP:
rcBSP: bank12      = 1
rcBSP: bankAB      = A
rcBSP: app12       = 2
rcBSP: mtd         = 11
rcBSP: vers_long   = 631q_mxl-12_5_2-28-b
rcBSP: vers_short  = 12_5_2-28-b
rcBSP: ubRCver     = 12_5_2-28-b
rcBSP: ubimgver    = 631q_mxl-12_5_2-28-b
rcBSP: ------------------------------------------------
rcBSP: ------------------------------------------------
rcBSP: app12_grp   = 2 1
rcBSP: mtd_grp     = 11 13
rcBSP: run_sel     = 2
rcBSP: commit_boot = B
rcBSP: commit_bank = B
rcBSP:
rcBSP: bank12      = 2
rcBSP: bankAB      = B
rcBSP: app12       = 1
rcBSP: mtd         = 13
rcBSP: vers_long   = 631q_mxl-24_5-1-b
rcBSP: vers_short  = 24_5-1-b
rcBSP: ubRCver     = 24_5-1-b
rcBSP: ubimgver    = 631q_mxl-24_5-1-b
rcBSP: ------------------------------------------------
rcBSP:  Startup complete...
-------------> S016_adtn_mxl_hal_syslogger_init.sh <----------------
adtn_mxl_hal_logger: found /mnt/data/mxl_hal_tracer.conf
-------------> S016_adtn_syslog_logger_init.sh <----------------
adtn_syslog_logger: found /mnt/data/Processes.conf
-------------> S018_restart_counter.sh <----------------
restart_counter: 64
-------------> S020_syslog.sh <----------------
Starting syslogd and klogd
SYSLOGD_OPTIONS:
-------------> S023_network.sh <----------------
Setting up networking on loopback device:
-------------> S024_hostname.sh <----------------
/etc/init.d/S024_hostname.sh: line 22: dmidecode: not found
Setting the hostname to ADTRAN from variable
-------------> S025_kernel_modules.sh <----------------
Starting kernel module nf_nat_pptp.ko ...
[   13.586287] nf_conntrack version 0.5.0 (8192 buckets, 32768 max)


Starting kernel module cls_fw.ko ...


Starting kernel module nf_log_ipv4.ko ...


Starting kernel module sch_hfsc.ko ...


Starting kernel module xt_state.ko ...


Starting kernel module xt_multiport.ko ...


Starting kernel module nf_nat_snmp_basic.ko ...


Starting kernel module xt_mac.ko ...


Starting kernel module sch_red.ko ...


Starting kernel module em_u32.ko ...


Starting kernel module cls_tcindex.ko ...


Starting kernel module sch_ingress.ko ...


Starting kernel module mcast_bridge_filter.ko ...


Starting kernel module nf_nat_sip.ko ...


Starting kernel module at24.ko ...


Starting kernel module act_colmark.ko ...


Starting kernel module act_skbedit.ko ...


Starting kernel module ipt_REJECT.ko ...


Starting kernel module ts_fsm.ko ...


Starting kernel module i2c-mux-pca954x.ko ...


Starting kernel module iptable_mangle.ko ...
[   14.587661] ip_tables: (C) 2000-2006 Netfilter Core Team


Starting kernel module sch_tbf.ko ...


Starting kernel module cls_u32.ko ...
[   14.683745] u32 classifier
[   14.684993]     input device check on
[   14.688689]     Actions configured


Starting kernel module sch_htb.ko ...


Starting kernel module xt_conntrack.ko ...


Starting kernel module ipt_MASQUERADE.ko ...


Starting kernel module xt_time.ko ...
[   14.775624] xt_time: kernel timezone is -0000


Starting kernel module act_gact.ko ...
[   14.787629] GACT probability on


Starting kernel module act_vlan.ko ...


Starting kernel module xt_LOG.ko ...


Starting kernel module nf_conntrack_ipv6.ko ...


Starting kernel module nf_nat_amanda.ko ...


Starting kernel module xt_mark.ko ...


Starting kernel module sch_prio.ko ...


Starting kernel module xt_nat.ko ...


Starting kernel module act_police.ko ...


Starting kernel module nf_nat_h323.ko ...


Starting kernel module xt_CT.ko ...


Starting kernel module nf_defrag_ipv6.ko ...


Starting kernel module cls_flow.ko ...


Starting kernel module sch_drr.ko ...


Starting kernel module ts_kmp.ko ...


Starting kernel module nf_nat_irc.ko ...


Starting kernel module xt_REDIRECT.ko ...


Starting kernel module act_mirred.ko ...
[   15.247336] Mirror/redirect action on


Starting kernel module iptable_filter.ko ...


Starting kernel module i2c-dev.ko ...
[   15.319768] i2c /dev entries driver


Starting kernel module nf_defrag_ipv4.ko ...


Starting kernel module nf_nat_tftp.ko ...


Starting kernel module cls_basic.ko ...


Starting kernel module nf_conntrack_ipv4.ko ...


Starting kernel module xt_TCPMSS.ko ...


Starting kernel module ts_bm.ko ...


Starting kernel module xt_limit.ko ...


Starting kernel module cls_matchall.ko ...


Starting kernel module iptable_raw.ko ...


Starting kernel module cls_flower.ko ...


Starting kernel module ipt_TRIGGER.ko ...


Starting kernel module xt_tcpudp.ko ...


Starting kernel module cls_route.ko ...


Starting kernel module xt_comment.ko ...


Starting kernel module nf_nat_ipv4.ko ...


Starting kernel module nf_conntrack_amanda.ko ...


Starting kernel module nf_nat_amanda.ko ...


Starting kernel module nf_conntrack_rtcache.ko ...


Starting kernel module iptable_nat.ko ...


Starting kernel module i2c_core.ko ...


Starting kernel module i2c_algo_bit.ko ...


Starting kernel module i2c_gpio.ko ...
[   15.711858] at24 0-004e: 256 byte 24c02 EEPROM, writable, 16 bytes/write
[   15.718121] at24 0-004f: 256 byte 24c02 EEPROM, writable, 16 bytes/write
[   15.723872] i2c-gpio i2c-gpio: using pins 507 (SDA) and 506 (SCL)


Starting kernel module pp_net_adapter.ko ...
[   15.869276] [PP_QOS_FW]:do_load_firmware:318: FW [v 1.16.0] is running soc rev 1)
[   15.875964] [PP_DEV]:pp_dev_late_init:676: PP is ready!


Starting kernel module gwdpa-dpm.ko ...
[   16.189218] ========> DPM: (DATAPATH MANAGER) Module, Version: 1.0.0.183 <========
[   16.196092] DPM: dp_pre_init done: dp_dbg=(null) dp_dbg_flag=0x0


Starting kernel module ltq_eth_drv_xrx500.ko ...
[   16.256478] phy-xrx500 16210100.phy-prx300: requesting ltq_fw_PHY31G_IP_prx3xx_Bxx.bin
[   16.373870] phy-xrx500 16210100.phy-prx300: booting GPHY firmware for PRX300
[   16.489570] Cannot get xpcs reference
[   16.491817] Property intel,extra-subif for if eth0_0 3
[   16.508872] xrx500_of_iface: rx csum offload is enabled !
[   16.581949] Intel GPHY 31G xgmac_phy-3:1f: fw version 0x879D
[   16.586768] xrx500-eth 18000000.ssx1_1:eth@a00000 eth0_0 (uninitialized): attached PHY [Intel GPHY 31G] (phy_addr=xgmac_phy-3:1f, irq=112)
[   16.612399] Lantiq ethernet driver for XRX500 init.


Starting kernel module mod_pon_eth.ko ...
[   16.740236] pon_mbox 18100000.ponmbox: No sfp node found
[   16.744123] pon_mbox 18100000.ponmbox: no link to sfp provided in DT
[   16.792391] mod_pon_eth: no symbol version for dp_set_pmapper


Starting kernel module mod_pon_ptp.ko ...


Starting kernel module mod_pon_mcc.ko ...


Starting kernel module secure_service_driver.ko ...


Starting kernel module secure_storage_driver.ko ...


Starting kernel module dp_eth_reinsert ...


Starting kernel module dp_oam ...


Starting kernel module arp_ndp_reinsert ...


-------------> S029_laser_calibrate.sh <----------------
m2183_calibrate: version 0.0.18
[   17.420867] ubi3: attaching mtd8
[   17.480891] ubi3: scanning is finished
[   17.492142] ubi3: attached mtd8 (name "rcbsp", size 12 MiB)
[   17.496284] ubi3: PEB size: 131072 bytes (128 KiB), LEB size: 126976 bytes
[   17.503145] ubi3: min./max. I/O unit sizes: 2048/2048, sub-page size 2048
[   17.509898] ubi3: VID header offset: 2048 (aligned 2048), data offset: 4096
[   17.516845] ubi3: good PEBs: 96, bad PEBs: 0, corrupted PEBs: 0
[   17.522737] ubi3: user volume: 1, internal volumes: 1, max. volumes count: 128
[   17.529966] ubi3: max/mean erase counter: 11/5, WL threshold: 4096, image sequence number: 3347122332
[   17.539159] ubi3: available PEBs: 0, total reserved PEBs: 96, PEBs reserved for bad PEB handling: 40
[   17.548299] ubi3: background thread "ubi_bgt3d" started, PID 1690
[   17.592267] UBIFS (ubi3:0): background thread "ubifs_bgt3_0" started, PID 1705
[   17.684304] UBIFS (ubi3:0): UBIFS: mounted UBI device 3, volume 0, name "rcbsp_ubi"
[   17.690560] UBIFS (ubi3:0): LEB size: 126976 bytes (124 KiB), min./max. I/O unit sizes: 2048 bytes/2048 bytes
[   17.700424] UBIFS (ubi3:0): FS size: 5332992 bytes (5 MiB, 42 LEBs), journal size 1015809 bytes (0 MiB, 6 LEBs)
[   17.710486] UBIFS (ubi3:0): reserved for root: 251889 bytes (245 KiB)
[   17.716911] UBIFS (ubi3:0): media format: w4/r0 (latest is w4/r0), UUID 6A099D21-D251-4452-BCC5-D2E2A1A64A1E, small LPT model
/rcBSP_data/factory_config/m2183_regdump.txt: OK
m2183_calibrate: copied /rcBSP_data/factory_config/m2183_dump
[   17.894137] UBIFS (ubi3:0): un-mount UBI device 3
[   17.897407] UBIFS (ubi3:0): background thread "ubifs_bgt3_0" stops
[   18.114743] ubi3: detaching mtd8
[   18.117143] ubi3: mtd8 is detached
m2183_calibrate: start init m2183
m2183_calibrate: apd_lut table enabled
m2183_calibrate: wrote APD_LUT successfully
m2183_calibrate: los_lut table enabled
m2183_calibrate: wrote M2183_LOS_LUT__40 successfully: 0x4a
m2183_calibrate: wrote PAVG_LUT successfully
m2183_calibrate: pavg_lut table enabled
m2183_calibrate: wrote M2183_BIASMOD_LUT00 successfully: 0xa1
m2183_calibrate: biasmod_lut table enabled
-------------> S030_secure_credentials.sh <----------------
secure_credentials: restore_user_mgmt_files
/mnt/data/user_mgmt/passwd: OK
/mnt/data/user_mgmt/shadow: OK
/mnt/data/user_mgmt/group: OK
secure_credentials: update_default_password -> set_default_password, store_user_mgmt_files
-------------> S031_hw_id_init.sh <----------------
hw_id_init: system.board.hwid_pots='0'
hw_id_init: system.board.hwid_xgspon='1'
hw_id_init: system.board.hwid_10g='0'
-------------> S033_ssh_atp.sh <----------------
ssh_atp: atp complete detected
-------------> S034_sshd_prepare_keys.sh <----------------
Starting sshd_prepare_keys sshd  [OK]
-------------> S034_sshd_start.sh <----------------
Starting sshd sshdchown: unknown user/group user:user
   [OK]
-------------> S035_ubusd.sh <----------------
-------------> S040_uci_config.sh <----------------
/etc/init.d/S040_uci_config.sh: ./25-netdev-cfg: line 14: ucidef_set_interface_loopback: not found
cfg1092bd
cfg1192bd
-------------> S041_pon_lib_init.sh <----------------
[optic-db] Looking for '/etc/optic-db/adtran-4a4a4a-m2183-JJJJ-prx321-sfu-qspi-512-pon' configuration
[optic-db] Looking for '/etc/optic-db/adtran-m2183-JJJJ-prx321-sfu-qspi-512-pon' configuration
[optic-db] Looking for '/etc/optic-db/adtran-4a4a4a-m2183-prx321-sfu-qspi-512-pon' configuration
[optic-db] Looking for '/etc/optic-db/adtran-m2183-prx321-sfu-qspi-512-pon' configura3ion
[optic-db] Looking for '/etc/optic-db/adtran-4a4a4a-m2183-JJJJ-prx321-sfu-qspi-pon' configuration
[optic-db] Looking for '/etc/optic-db/adtran-m2183-JJJJ-prx321-sfu-qspi-pon' configuration
[optic-db] Looking for '/etc/optic-db/adtran-4a4a4a-m2183-prx321-sfu-qspi-pon' configuration
[optic-db] Looking for '/etc/optic-db/adtran-m2183-prx321-sfu-qspi-pon' configuration
[optic-db] Looking for '/etc/optic-db/adtran-4a4a4a-m2183-JJJJ' configuration
[optic-db] Looking for '/etc/optic-db/adtran-m2183-JJJJ' configuration
[optic-db] Looking for '/etc/optic-db/adtran-4a4a4a-m2183' configuration
[optic-db] Looking for '/etc/optic-db/adtran-m2183' configuration
[optic-db] Applied '/etc/optic-db/adtran-m2183' configuration
[serdes-db] Looking for '/etc/serdes-db/prx321-sfu-qspi-512-pon-adtran-4a4a4a-m2183-JJJJ.conf' configuration
[serdes-db] Looking for '/etc/serdes-db/prx321-sfu-qspi-512-pon-adtran-m2183-JJJJ.conf' configuration
[serdes-db] Looking for '/etc/serdes-db/prx321-sfu-qspi-512-pon-adtran-4a4a4a-m2183.conf' configuration
[serdes-db] Looking for '/etc/serdes-db/prx321-sfu-qspi-512-pon-adtran-m2183.conf' configuration
[serdes-db] Applied '/etc/serdes-db/prx321-sfu-qspi-512-pon-adtran-m2183.conf' configuration
-------------> S098_board_init.sh <----------------
mounting kernel debugfs
adjusting eth0_0 hw not done
hwid_pots is 0, use eth_atp_interface eth0_0
disable ipv6 autoconf for all new interfaces
net.ipv6.conf.all.autoconf = 0
net.ipv6.conf.all.accept_ra = 0
net.ipv6.conf.all.use_tempaddr = 0
net.ipv6.conf.all.disable_ipv6 = 1
net.ipv6.conf.default.autoconf = 0
net.ipv6.conf.default.accept_ra = 0
net.ipv6.conf.default.use_tempaddr = 0
net.ipv6.conf.default.disable_ipv6 = 1
set default dscp2bit map

###################################
running load: 631q_mxl-24_5-1-b

Model# : SDX631q
Part#  : 1287944F2
Serial#: ADTN2409705D
MacAddr: 54:22:e0:62:63:c4
#Macs  : 4
Mode   : xgspon
APD_Cal: 0x99

sdk    : 1.22.0
###################################
Board init completed
-------------> S125_wd_report.sh <----------------
-------------> S130_watchdog_init.sh <----------------
-------------> S131_grx500_wd_report.sh <----------------
-------------> S190_regid_init.sh <----------------
xgspon mode
-------------> S191_service_supervisor <----------------
mount: can't find /run in /proc/mounts
Installing coredump handler...
dind: /proc/3519: No such file or directory
Starting supervision tree root...
Creating working directory for service_supervisor...
Blacklisting services if needed...
Re-writing services for debugging if needed...
Compiling service defintions...
Initializing service run directory...
Creating additional exit info directory...
Starting services...
/usr/bin/logger
service_supervisor: s6-rc: info: bringing selected services up
service_supervisor: s6-rc: info: processing service netifd: starting
service_supervisor: s6-rc: info: processing service exception-service: starting
service_supervisor: s6-rc: info: service netifd started successfully
service_supervisor: s6-rc: info: processing service eth-cfm-light: starting
service_supervisor: s6-rc: info: processing service adtn-omcid: starting
service_supervisor: s6-rc: info: service exception-service started successfully
service_supervisor: s6-rc: info: service adtn-omcid started successfully
service_supervisor: s6-rc: info: processing service adtn-igmp-tme: starting
service_supervisor: s6-rc: info: service adtn-igmp-tme started successfully
service_supervisor: s6-rc: info: service eth-cfm-light started successfully
Waiting for debugger attaches if expected...
service_supervisor Started
-------------> S250_udhcpc-sfu_init.sh <----------------
-------------> S251_httpd_init.sh <----------------
HTTPD init started
HTTPD init completed
-------------> S300_sign_ont_image_lock.sh <----------------
-------------> S901_run_developer_init.sh <----------------
chown: unknown user/group user:user


ADTRAN login: [   37.721765] pon_mbox: FW version: 3.25.0.3.0-1704788523
[   40.788206] sh (3971): drop_caches: 3
[   42.633495] device gem-omci entered promiscuous mode


# Miscellaneous Links

- [Adtran SDX 630 Series](https://www.adtran.com/en/products-and-services/sdx-630-series-for-standard-deployments)
- [SDX 630 Series datasheet](https://www.adtran.com/-/media/adtran/resources/data-sheets/pdfs/sdx-630-series.pdf)
