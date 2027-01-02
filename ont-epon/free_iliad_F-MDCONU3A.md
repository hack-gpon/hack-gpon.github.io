---
title: Free/Iliad F-MDCONU3A (v1)
has_children: false
parent: Free/Iliad
os: bare-metal
epon: 10/1
---

# Hardware Specifications

|                  |                                 |
| ---------------- | ------------------------------- |
| Vendor/Brand     | Free/Iliad                      |
| Model            | F-MDCONU3A                      |
| ODM              | ✅                              |
| ODM Product Code |                                 |
| Chipset          | [Broadcom BCM55030](/chipset-broadcom), marking `BCM55030B2IFBG` (rev B2) |
| Flash            | W25Q32J (4 MB SPI). Another unit answers the JEDEC ID `C2 20 16` (Macronix, 32 Mbit) |
| RAM              | 512 KB on-chip SRAM, shared by code and data |
| CPU              | ARC 700, ARCompact[^arc-isa], big endian |
| CPU Clock        | 156.25 MHz at reset, 250 MHz after the firmware switches the core clock |
| Bootloader       | TK2000 Boot v3.27               |
| System           | bare-metal (no OS)              |
| Load addr        | first 64 KB of flash at `0x00000000`, application at `0x00032000` |
| SFP interfaces   | PON RAW (w/o PON MAC, see [SFP with PON MAC and w/o PON MAC](/ont-wo-mac)) |
| Optics           | SFP w/o MAC                     |
| IP address       |                                 |
| Web Gui          |                                 |
| SSH              |                                 |
| Telnet           |                                 |
| Serial           | ✅                              |
| Serial baud      | 57600                           |
| Serial encoding  | 8-N-1                           |
| Form Factor      | ONT                             |

<OntDrawing name="free-f-mdconu3a" />

The F-MDCONU3A is a standalone 10G-EPON ONU in a metal enclosure, powered from 12 V DC (0.45 A on the label). It is built around the BCM55030, a 10G-EPON DPoE (DOCSIS Provisioning over EPON) ONU chip. The PON transceiver is a pluggable module in the board's own SFP+ cage. Free runs the PON in asymmetric mode: 10G downstream, 1G upstream. See [Free/Iliad network](/epon/free_iliad) for the OLT and OAM dialogue, and the [router page](/router/free_iliad) for the WAN configuration behind the user port.

The boot, memory, CLI, flash and 10G descriptions of this page come from measurements on two units, from the serial console and from reverse engineering of the vendor firmware. Registers are given by address, because their official names are not known.

The BCM55030's UNI (User Network Interface) side should be capable of 4xSGMII (1 GbE) or 1xXAUI (10 GbE) or 1xXFI (10 GbE SFP) or 1xRGMII, but only one channel is actually routed: one differential pair per direction. The pairs leave the board through a short cable to a small adapter board with SFP+ male fingers and a 24C02 EEPROM (see [EEPROM](#eeprom)). In the factory configuration the port runs 1000BASE-X with clause 37 auto-negotiation. The same channel can run 10GBASE-R, but not over the original cable (see [10G on the UNI](#uni-10g)).

By default, the UNI link does not come up when the ONU is connected directly to a NIC. Two causes were measured (a media converter was not tested):

- The vendor firmware keeps the UNI port closed until the OLT opens it by OAM. The setting is byte 2 of FDS record group 6, record 2 (`fds/read Pers 6 2`, with a second copy in `Nvs`): 1 = closed until opened by OAM, 0 = open at boot. It is 1 in the factory configuration.
- The adapter board's EEPROM announces no transceiver compliance code. An unmodified Intel `ixgbe` driver (X520) rejects it.

With the port opened in flash and the X520 set to 1000BASE-X with clause 37 auto-negotiation (patched driver), the link came up at 1 Gb/s under the vendor firmware, with no fibre connected.

The PON side does not wait for the UNI link. A custom firmware exchanges frames with the OLT with the UNI side unconnected.

## Boot sequence and memory map

The chip has no boot ROM and no memory-mapped flash. Code always runs from the on-chip SRAM.

