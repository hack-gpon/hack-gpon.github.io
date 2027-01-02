---
title: Free/Iliad F-MDCONU5A (v2)
has_children: false
parent: Free/Iliad
epon: 10/1
kernel: 4.4.198
sdk: Cortina Saturn SDK
---

# Hardware Specifications

|                  |             |
| ---------------- | ----------- |
| Vendor/Brand     | Free/Iliad  |
| Model            | F-MDONU05A on the label, `F-MDCONU5A` in the firmware |
| ODM              | ✅          |
| ODM Product Code |             |
| Chipset          | [Cortina CA8271A](/chipset-cortina-access) (rev D) |
| Flash            | 128 MB SPI NAND (Winbond W25N01GVZEIR) |
| RAM              | 256 MB DDR3 (Nanya NT5CB128M16JR-FL) |
| CPU              | Taroko (MIPS, Realtek RLX5281 derivative), little endian, 2 cores (the vendor firmware uses one) |
| CPU Clock        | 666 MHz, up to 800 MHz |
| Bootloader       | BL1 v1.3 (boot ROM), BL2 v1.3, U-Boot 2015.04 (`Saturn-ASIC`), signature-checked |
| System           | Linux 4.4.198 (Cortina Saturn SDK, `saturn-sfu-r1.0.2.9`) |
| Load addr        | `0x80010000` (entry point `0x802a2050`) |
| SFP interfaces   | PON RAW (w/o PON MAC, see [SFP with PON MAC and w/o PON MAC](/ont-wo-mac)) |
| Optics           | SFP w/o MAC |
| IP address       | none, see [Factory mode](#factory-mode) |
| Web Gui          | ❌          |
| SSH              | port 22, root with public keys only, no known key |
| Telnet           | ❌ (Cortina CLI on TCP 2233, without authentication, once the unit has an IPv4 address) |
| Serial           | ✅ (login prompt, root password not known) |
| Serial baud      | 115200      |
| Serial encoding  | 8-N-1       |
| Power            | 12 to 19 V DC, barrel jack. A second jack passes the supply on to the gateway |
| Form Factor      | ONT         |

<OntDrawing name="free-f-mdconu5a" />

The F-MDONU05A is a standalone 10G-EPON ONU with two SFP+ cages: one holds the PON transceiver, the other carries the link to the gateway (UNI). It has nothing in common with the Broadcom-based [F-MDCONU3A](/epon/free_iliad_F-MDCONU3A): the SoC is a Cortina CA8271A, as in the [Nokia XS-010X-Q](/xgs/ont-nokia-xs-010x-q) and the [KAON PM1191](/xgs/ont-kaon-pm1191), and it runs Linux. See [Free/Iliad network](/epon/free_iliad) for the OLT and OAM dialogue, and the [router page](/router/free_iliad) for the WAN configuration.

::: info Note
Measured on one unit, on its serial console, on a dump of its flash, and on the line with a [custom firmware](#custom-firmware). What the vendor firmware does was read in its code (static analysis), unless stated.
:::

## External/Internal Photo

<ImageFigure file="free-iliad-f-mdconu5a/case-front.jpg" alt="F-MDONU05A connected: FIBER, POWER IN, POWER OUT and BOX" caption="F-MDONU05A, connected" />

<ImageFigure file="free-iliad-f-mdconu5a/board-top.jpg" alt="F-MDONU05A PCB top" caption="F-MDONU05A PCB top (E010510-0)" />

| Ref | Part | Function |
| --- | ---- | -------- |
| U1 | Cortina CA8271A | PON SoC |
| U1700 | Nanya NT5CB128M16JR-FL | DDR3, 256 MB |
| U1800 | Winbond W25N01GVZEIR | SPI NAND, 128 MB, WSON-8 |
| U700 | TI, marking `PW544A` | I2C multiplexer (PCA9544, address `0x70`): PON module (channel 0), UNI module (channel 1), LED controller ST LED1202 at `0x59` (channel 2) |
| U500 | SGMICRO SGM706 | supply supervisor, drives the SoC reset |
| SW800 | push button | labelled reset on the enclosure, but it is not wired to the reset: held at power-on, it makes U-Boot skip image bank 1 |

| GPIO (bank 0) | Role |
| ------------: | ---- |
| 1 | supply failure (dying gasp), falls when the input is cut |
| 2, 4, 9 | UNI cage: power, TX_DISABLE, module present |
| 3 | watchdog input of U500 |
| 6 | [factory mode](#factory-mode) when low, position on the board not known |
| 7 | button SW800, low when pressed |
| 10, 12, 13 | PON cage: power, module present, loss of signal |

Under a custom Linux the unit draws 4 to 5 W, with short peaks up to 15 W. With a supply limited to 500 mA at 19 V it restarted by itself. The SoC settles at 52 to 58 °C without a fan.

## Bundled modules

| Label | Manufacturer part | EEPROM |
| ----- | ----------------- | ------ |
| F-SFPONU1A | WTD RTXM166-401-C13 | 10G/1G EPON ONU transceiver, SC, Tx 1310 nm, 20 km, with diagnostics. The vendor area holds `F-SFPONU1A` |
| F-SFPDAC1G | TLE Tung-Li OF001-003C | 1 m passive copper cable, nominal bit rate 1.3 GBd (byte 12 = `0d`) |

The PON module answers on I2C only once GPIO10 powers it.

The vendor firmware picks the PON mode from the name in the module EEPROM:

| Module | PON mode |
| ------ | -------- |
| F-SFPONU1A, WTD RTXM166-401, Ligent LTF7215-BC, any other | 10G down, 1G up |
| F-SFPONU2A, Ligent LTF7219-BC | 10G down, 10G up |

The cable declares 1G but also links at 10GBASE-R, see [10G on the UNI](#uni-10g).

## LEDs

Each cage has a red and a green LED. In the vendor firmware the PON one means (static analysis):

| PON LED | State |
| ------- | ----- |
| blinking orange | downstream signal present |
| blinking green | registered, no user traffic yet |
| green | in service |
| red | module fault |

## Serial

The ONT has a TTL 3.3 V UART console on the unpopulated 5-pin header next to the flash. Pin 1 is marked with a triangle.

| Pin | Test point | Signal |
| --- | ---------- | ------ |
| 1 | TP64 | GND |
| 2, 3 | TP65, TP66 | not connected |
| 4 | TP67 | RX (board input) |
| 5 | TP68 | TX (board output) |

<ImageFigure file="free-iliad-f-mdconu5a/console-header-flash.jpg" alt="F-MDONU05A console header" caption="F-MDONU05A console header, TP68 (left) to TP64 (right), above the flash" />

U-Boot ignores the console, and Linux stops at a login prompt. Pin 1 of U500 tied to ground holds the SoC in reset.

::: details Boot log
<<< ./serial_dump/free-iliad-f-mdconu5a/bootlog.txt
:::

## List of software versions

- `oscar-bank0-2020111801` (factory image, bank 0)

Bank 1 is empty on a new unit.

## Boot sequence

| Stage | Runs from | Role |
| ----- | --------- | ---- |
| BL1 v1.3 (957a6b2) | boot ROM | sets the clocks, loads and authenticates BL2 |
| BL2 v1.3 (1230a14), Trusted Firmware-A | SRAM at `0x98055000` | trains the DDR3, loads and authenticates U-Boot |
| U-Boot 2015.04, prompt `Oscar# ` | DDR at `0x84000000` | selects an image bank, checks its signature, boots the kernel |
| Linux 4.4.198 | DDR | runs from an initramfs |

- BL1 never falls back to the second bootloader package: the list of fallback devices in the OTP is empty.
- U-Boot tries bank 1, then bank 0. With SW800 held at power-on it goes straight to bank 0. There is no boot counter: a signed image that crashes is started again at every boot.
- The environment is built into U-Boot. The `uboot-env` partition is never read, so writing to it changes nothing.
- U-Boot gives its prompt only when GPIO6 is low, after a 3-second countdown (shown in emulation). The prompt has no `bootm`, and `tftpboot` only knows Ethernet ports that have no socket on this board. `loady`, `loadx`, `spi_nand` and `go` work.

## List of partitions

| Partition   | Start address | End address  | Size   | Access     | Content on a new unit |
| ----------- | ------------- | ------------ | ------ | ---------- | --------------------- |
| `ssb`       | 0x0000000     | 0x0400000    | 4 MiB  | read-only  | BL2 and U-Boot, two copies |
| `uboot-env` | 0x0400000     | 0x0500000    | 1 MiB  | read-only  | empty |
| `image0`    | 0x0500000     | 0x3400000    | 47 MiB | read-only  | factory image |
| `image1`    | 0x3400000     | 0x6300000    | 47 MiB | read-write | empty |
| `userdata`  | 0x6300000     | 0x7700000    | 20 MiB | read-write | empty |
| `fbxserial` | 0x7700000     | 0x7800000    | 1 MiB  | read-only  | serial number, MAC addresses |

(End address is non-inclusive)

The last two blocks hold the bad block table (`Bbt0`, `1tbB`). Nothing is encrypted.

### Bootloader (`ssb`)

The partition starts with an MBR and a GPT (512-byte sectors) of two entries, `fip0` at `0x020000` and `fip1` at `0x100000`. Each one is a Trusted Firmware-A package (FIP) with BL2 (`0x1c200` bytes), U-Boot as BL33 (`0x49e84` bytes) and six X.509 certificates. `fip1` is the standby copy.

### System image (`image0`, `image1`)

| Offset | Content |
| ------ | ------- |
| 0x0000 | signed tag, `0x28c` bytes |
| 0x1000 | device tree |
| 0x4000 | kernel (uImage, uncompressed) with its initramfs |

::: details Layout of the signed tag (big-endian)
| Offset | Size | Field |
| ------ | ---- | ----- |
| 0x000 | 4 | CRC-32 from offset 4 to the total size, all ones preset, no final inversion |
| 0x004 | 4 | magic, `0x8d7c90bc` |
| 0x008 | 4 | version, `0xffff0001` |
| 0x00c | 4 | total size, tag included, `0x2f00000` at most |
| 0x010 | 4 | flags, 0 in the factory image |
| 0x014 | 8 | device tree offset and size |
| 0x01c | 8 | kernel offset and size |
| 0x024 | 8 | root filesystem offset and size, size must be 0 |
| 0x02c | 32 | image name, reported to the OLT as the software version |
| 0x04c | 32 | build user |
| 0x06c | 32 | build date |
| 0x08c | 512 | RSA 4096 signature (PKCS #1 v1.5, SHA-256) of the whole image, with the CRC set to 0 and this field to `0xFF` |
:::

### Serial data (`fbxserial`)

::: details Layout (big-endian, 2190 bytes)
| Offset | Size | Field |
| ------ | ---- | ----- |
| 0x00 | 4 | CRC-32 from offset 4 to the structure length, zero preset, no final inversion |
| 0x04 | 4 | magic, `0x2d9521ab` |
| 0x08 | 4 | version, 1 |
| 0x0c | 4 | structure length |
| 0x10 | 2 | board type, 3942 |
| 0x12 | 1 | board version |
| 0x13 | 1 | manufacturer, an ASCII letter |
| 0x14 | 3 | manufacturing year (2 bytes) and week |
| 0x17 | 4 | serial number |
| 0x1b | 4 | flags |
| 0x1f | 6 | first MAC address |
| 0x25 | 1 | number of MAC addresses |
| 0x26 | 32 | random data, 0 on this unit |
| 0x46 | 4 | last modification |
| 0x4a | 4 | number of extension blocks in use |
| 0x4e | 16 × 132 | extension blocks: a 4-byte type and 128 bytes. Type 1 holds the bundle string, types 2 to 5 an RSA 4096 signature |
:::

## Vendor firmware

The factory image registers on the PON and answers the OAM. It keeps the UNI cage unpowered and configures no IP address (static analysis).

- Everything runs from RAM. Kernel modules are not signed, `/dev/mem` is open, there is no firewall.
- `ca-app` runs the PON software and the Cortina CLI on TCP 2233 (IPv4 only), which reads and writes physical memory. The local client is `app-cli`.
- The SSH host keys are part of the image.

### Factory mode

GPIO6 low at boot selects a factory mode, announced by U-Boot as `Freebox Testbed mode is ON` (static analysis and emulation, not tried on the board):

- U-Boot boots bank 0 only, after a countdown that any key interrupts. The image signature is still checked.
- Linux powers the UNI cage at 10GBASE-R, runs a DHCP client on `eth0`, and starts a command service on TCP 4242 that runs as root without authentication.
- Every partition is writable.

::: warning
The factory mode does not switch the PON off. Remove the PON module first.
:::

## Secure boot

| Step | Key | Anchor |
| ---- | --- | ------ |
| BL1 checks BL2 | RSA 2048 | SHA-256 of the root key, in the OTP |
| BL2 checks U-Boot | RSA 2048 | same |
| U-Boot checks the system image | RSA 4096 | key built into U-Boot |

- The root key digest is programmed on this unit, so a re-signed bootloader is refused, unless one of the defects below is used. On other CA8271 devices the console shows `ROTPK undeployed`: the OTP is blank and any self-consistent chain is accepted.
- The CA8271 sticks of other vendors do not check the kernel. This U-Boot does: the kernel and the root filesystem cannot be modified without the operator's private key.

::: danger Irreversible operations
* BL2 burns OTP fuses when it accepts a certificate with a higher anti-rollback counter. The factory certificates carry 0: a raised counter makes the factory firmware unbootable for good.
* A mark in the register at physical `0x1c1000fc` makes U-Boot erase and rewrite `ssb` at the next start. Never write it.
:::

### Partition table parser

BL1 and BL2 do not check the CRC of the GPT, and neither the MBR nor the GPT is signed. Both stages append every firmware entry of the table to an array that has room for three, without a bound. In BL2 the extra entries overwrite the handle of the boot device, which leads to the debug monitor of BL2 before any authentication. The table can carry the whole sequence: the board then goes from power-on to an unsigned U-Boot with nothing typed on the console and nothing written to the OTP (done on the board).

In BL1 the extra entries can reach the copy of the OTP kept in SRAM. With the authentication override flag set in that copy, BL1 prints `ROTPK undeployed` and accepts a BL2 signed with any key. The board then runs a BL2, a U-Boot and a Linux built from source, with no vendor code after the boot ROM (done on the board).

The same parser is in the BL2 of every other CA8271 device examined.

### Image size in BL1

BL1 also trusts the image sizes given by the FIP, which is not signed. It checks that BL2 fits in the SRAM by adding the load address and the size on 32 bits, without an overflow guard. A size large enough to wrap around passes the check, and BL1 copies the flash over its own stack before any authentication. A stage that carries no signature at all can run this way (shown in emulation of the whole ROM, not tried on the board).

Both BL1 defects are in the mask ROM: a firmware update cannot fix them. The details are in [secure-boot.md](https://github.com/abeljouve/saturn-sfu/blob/main/docs/secure-boot.md).

## CPU

The Taroko core has an R3000-style TLB (64 entries) and exception model, 64 KB of instruction cache, 32 KB of data cache and no FPU. Its processor ID is `0x0000dc02`. Measured on the board:

- A safe compiler target is MIPS II plus `movn`/`movz`, soft float, o32, without branch-likely instructions. `mul`, `clz`, `ext`, `seb` and `teq` are reserved instructions.
- `rotr`, `rotrv` and `ins` run and give **wrong results without an exception**. Code built for MIPS32r2 does not work.
- The thread pointer is in the Lexra register TLPTR (`mflxc0 $x, $8`), not in `rdhwr $29`.
- Reading physical `0x30000000` to `0x37ffffff` can corrupt later DDR accesses.
- The TLB has a Wired register that reads 0, while the R3000 code of Linux assumes that 8 entries are wired. A kernel that does not flush from the Wired register on leaks pages between processes.

The second core (ID `0x0001dc02`) starts with a program of one's own. Its caches are not coherent with the first core and `ll`/`sc` is not atomic between the two: it works as a coprocessor, not for SMP.

## Network engine

<ImageFigure file="free-iliad-f-mdconu5a/ca8271a-block-diagram.svg" alt="Block diagram of the CA8271A" caption="The CA8271A on the F-MDONU05A" />

| Port | Nature | Use |
| ---- | ------ | --- |
| 3 | 1G, integrated PHY | no socket; enabled in factory mode |
| 5 | 10G SerDes | UNI cage |
| 6 | 10G SerDes | wiring not known |
| 7 | EPON MAC | PON cage |

Frames between the PON, the UNI and the CPU go through a hardware engine that switches, routes, does NAT and handles IPv4-in-IPv6 tunnels. Measured with a custom firmware:

| Path | Through the CPU | In hardware |
| ---- | --------------- | ----------- |
| UNI to UNI, two VLANs, IPv4 with NAT and tunnel | 130 Mb/s | 6.4 to 6.6 Gb/s |
| PON to UNI, on the line | 170 to 190 Mb/s | 3.1 Gb/s on one TCP connection, 4.6 Gb/s on four |
| UNI to PON, on the line | | 840 Mb/s |

The 4.6 Gb/s and 840 Mb/s are the [rates of the subscription](/router/free_iliad#per-identity-rate-profile), not a limit of the ONU.

## 10G on the UNI {#uni-10g}

Unlike the [F-MDCONU3A](/epon/free_iliad_F-MDCONU3A#uni-10g), this ONU needs no hardware modification: its UNI links at 10GBASE-R with the bundled cable (measured with a custom firmware against an Intel 82599 and a switch).

With the vendor firmware the speed is set once, at boot (static analysis):

| Case | UNI speed |
| ---- | --------- |
| Factory image | cage unpowered |
| Factory mode | 10GBASE-R |
| Service image (bank 1) | 10GBASE-R if byte 12 of the module EEPROM is 103 or 105, otherwise 1G |

The bundled cable declares 13 in this byte, so the service image should run it at 1G. A switch that reads the EEPROM does the same: force its port to 10G.

## PON and OAM

What the vendor firmware does differently from the [F-MDCONU3A](/epon/free_iliad_F-MDCONU3A) (static analysis):

- It implements the [Free-specific OAM](/epon/free_iliad#the-free-specific-oam): no answer to type 1, the PON module EEPROM as an answer to type 3, a signal to a tunnel daemon for type `0x10001`, and the body `00 00 00 02` for type 2 and any other. Under the Freebox identity the OLT wants `00 00 00 01` as the answer to type `0x10`.
- `D7/0012` (model number) is `F-MDCONU5A`, `D7/0006` is built from the serial data, `D7/0015` is the name of the booted image and `D7/0003` holds fixed values.
- The key of the [downstream encryption](/epon/free_iliad#downstream-encryption) comes from the C library `random()`.
- The driver arms the registration again by itself after a deregistration, and the ONU restarts when its first LLID is deregistered.
- On a supply failure it sends one dying gasp frame (DPoE event `0x41`). The board runs for 15 ms or less after GPIO1 falls.

### Firmware updates over OAM

The firmware can receive an update through the DPoE file transfer (opcode `09`). The ONU checks the signature of the image, writes it to bank 1 and always reports success. It checks neither the version nor the model, so an older signed image is accepted. The image runs at the next reset (static analysis). To capture a pushed image without running it, hold SW800 at power-on and dump `image1`.

::: warning
Dump the flash before connecting an unmodified unit to a live fibre: the Free OLT [pushed an update](/epon/free_iliad#firmware-updates-pushed-by-the-olt) to the F-MDCONU3A as soon as it appeared.
:::

### Laser

::: danger
No GPIO drives the TX_DISABLE pin of the PON module, and the vendor firmware opens every transmit gate of the SoC at boot except the MPCP registration. Before connecting a custom firmware to a line, read [Safety on a shared PON](/epon/free_iliad#safety-on-a-shared-pon) and check with an optical power meter that the module stays dark.
:::

- GPIO10 cuts the supply of the module.
- The transmit-detect output of the module reaches the SoC (bit 1 of physical `0x1c100020`). It is high only during bursts, so a watchdog can sample it. The module's own diagnostics show the power of a burst, not an average.
- The Cortina SDK has a software detection of a stuck laser. This firmware does not start it.

### Other PON standards

Only 10G/1G EPON has been used. The SoC also has GPON and XG-PON MACs, and the vendor driver has GPON, XG-PON, XGS-PON, NG-PON2 and Active Ethernet modes, with SerDes profiles for the matching rates (static analysis). Another standard would need another transceiver, plus a MAC driver, PLOAM and OMCI. An [ONU stick with its own MAC](/ont-wo-mac) would need the Active Ethernet mode. Neither has been tried.

# Custom firmware

<FirmwareList />

From a cold start, user traffic opens 4 to 5 s after the registration, and the WAN is up about 20 s after the PON service starts.

## Open questions

- **GPIO6.** Its position on the board.
- **JTAG and the second UART.** Not located.

# Miscellaneous Links

- [saturn-sfu documentation](https://github.com/abeljouve/saturn-sfu#documentation): boot chain, secure boot, flash, CPU, network engine and PON of this ONU
- [Hacking CA8271x](https://github.com/YuukiJapanTech/CA8271x), by YuukiJapanTech