| Step | What happens |
| ---- | ------------ |
| 1 | At power-on the hardware copies exactly 64 KB from flash offset 0 to SRAM address 0. It checks no header and no signature. |
| 2 | The CPU starts at address 0. The reset vector there is a jump to `0x150`, the entry of the bootloader. A bootloader must therefore fit in 64 KB (the vendor one is 42,896 bytes). |
| 3 | The vendor bootloader picks an application slot, loads it into SRAM at `0x32000` and jumps there (see the boot log under [Serial](#serial)). |

If the bootloader finds no valid application it prints `No valid app load available.` and `Remaining in boot code`, and stays at its own `2000/>` prompt.

| Address range | Content |
| ------------- | ------- |
| `0x00000000`-`0x0007FFFF` | 512 KB SRAM: interrupt vectors, code, data, stack |
| `0x00080000`-`0x00FC0FFF` | unmapped |
| `0x00FC1000`-`0x00FC10FF` | UART |
| `0x01000000`-`0x01003FFF` | peripheral registers (EPON MAC, SerDes, SPI flash controller, I2C, ...) |

Notes:

- The SRAM is a single memory for code and data. The CPU reports no ICCM and no DCCM (both build registers read 0), and there is no MMU. Code in SRAM can be read back (`mem/rm`).
- The address `0x20000000` given by an earlier version of this page is only the base chosen in a disassembler. At run time the application is at `0x32000`: `runtime address = disassembler address - 0x20000000 + 0x32000`.
- An access to an unmapped address hangs the chip until a power cycle. Known cases: `0xFFF80000` and `0x01004000`.
- The CPU has a 4 KB instruction cache and a 4 KB data cache. The vendor bootloader turns the data cache off. There is no hardware multiplier, and the `rtie` instruction is not implemented.
- The flash is reached through an SPI controller at `0x010001F0` (FIFO commands, or a DMA engine that copies flash to SRAM). A single large DMA copy returned corrupted data. Copies in chunks of 4 KB or less are reliable.

| Clock / UART | Value |
| ------------ | ----- |
| Core clock at reset | 156.25 MHz |
| Core clock after the switch | 250 MHz, taken from a PLL of the UNI SerDes. Bits 15:14 of `0x0100000C` select the source (0 = reset clock, 2 = UNI SerDes PLL). |
| UART registers | base `0x00FC1010`: data `+0x0`, status/control `+0x4`, divisor low byte `+0x8`, divisor high byte `+0xC` |
| Divisor for 57600 baud | `0x02A5` at 156.25 MHz, `0x043C` at 250 MHz. Write `0xA4` to the status/control register to latch a new divisor. |
| UART interrupt | IRQ 5 |

The vendor firmware switches the core clock to the UNI SerDes PLL during start-up. A firmware that wants to keep the console must change the divisor at that moment.

## Serial

The serial port is easily accessible at TP5 and TP6 (3.3 V levels). A prompt is available without authentication, it is structured as a tree of directories. To navigate type the subdirectory name. To go back type `/` and hit enter (`..` goes up one level). To list available commands type `help` or `?`.

Boot log of an unmodified unit:

```console
TK2000 BOOT F3.27 Jan 10 2016 21:41:50  Chip: 4701 B2110816
Mode: Boot
.......starting App 2

TK2000 APP 3.29 Mar 12 2019 09:03:22  Chip: 4701 B2110816
Mode: App Normal
2000/>
```

### CLI Permission Levels

The CLI has three permission levels. The console starts at level 0. The **`pl`** command changes the level. It asks for no password and works from any level:

| Command      | Level | Effect                                    |
| ------------ | ----- | ----------------------------------------- |
| `pl reset`   | 0     | Default restricted access                 |
| `pl alpha`   | 1     | Adds `access/`, `lue/`, `mdio/`, `cust/` and more `fds/` and `mem/` commands |
| **`pl omega`** | **2** | **Shows all commands** |

`pl` prints nothing. The level is back to 0 after a reboot.

### Command tree

The trees below were read with `help` on application v3.2.9. A ⚠️ marks commands that write to flash, restart the ONU or can hang it. Each command is detailed in the [CLI command reference](#cli-command-reference) below.

::: details Level 0 (default)
```
- mac/
    - epon                  show EPON MAC address
    - user                  show UNI MAC address
- alm/
    - info                  show alarm list
    - gpio
- debug/
    - mcast                 show a debug flag
    - mpcp                  show a debug flag
    - nco                   show a debug flag
    - rstp                  show a debug flag
    - sysd                  show a debug flag
- epon/
    - eponmac               show EPON MAC address
    - usermac               show UNI MAC address
    - dom
    - ponspeed              PON speed mode
- fds/
    - erase                 erase the Nvs partition (⚠️)
- load/
    - info                  show firmware slot info
    - commit                swap the active and backup slots (⚠️)
    - setRecoveryPoint      (⚠️)
    - runRecoveryPoint      (⚠️)
    - rx                    receive firmware over UART (⚠️)
- mcast/
    - igmpinfo
    - igmpsources
- mem/
    - rf                    read the flash
- mpcp/
    - info                  MPCP registration state
    - failsafe
    - oltmac                show OLT MAC address
- pers/
    - read                  dump personality data
- serdes/
    - sdextlptest           (⚠️)
    - serdesTestInit
    - serdesRx
- stats/
    - clear
    - gather
    - epon                  EPON counters
    - fifo                  queue counters
    - lif
    - uni                   UNI port counters
    - xif
    - statsmode             show counter mode
- log/
    - show                  show event log
    - level
- sysd/
    - frmdmp
- clionly                   (⚠️)
- clr                       register access, see reg
- ints
- reg                       read or write a hardware register
- reset                     restart the ONU (⚠️)
- set                       register access, see reg
- echo
- sftver                    show firmware version
```
:::

::: details Level 1 (`pl alpha` — adds these)
```
- access/
    - read                  read from I2C, SPI or MDIO
    - write                 write to I2C, SPI or MDIO (⚠️)
- mdio/
    - read                  MDIO register read
    - readlst               MDIO register list
    - write                 MDIO register write
- lue/
    - print                 list classifier rules
    - lin/
    - bin/
    - pol/
- cust/
    - e
    - r
    - w
- fds/
    - info                  list FDS partitions and records
    - write                 write FDS record (⚠️)
    - read                  read FDS record
- mem/
    - rm                    read SRAM
    - wm                    write one byte to SRAM (⚠️)
    - wf                    (⚠️)
    - ef                    (⚠️)
```
:::

::: details Level 2 (`pl omega` — adds these)
```
- efuse                     dump the eFuse array
- efusebits                 read eFuse bits
- learn/
    - dump                  dump MAC learning table
    - flood
    - switch
    - max
    - apply
- gmc/
    - le
    - ld
- serdes/
    - sdp                   read a SerDes register
    - sdu                   read a SerDes register
    - clk                   hangs the ONU (⚠️)
    - dump                  dump SerDes registers
- debug/
    - fc                    show a debug flag
    - epon                  show a debug flag
    - learn                 show a debug flag
    - eap                   show a debug flag
- fifo/
    - queue                 dump queue configuration
- eae/
    - eap
    - mka
    - mtime
    - klen
- xau/
    - xcap
- xmc/
- fec/
    - auto
- fds/
    - append                append to an FDS record (⚠️)
    - export
    - copygroup             (⚠️)
- mem/
    - tf                    (⚠️)
- reglist                   dump a range of hardware registers
- regbits                   show the bits set in a hardware register
```
:::

### CLI command reference

The tables describe what each command printed on the console of a unit running application v3.2.9, unregistered unless stated. "Not exercised" means that the command appears in `help` but was never run, usually because it writes to flash. Its meaning is then unknown: do not guess it from its name.

#### System

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `sftver` | `sftver` | Prints `Software version :` (empty on v3.2.9) and `Dpoe OAM: Off`. The version is in the boot banner and in `load/info`. |
| `reset` | `reset` | **The ONU reboots.** |
| `clionly` | `clionly` | Not exercised. |
| `echo` | `echo [text]` | Not characterised. |
| `ints` | `ints` | Printed nothing on an idle unit. |
| `reg` | `reg <N> [value]` | `reg N` prints `NNNN:VVVVVVVV`, the 32-bit hardware register at `0x01000000 + 4*N`. Example: `reg 0x10` reads `0x01000040`. `reg N value` writes it. N at `0xF71` or above is ignored. **Do not read** `0x4B0`-`0x4EF`, `0x571`, `0x576` and `0x600`-`0x6FF`. |
| `set`, `clr` | `set <N>`, `clr <N>` | With one argument they print the same line as `reg`. The two-argument forms were not exercised. |
| `reglist` | `reglist <start> <count>` | Prints `count` lines `NNNN:VVVVVVVV` from register `start`. *(Level 2)* |
| `regbits` | `regbits <N>` | Prints the bits set in register N, for example ` [31]`. *(Level 2)* |

#### EPON / MAC

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `epon/eponmac`, `mac/epon` | `epon/eponmac` | Print `EPON  MAC: <12 hex digits>`. This is the MAC used for MPCP registration. |
| `epon/usermac`, `mac/user` | `epon/usermac` | Print `UNI  MAC: <12 hex digits>`. Identical to the EPON MAC on the unit examined. |
| `epon/dom` | `epon/dom <a> <b> <c>` | Without arguments it prints `Bad parameter, should add three parameters`. Not exercised with arguments. |
| `epon/ponspeed` | `epon/ponspeed <dnrate> <uprate> [ponport]` | Without arguments it prints its usage, not the current mode. `dnrate`: 0 = 1G, 1 = 2G, 2 = 10G. `uprate`: 0 = 1G, 1 = 10G. `ponport`: 0 = secondary PON, 1 = primary PON. Not exercised with arguments. |

#### MPCP

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `mpcp/info` | `mpcp/info` | Unregistered: `[[1,32]]` then `[]`. Registered on the OLT: `[[2,32]]` then `[1,32766]`. |
| `mpcp/oltmac` | `mpcp/oltmac` | Prints the OLT MAC address. `000000000000` = never registered. |
| `mpcp/failsafe` | `mpcp/failsafe [mode]` | Without arguments it printed `0`. |

#### Memory

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `mem/rf` | `mem/rf <offset> [count]` | Reads bytes from the SPI flash at `offset`. The printed address is the offset plus `0x80000`: `mem/rf 0 16` prints `00080000: 20 20 0f 80 00 00 01 50 ...`, the first bytes of the bootloader. It does not read SRAM or hardware registers. |
| `mem/rm` | `mem/rm <addr> <count>` | Reads SRAM. `mem/rm 0 32` shows the interrupt vectors. Use `reg` for hardware registers. **An unmapped address hangs the ONU until a power cycle.** *(Level 1)* |
| `mem/wm` | `mem/wm <addr> <value>` | Writes **one byte** to SRAM, not a word, and echoes the address and the byte. *(Level 1)* |
| `mem/wf`, `mem/ef`, `mem/tf` | | Not exercised. *(Level 1, `tf` Level 2)* |

#### Statistics

The `stats/` commands print nested arrays without labels. Most counters are not identified.

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `stats/epon` | `stats/epon` | Prints 6 global counters, then 32 numbered entries. Entries 0-15 hold two arrays of 18 and 15 counters, entries 16-31 one array of 14 counters. |
| `stats/uni` | `stats/uni` | Prints one port named `GMC` with two arrays of 31 and 18 counters. |
| `stats/lif` | `stats/lif` | Prints two arrays of 8 and 19 counters. |
| `stats/xif` | `stats/xif` | Prints two arrays of 16 and 7 counters. |
| `stats/fifo` | `stats/fifo` | Prints one line `[group, queue, [6 counters]]` per queue. |
| `stats/gather` | `stats/gather` | Printed `Gather 1` on the first call. |
| `stats/statsmode` | `stats/statsmode [mode]` | Without arguments it prints `statistic mode 0(Register(32bit))`. The mode gives the width and source of the counters. It does not tell whether they are populated. |

#### Firmware / Flash

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `load/info` | `load/info` | Show all firmware slots (Boot, App 0/1/2, Diag) with version, size, CRC, build timestamp, and pass/fail status. `pass` = valid CRC, `fail` = bad CRC or empty slot (0xFFFFFFFF). See output example below. |
| `load/rx` | `load/rx` | Enter raw binary firmware receive mode over UART. See [Firmware Flash Protocol](#firmware-flash-protocol). |
| `load/commit` | `load/commit` | **Swaps the active and the backup slot** in the boot-order record. It is a toggle, not "activate the image just received". Takes effect at the next `reset`. |
| `load/setRecoveryPoint`, `load/runRecoveryPoint` | | Not exercised. |

#### FDS (Flash Data Storage)

The FDS is a record store in flash. It has four partitions, `Nvs`, `Cust`, `Pers` and `MFT`. A record is addressed by a group number and a record number.

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `fds/erase` | `fds/erase` | **Erases the `Nvs` partition** (prints `Erasing Nvs`). `Nvs` holds what the OLT provisioned by OAM. The next boot prints `* Restored from factory settings`. |
| `fds/info` | `fds/info` | Prints the free space of each partition, then one line per record: group, record, partition, flash address, size. *(Level 1)* |
| `fds/read` | `fds/read [Part] <gId> <rId>` | Prints a record as a hex dump. `Part` is optional and not case sensitive. Example: `fds/read MFT 1 5`. *(Level 1)* |
| `fds/write` | `fds/write [Part] <gId> <rId> <b0> <b1> ...` | Writes a record. **Only the first 12 data bytes of a line are kept.** Write a longer record with one `fds/write` followed by `fds/append` lines of 12 bytes. Write every byte as `0x..`. *(Level 1)* |
| `fds/append` | `fds/append [Part] <gId> <rId> <b0> <b1> ...` | Appends bytes to a record. *(Level 2)* |
| `fds/export`, `fds/copygroup` | | Not exercised. *(Level 2)* |

#### Alarms / Debug

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `alm/info` | `alm/info` | Prints a list of numbered entries, most of them empty (`[23,[0]]`, `[24,[]]`, ...). The alarm names appear in `log/show`. |
| `alm/gpio` | `alm/gpio` | Prints a list of 34 numbered entries. Not interpreted. |
| `debug/<name>` | `debug/mpcp` | Each `debug/` command prints a debug flag, for example `Debug mpcp: 0`. This holds for `mcast`, `mpcp`, `nco`, `rstp`, `sysd` and, at level 2, `fc`, `epon`, `learn`, `eap`. |
| `log/show` | `log/show` | Prints the event log in two sections, `Crit:` (for example `OnuReset`) and `Warning:` (for example `UniLinkDown`, `PonPortLos`), with timestamps. Arguments are ignored. |
| `log/level` | `log/level <level>` | Without arguments it prints `Bad Parameters`. |

#### Multicast

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `mcast/igmpinfo`, `mcast/igmpsources` | | Printed nothing on an unregistered unit. |

#### Personality

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `pers/read` | `pers/read` | Dumps the personality data as hex (about 150 KB of text). The dump contains the MAC address of the unit: do not publish it as is. |

#### SerDes

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `serdes/sdextlptest` | | **Not passive.** It changes about twenty SerDes registers and does not restore them, on the live PON side too. In the vendor code it ends with a flash write. Do not run it on a unit in service. |
| `serdes/dump` | `serdes/dump` | Prints a `UNI` section and a `PON` section: registers `0x70`-`0x7D` (UNI) or `0x60`-`0x6D` (PON), then the per-lane TX and RX bytes and the PLL bytes. *(Level 2)* |
| `serdes/sdp`, `serdes/sdu` | `serdes/sdp <reg>` | Print one SerDes register byte. *(Level 2)* |
| `serdes/clk` | `serdes/clk <n>` | **Hangs the ONU** with 0 or 1. *(Level 2)* |

#### Hardware access (Level 1+)

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `access/read` | `access/read <type> <inst> <addr> <length>` | `type`: 4 = I2C, 5 = SPI, 6 = MDIO. `access/read 4 0 <addr> 16` reads the EEPROM of the PON transceiver (page A0h, instance 1 for page A2h). Read 16 bytes at most: a longer read hung the I2C controller. *(Level 1)* |
| `access/write` | `access/write <type> <inst> <addr> <byte 0> ...` | Not exercised. *(Level 1)* |
| `mdio/read` | `mdio/read <phy> <reg>` | Prints the register in hex. PHY 0 read `ffff`. *(Level 1)* |
| `mdio/readlst` | `mdio/readlst <phy> <start> <count>` | Prints one line `RRRR VVVV` per register. *(Level 1)* |
| `mdio/write` | `mdio/write <phy> <reg> <value>` | Not exercised. *(Level 1)* |
| `efuse` | `efuse` | Prints the 80-byte (640-bit) eFuse array. *(Level 2)* |
| `efusebits` | `efusebits <first bit> <count>` | Prints `UDR[first:count] = <decimal> = <hex>`. *(Level 2)* |

#### Other level 2 commands

| Command | Syntax | Description |
| ------- | ------ | ----------- |
| `eae/eap` | `eae/eap` | Prints `Authentication Information`, a mode (`DownstreamOnly`) and a state (`State AuthNormal`). |
| `eae/mka` | `eae/mka <link>` | Prints `Mka Information` for the link: `cpState`, `SAK`, `LatestKey`, `OldKey`. All zero and `Disabled` on an unregistered unit. |
| `eae/mtime` | `eae/mtime [hello period][life period]` | Usage text: `(0-disable, 1-254 seconds)`. Not exercised with arguments. |
| `eae/klen` | `eae/klen [1/0]` | Usage text: `(1-16bytes, 0-24bytes)`. Not exercised with arguments. |
| `fec/auto` | `fec/auto` | Printed `auto 10G fec:1`. |
| `learn/dump` | `learn/dump` | Prints the MAC learning settings and table (`local unswitched`, `DropUnknown`, empty table on an unregistered unit). |
| `fifo/queue` | `fifo/queue` | Prints the queues of each channel, one line per queue with the fields `P`, `S`, `E`, `Rd` and `Wr`. |

### `load/info` output

::: details Full `load/info` output (Boot, App 0/1/2, Diag)
```output
TK2000 APP 3.27 May 13 2016 02:48:05  Chip: 4701 B2110816
Mode: App Normal
EPON MAC: 0xXXXXXXXXXXXX

Executing: NA
2000 0001 v3.2.7 (Rel)
Size: 319044 CRC: 0x2FAF887F
Type: 02 Subtype 0C Flags 04
Stream: 112 Revision: 131152
Time: 2016-05-18 01:28:44Z

Boot: pass
2000 0000 v3.2.7 (NA)
Size: 42896 CRC: 0xC87371F8
Type: 01 Subtype 0C Flags 04
Stream: 114 Revision: 127457
Time: 2016-01-20 05:45:49Z

App 0: fail
FFFF 0000 vFF.FF.FFFF (NA)
Size: 4294967258 CRC: 0xFFFFFFFF
Type: FF Subtype FF Flags FF
Stream: 4294967295 Revision: 4294967295
Time: 65535-255-255 255:255:255Z

App 1: pass
2000 0001 v3.2.7 (Rel)
Size: 319044 CRC: 0x2FAF887F
Type: 02 Subtype 0C Flags 04
Stream: 112 Revision: 131152
Time: 2016-05-18 01:28:44Z

App 2: pass
2000 0001 v3.2.9 (Rel)
Size: 319240 CRC: 0x3FBE2A30
Type: 02 Subtype 0C Flags 04
Stream: 116 Revision: 167733
Time: 2019-03-13 01:47:37Z

Diag: pass
2000 0001 v3.2.7 (Rel)
Size: 319044 CRC: 0x2FAF887F
Type: 02 Subtype 0C Flags 04
Stream: 112 Revision: 131152
Time: 2016-05-18 01:28:44Z
```
:::

## Firmware Flash Protocol

The `load/rx` command accepts a firmware image over UART using a raw binary transfer (no XMODEM, no handshake):

1. Wait for the `2000/>` prompt
2. Send `load/rx\r`
3. ONU responds: `Begin binary transfer...`
4. Send the TKF image as raw binary at 57600 baud, in one go. Send nothing else: every byte received is taken as file content.
5. After a few seconds of silence the ONU responds `Transfer complete: N bytes received`, then `Upgrade OK` and `Erasing one file buffer`
6. Read the boot order with `pl omega` and `fds/read MFT 1 5`. Send `load/commit\r` only if the slot of the new image is not first.
7. Send `reset\r` to reboot

The firmware image must be wrapped in a TKF (Teknovus) container:

```
[header 39 bytes] [payload N bytes] [CRC32 4 bytes]
```

The trailing CRC32 covers the entire header+payload (standard IEEE 802.3 CRC, big-endian). It is the CRC printed by `load/info`. In the images found in flash, the header holds the payload length at offset 31 and the CRC32 of the payload alone at offset 35, both big-endian. There is no flow control and no error correction — the UART link must be reliable.

The boot-order record `fds/read MFT 1 5` holds four slot numbers: active, backup, file buffer, last booted. Slot 2 is App 0, 3 is App 1, 4 is App 2. A unit that boots App 2 reads `04 03 02 04`. `load/rx` erases one slot (`Erasing one file buffer`). `load/commit` only swaps the first two numbers, for example `03 04 02 03` becomes `04 03 02 04`. If the new image is already first, typing it after `load/rx` sends the next boot back to the old application.

The bootloader loads the payload at `0x32000` and jumps to its first byte.

::: warning
On a Free line, do not run the vendor application on a unit whose bootloader was replaced. The OLT pushes the vendor bootloader file as soon as the ONU appears, the application installs it (`Copying to Boot...`, `Upgrade OK`), and the custom bootloader is overwritten. See [Free/Iliad](/epon/free_iliad#firmware-updates-pushed-by-the-olt).
:::

## List of partitions

The flash memory (4 MB SPI) holds the bootloader, three application slots, a diagnostic slot and the FDS partitions. Each application section starts with a 39-byte TKF header and ends with its CRC.

| Section    | Start address    | End address      | Size           | Version |
| ---------- | ---------------- | ---------------- | -------------- | ------- |
| Bootloader | 0x000000         | 0x00A790         | 42 KB          | v3.27   |
| App 0      | 0x0A0027         | —                | —              | empty on this unit |
| App 1      | 0x120027         | 0x16DE6B         | 319 KB         | v3.2.7  |
| App 2      | 0x1A0027         | 0x1EDF2F         | 319 KB         | v3.2.9  |
| Diag       | 0x270027         | 0x2BDE6B         | 319 KB         | v3.2.7  |

(End address is non-inclusive)

The addresses above are those of the payload. The header of each slot sits just before it, at `0x0A0000`, `0x120000`, `0x1A0000` and `0x270000`. The three application slots are 512 kB (0x80000) apart. The bootloader has no header in front of it: its 39-byte record is at `0x00FFD9`, at the end of the first 64 KB.

The firmware reads the whole 4 MB through the SPI controller (the `MFT` and `Cust` records below are above 2 MB). The 512 kB spacing is not an addressing limit of the CPU.

On one unit, `fds/info` lists the FDS records at these flash addresses:

| FDS partition | Records seen at | Examples of content |
| ------------- | --------------- | ------------------- |
| `Nvs`  | `0x050000`-`0x069FFF` | values provisioned by the OLT |
| `Pers` | `0x080000`-`0x08CFFF` | personality, for example the UNI port mode (`Pers 6 0`) |
| `MFT`  | `0x240000`-`0x240FFF` | boot order (`MFT 1 5`), personality file name (`MFT 1 4`) |
| `Cust` | `0x2F0000`            | one record |

## Downstream encryption {#downstream-encryption-registers}

The Free OLT encrypts the downstream and runs the key exchange described on the [Free/Iliad network](/epon/free_iliad#downstream-encryption) page. These are the EPON MAC registers the receive (downstream-decrypt) path uses on the BCM55030, found by reverse engineering and confirmed on silicon:

| Register | Role |
| -------- | ---- |
| `0x01000C14`-`0x01000C30` | the 16-byte receive key is written here |
| `0x01000C10`, `0x01000C0C` | commit the key written above |
| `0x01000C74` | bit `n` = the key number currently in use for LLID index `n` |
| `0x01000C78` | bit `n` = LLID index `n` is received encrypted |

No key value is published. The encryption covers both user-port speeds (the index bit in `0x01000C78` was set at 1G and at 10G).

## 10G on the UNI (hardware modification) {#uni-10g}

An unmodified F-MDCONU3A runs its UNI at 1 Gb/s only. The SerDes channel supports both 1000BASE-X (1.25 GBd) and 10GBASE-R (10.3125 GBd), but the cable between the board and the SFP+ fingers does not pass 10G. With the cable replaced, the UNI links at 10G.

::: warning
This modification means soldering on the ONU board, and the connector that is removed also carries the board's 12 V supply. It has been done on a single unit. Do it at your own risk.
:::

### Why the original cable fails

The cable between the ONU board edge and the adapter board is made of two unshielded twisted pairs, one per direction, running side by side and crimped into a connector at each end. The connector on the ONU board also carries the 12 V supply.

At 10.3125 GBd the two pairs couple. The transmit pair leaks into the receive pair (crosstalk), so the 10G receiver of the ONU picks up its own transmit signal on top of the signal coming from the host, and the received stream is corrupted. With the far end of the cable left open, the receiver's framer reacts to the ONU's own transmission about 28 % of the time, and never with the transmitter switched off. Unplugging the adapter board changes nothing: the coupling is in the cable assembly.

1000BASE-X tolerates this coupling and runs without errors. 10GBASE-R does not: the link never comes up, in either direction, with the vendor firmware or with a custom one (same result on two units).

### Replacing the cable

Adapter board connector (`J2`), with the SFP finger each pin goes to:

| J2 pin | Signal | SFP pin | Direction |
| ------ | ------ | ------- | --------- |
| 1 | TD- | 19 | host to ONU |
| 2 | TD+ | 18 | host to ONU |
| 3 | ground | | |
| 4 | RD+ | 13 | ONU to host |
| 5 | RD- | 12 | ONU to host |
| 6 | RX_LOS | 8 | |

1. Remove the cable and its two connectors.
2. Replace them with two individually shielded pairs (for example taken from an HDMI cable), one pair per direction. Solder the pairs directly to the pads on the ONU board edge and to `J2`, and ground the drain wires at both ends.

With this cable, 10GBASE-R links in both directions with an Intel X520 and carries traffic. A small share of the received frames is still rejected: from 0.007 % to about 1 %, depending on how the wires are routed.

### Setting the port to 10GBASE-R

The vendor firmware does not detect the UNI rate. It reads it from the flash record `Pers 6 0`:

| Byte of `Pers 6 0` | Meaning | 1000BASE-X (factory) | 10GBASE-R |
| ------------------ | ------- | -------------------- | --------- |
| 1 | class of port 0 | `01` | `02` |
| 2 | mode of port 0 | `07` | `01` |

Write the record with `fds/write`, then `fds/append` (see the 12-byte limit above). With both bytes changed, the vendor firmware programs the 10G blocks of the chip. This is verified on the original cable only, where no link comes up: the 10G link over the new cable was obtained with a custom firmware that sets the port mode itself.

On the host side, an unmodified `ixgbe` driver rejects the adapter board's EEPROM, so the link was brought up with a patched driver. A rewritten EEPROM content is given under [EEPROM](#eeprom).

Not established:

- Whether the common-mode chokes `L20` and `L21`, in series on the pairs, have to be removed. On the modified unit they are replaced by wire bridges. That alone did not give a 10G link, and 10G with the chokes in place and a shielded cable is untested.
- The shares of the cable and of its connectors in the failure: they were replaced together.

# EEPROM

There is an SFP plug on the UNI side with an embedded EEPROM. It is a 24C02 (256 bytes, page A0h only) on the adapter board. It presents a transceiver identity to the host NIC. The BCM55030 has no I2C connection to it and the firmware never reads it. The PON transceiver in the cage has its own EEPROM (pages A0h and A2h), which the firmware does read.

The original content announces a nominal bit rate of 1000 MBd (byte 12 = `0a`) and no compliance code. An unmodified `ixgbe` driver rejects it. It can be rewritten as a 1 m passive direct-attach cable (done on the unit modified for 10G). Only these bytes change:

| Byte | Original | New | Meaning |
| ---- | -------- | --- | ------- |
| 2  | `00` | `21` | connector: copper pigtail |
| 8  | `00` | `04` | passive cable |
| 12 | `0a` | `67` | nominal bit rate 10300 MBd |
| 18 | `00` | `01` | copper length 1 m |
| 60 | `00` | `01` | SFF-8431 Appendix E compliant |
| 63 | | recomputed | checksum of bytes 0-62 |

`ethtool` on the X520 then decodes "Passive Cable", 10300 MBd, 1 m. Whether an unmodified `ixgbe` driver then accepts the board is not verified.

## EEPROM layout

`xx` = masked (serial number and the checksum that covers it).

::: details Adapter board 24C02 dump (A0h, 256 bytes)
```
00000000  03 04 00 00 00 00 00 00  00 00 00 00 0a 00 00 00  |................|
00000010  00 00 00 00 46 52 45 45  42 4f 58 00 00 00 00 00  |....FREEBOX.....|
00000020  00 00 00 00 00 8c 97 ea  46 2d 4d 44 43 4f 4e 55  |........F-MDCONU|
00000030  33 41 00 00 00 00 00 00  30 32 00 00 00 00 00 38  |3A......02.....8|
00000040  00 00 00 00 xx xx xx xx  xx xx xx xx xx xx xx xx  |....xxxxxxxxxxxx|
00000050  xx xx xx xx 32 30 30 36  30 39 30 30 00 00 00 xx  |xxxx20060900....|
00000060  xx xx xx xx xx xx xx xx  xx xx xx xx xx xx xx xx  |xxxxxxxxxxxxxxxx|
00000070  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000080  ff ff ff ff ff ff ff ff  ff ff ff ff ff ff ff ff  |................|
*
00000100  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
*
00000200
```
:::

# Tools

- [BCM55030 emulator](https://github.com/abeljouve/bcm55030-emulator): an open-source (AGPL-3.0) emulator of the BCM55030, written in Rust. It models the ARC700 core and the on-chip peripherals (UART, timers, SPI flash, I2C, eFuse, SerDes, EPON MAC, MPCP, DMA, ...) and boots a flash image entirely in software. It has a command-line version with the UART on stdin/stdout, a GUI with a disassembler and a peripheral inspector, and an embedded MCP server for scripting. It contains no firmware: you load your own flash dump. The analog and clock-domain behaviour of the SerDes is simplified.

# Miscellaneous Links

![](https://web.archive.org/web/20230609184811/https://xtech.nikkei.com/dm/article/NEWS/20110121/188932/Broadcom_4.jpg)

[^arc-isa]: *ARCompact Instruction Set Architecture Programmer's Reference* http://me.bios.io/images/d/dd/ARCompactISA_ProgrammersReference.pdf
