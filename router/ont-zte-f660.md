---
title: ZTE F660
has_children: false
parent: ZTE
redirect_from: /ont-zte-f660
pon: GPON
---

# Hardware Specifications

|                 |                                                                   |
| --------------- | ----------------------------------------------------------------- |
| Vendor/Brand    | ZTE                                                               |
| Model           | F660                                                              |
| ODM             | Unknown                                                           |
| CPU             | ZTE ZX279127@A9                                                   |
| CPU Clock       | 800MHz                                                            |
| Chipset         | [ZTE ZX279127EVB](/chipset-zte-zx279)                             |
| Flash           | 128 MB SPI-NAND (GigaDevice GD5F1GQ4UBYIG)                        |
| RAM             | 128 MB                                                            |
| System          | Linux 3.4.110, customized by ZTE                                  |
| 2.5GBaseT       | No                                                                |
| Ethernet        | 4x1G                                                              |
| Optics          | Unknown                                                           |
| IP address      | 192.168.1.1                                                       |
| Web Gui         | ✅ user `admin`, password is device MAC Address, or defined by ISP |
| SSH             | N/A                                                               |
| Telnet          | ✅ [^1]                                                            |
| Serial          | ✅ [^2]                                                            |
| Bootloader      | U-Boot 2013.04                                                    |
| Serial baud     | 115200                                                            |
| Serial encoding | 8-N-1                                                             |
| Form Factor     | ONT                                                               |

<OntDrawing name="zte-f660" />

# Wi-Fi

| Band    | Standard          | MIMO | Max PHY rate | Chipset |
| ------- | ----------------- | ---- | ------------ | ------- |
| 2.4 GHz | Wi-Fi 4 (802.11n) | 2x2  | 300 Mbps     |         |

Source: [ZTE](https://www.zte.com.cn/global/product_index/smart_home_en/ont/zxhn-f660/zxhn-f660.html).

<ImageFigure file="zte-f660/top.jpg" alt="A photo of the ZTE F660's outer bodyshell from the top-front angle. The two rear antennae, as well as the device's status lights, are visible.'" caption="F660 Top and Front Body View" />

# # Teardown

The ONT unit has a clamshell plastic body. To access the circuit board, you should unscrew the one screw at the bottom, then prise the top part of the clamshell from the rest of the body using a thin knife. Once this is done, to reattach the clamshell you can press it back into place, and it should snap back.

<ImageFigure file="zte-f660/left.jpg" alt="A photo of the ZTE F660's outer bodyshell from the left angle. There is a button that says 'WPS WIFI', and a small pinhole with a button in it, that says 'Reset'.'" caption="F660 Left Body View" />

<ImageFigure file="zte-f660/right.jpg" alt="A photo of the ZTE F660's outer bodyshell from the top-right angle. The two rear antennae, status lights, and right side of the device are visible." caption="F660 Right Body View" />

<ImageFigure file="zte-f660/back.jpg" alt="A photo of the ZTE F660's rear I/O panel. From left to right: a small groove labelled 'PON', which is where the fiber-optic cable must be routed. Right above it, the left-side rear antenna. To the right of the antenna, Four yellow-colored RJ45 Ethernet ports, which say 'LAN4', 'LAN3', 'LAN2', 'LAN1' from left to right. A gray-colored RJ45 ethernet port, which says 'Phone'. A black-coloured barreljack connector port, which says 'Power'. Then, a red bistable button, which says 'On/Off'. If the button is not pressed/down, it means the device is off. If the button is pressed down, it means the device is on. At the rightmost end, another antenna." caption="F660 Back I/O View" />

# # Serial Pin Header

## Layout:

From left to right:

- Unknown
  
  - From Multimeter measurement, I'm assuming this is Vcc at 3.3V. This is unnecessary anyway, as Serial Console I/O works fine without it connected. DO NOT plug this into your Serial Monitor (e.g your USB-TTL Adapter) because it may PERMANENTLY DAMAGE your entire board, rendering it bootlooping and nonfunctional. (I learned this the hard way.) 

- TX
  
  - This transmits serial console output. I know this is the TX pin, because when I turn power on, it shows a bunch of spikes on the waveform for a few seconds. This is actually the serial bootlog, in wave-form.

- RX 
  
  - This is where serial console input should be recieved. I guessed this, because it was in between the confirmed TX and GND pins.

- GND
  
  - I used multimeter continuity mode to find this: I connected one probe to the confirmed GND on the metal heatshield/cover over the part where the fiber-optic cable goes into, assuming that is a GND, then touched the other probe to each pin-hole, and whichever hole the multimeter beeps on in continuity mode, would be confirmed to be GND.

Serial Console settings are `115200n8`: 115200 baudrate, with 8 databits, 1 stop bit, typical for embedded devices like this.

## Investigatory method:

I used a pocket oscilloscope and a multimeter in continuity testing mode to test pins by turning the ONT on and off, observing which pins show which level or which output. As a GND, I used the metal heatshield/cover over the part where the fiber-optic cable goes into.

In my unit, the serial pins are actually holes, not a pin. The holes were filled in with solder, so I used a fine-tipped desolder machine to desolder them at 450deg celsius, and open the hole. Be careful not to short anything, or melt any components.

Once I opened the holes, I slid male-to-male Jumper wires into them to make it easy, then connected the corresponding wires to the GND, TX, and RX pins on my USB to TTL Serial Adapter, connected to my PC via. USB, then viewed via. `picocom`.

## List of software versions

- V7.1.10P10N1 (Hathway India) 

## List of partitions

### HW V3.0

| dev  | size       | erasesize | name    | **offset** |
| ---- | ---------- | --------- | ------- | ---------- |
| mtd0 | 0x01160000 | Untested  | rootfs0 | 0x01a20000 |
| mtd1 | 0x01180000 | Untested  | rootfs1 | 0x03a20000 |

# Dumping NAND Flash

It is possible to dump the NAND flash. I lost the dumper script and dumped firmware files, so I cannot do more research or publish my results currently, but I will update here if/when I recover them.

The total NAND flash size is 128MB, and dumping took 10hrs, 45 mins for me. The total size of the dumped firmware is about `105.1 MiB (110,257,028)`.

I followed the tutorial here, but adapted the Python NAND flash dumper script which is featured at the end: https://www.youtube.com/watch?v=NF28QHlAxTM

His code:

```python
import coloredlogs, logging
import serial
from pexpect import fdpexpect

logger = logging.getLogger(__name__)
coloredlogs.install(level='DEBUG')

serial_device = '/dev/ttyUSB0'

def parsepage(pagedata):
    data = b''
    for linenum in range(0,128):
        line = pagedata[linenum * 51 : linenum * 51 + 51]
        line = line.strip()
        line = line.replace(b' ', b'')
        data += bytes.fromhex(line.decode('ascii'))

    return(data)


logger.debug("Opening Serial " + serial_device)
ser = serial.Serial(serial_device, 115200)
if ser.name != serial_device :
    logger.critical("Unexpected: device " + ser.name + " != " + serial_device)
    os.exit()
else:
    logger.debug("Device open: " + ser.name)

reader = fdpexpect.fdspawn(ser)

logger.info("Waiting for router boot sequence... (power cycle whenever)")
reader.expect("Hit any key to stop autoboot:")
logger.debug("Stopping Autoboot")
reader.sendline("")
logger.debug("Waiting for uboot prompt")
reader.expect("=> ")
#reader.sendline("nand dump 800")
#reader.expect("Page 00000800 dump:\r\n\t")
#pagedata = reader.read(6527)

#nand dump asks for a page but actually wants offset of start of page
#page 0: 00000000
#page 1: 00000800 (2048 = 0x800)
#page 65535: 07fff800

with open("dump.bin", "wb") as fd:
    for pagenum in range(0,65536):
        page_offset = "{:08x}".format(pagenum * 2048) #gets offset of page, formats it in hex (no 0x) with leading zeroes
        logger.debug("Dumping page " + str(pagenum) + " (" + page_offset + ")")
        reader.sendline("nand dump " + page_offset)
        reader.expect("Page " + page_offset + " dump:\r\n\t")
        pagedata = reader.read(6527)
        fd.write(parsepage(pagedata))
```

Modify the code as you need.

The difference between this video and my case, was that my board also appends something called "OOB Info" to the end of the hexdump, which messes up the output formatting the Python script relies on. I pasted the video's Python script, and my ONT's `nand` command outputs into [Claude](https://claude.ai/), prompted it "modify the Python script for the given command output so I can dump NAND flash exactly", and the script it gave me worked perfectly. 

> NEVER BLINDLY use such code, and always check yourself, WITHOUT using an LLM, to make sure it only does read commands and writes/changes NOTHING on the ONT.

# # Logs, Command Outputs

## Boot Log

```output
Boot SPI NAND
13

U-Boot 2013.04 (Nov 25 2021 - 21:45:49)

CPU  : ZX279127@A9,800MHZ
Board: ZTE zx279127evb
I2C:   ready
DRAM:  128 MiB
com1
1_8000000,48000000
product_vid = 65
vid=65-F660
bootsel=3
NAND:  manuid=c8,d1

Manu ID: 0xc8, Chip ID: 0xd1 (GLGADEVICE SPI NAND GD5F1GQ4UBYIG  128MiB 3,3V)
128 MiB
<nand_read_skip_bad_,1217>!mtdpart=0x1,offset=0x0,mtdpartoffset=0x180000,mtdPartsize=0x80000,length=0x20000
In:    serial
Out:   serial
Err:   serial
Net:   addr 0x94000008 before value is f9ffffcf
addr 0x94000008 after value is ffffffcf
serdes init done
init phy first!
eth0

Hit 1 to upgrade software version
Hit any key to stop autoboot:  0 
addr=1a00000
addr=3a00000
select=0x0
search=0x2
<nand_read_skip_bad_,1217>!mtdpart=0x6,offset=0x0,mtdpartoffset=0x200000,mtdPartsize=0x400000,length=0x1000
tmp=0x00000001, value=1
select=0x1
search=0x2
search->result[1].entry=3a00140
<nand_read_skip_bad_,1217>!mtdpart=0x3,offset=0x0,mtdpartoffset=0x3a00000,mtdPartsize=0x2000000,length=0x11a0000

---mtdparts_init--current_mtd_partnum=1-
dev id: type = 2, num = 0, size = 0xffffffff, mtd_id = single part
part  : name = rootfs0, size = 0x01160000, offset = 0x01a20000
part  : name = rootfs1, size = 0x01180000, offset = 0x03a20000

--- jffs2_part_info: partition number 1 for device nand0 (single part)
jffs2_part_info:rootfs1,3a20000
### JFFS2 loading '0uImage' to 0x44000000
Scanning JFFS2 FS: .................. done.
### JFFS2 load complete: 2933090 bytes loaded to 0x44000000
<nand_read_skip_bad_,1217>!mtdpart=0x0,offset=0x0,mtdpartoffset=0x0,mtdPartsize=0x200000,length=0x80000
lseek=0x42047000
cmdline=U-Boot V7.1.10P10N1 20211125215647 
## Booting kernel from Legacy Image at 44000000 ...
Image Name:   Linux Kernel Image
Image Type:   ARM Linux Kernel Image (uncompressed)
Data Size:    2933026 Bytes = 2.8 MiB
Load Address: 40008000
Entry Point:  40008000
Verifying Checksum ... OK
Loading Kernel Image ... OK
OK
----------------------
|-->setup versioninfo tag...

Starting kernel ...

Uncompressing Linux... done, booting the kernel.
```

## Enable Serial Console, Access U-Boot Shell

I saw an entry point at the following lines in the boot log:

```output
Hit 1 to upgrade software version
Hit any key to stop autoboot:  0 
```

It counts down for 2 seconds and when it hits 0, it continues the boot. If I press anything (except `1`) before that, it shows a prompt, thus 

```console
Hit 1 to upgrade software version
Hit any key to stop autoboot:  0 
=> 
```

## Commands

I'm not an expert in embedded device hacking, so it's anyone's guess what these commands mean/imply, and I'm open to posting any clarifications, corrections, trivia, or info here.

### `help`

```console
=> help
?       - alias for 'help'
base    - print or set address offset
boot    - boot default, i.e., run 'bootcmd'
bootd   - boot default, i.e., run 'bootcmd'
bootk   - boot kernel
bootm   - boot application image from memory
bootz   - boot Linux zImage image from memory
cmp     - memory compare
coninfo - print console devices and information
cp      - memory copy
dhcp    - boot image via network using DHCP/TFTP protocol
downver - upgrade software downloaded from TFTP server
echo    - echo args to console
fdt     - flattened device tree utility commands
fsinfo  - print information about filesystems
fsload  - load binary file from a filesystem image
go      - start application at address 'addr'
gpiotest- gpiotest dir [num] [in/out]
gpiotest value [num] [1/0]
gpiotest gvalue [num]
help    - print command description/usage
i2c     - I2C sub-system
imxtract- extract a part of a multi-image
itest   - return true/false on integer compare
ls      - list files in a directory (default /)
md      - memory display
mii     - MII utility commands
mt      - memory test
mtddebug- mtddebug operate
mtest   - simple RAM read/write test
mw      - memory write (fill)
nand    - NAND sub-system
ping    - send ICMP ECHO_REQUEST to network host
printenv- print environment variables
reset   - Perform RESET of the CPU
run     - run commands in an environment variable
saveenv - save environment variables to persistent storage
setenv  - set environment variables
sleep   - delay execution for some time
tftp    - boot image via network using TFTP protocol
version - print monitor, compiler and linker version
watchdog- watchdog reset && disable
xmodem  - xmodem
=> 
```

### `coninfo`

```console
=> coninfo
List of available devices:
serial   80000003 SIO stdin stdout stderr 
zte_serial 00000003 .IO 
```

### `printenv`

```console
=> printenv
baudrate=115200
bootcmd=setenv bootargs console=$(console) root=/dev/mtdblock9 ro rootfstype=jffs2  mem=$(memsize);bootm 0x44000000;
bootdelay=2
bootfile=uboot.bin
console=ttyS0,115200n8
env_na==@@;
env_pa==@@;
ethact=eth0
ethaddr=00:41:71:00:00:50
filesize=2cc162
fullfile=upgrade.bin
gatewayip=192.168.1.1
hostname=unknown
ipaddr=192.168.1.1
linuzfile=vmlinuz.bin
loadaddr=0x42000000
memsize=128M
netmask=255.255.255.0
netretry=5
serverip=192.168.1.100
stderr=serial
stdin=serial
stdout=serial
versioninfo=U-Boot V7.1.10P10N1 20211125215647 0x3a00000 0x1 0x83 0x8f

Environment size: 616/131068 bytes
```

### `ls`

```console
=> ls     
addr=1a00000
addr=3a00000

---mtdparts_init--current_mtd_partnum=0-
dev id: type = 2, num = 0, size = 0xffffffff, mtd_id = single part
part  : name = rootfs0, size = 0x01160000, offset = 0x01a20000
part  : name = rootfs1, size = 0x01180000, offset = 0x03a20000

--- jffs2_part_info: partition number 0 for device nand0 (single part)
jffs2_part_info:rootfs0,1a20000
rootfs0,1a20000
Scanning JFFS2 FS: .................. done.
-rw-r--r--  2912250 Thu Sep 24 09:29:06 2020 0uImage
drwxr-xr-x        0 Thu Sep 24 09:29:06 2020 bin
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 dev
drwxr-xr-x        0 Thu Sep 24 09:27:17 2020 etc
drwxr-xr-x        0 Thu Sep 24 09:25:09 2020 home
-rwxr-xr-x       66 Thu Sep 24 09:16:08 2020 init
drwxr-xr-x        0 Thu Sep 24 09:29:06 2020 kmodule
drwxr-xr-x        0 Thu Sep 24 09:29:06 2020 lib
lrwxrwxrwx       12 Thu Sep 24 09:22:02 2020 linuxrc -> /bin/busybox
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 mnt
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 proc
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 root
drwxr-xr-x        0 Thu Sep 24 09:29:06 2020 sbin
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 sys
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 tagparam
lrwxrwxrwx        7 Thu Sep 24 09:16:08 2020 temp -> var/tmp
lrwxrwxrwx        7 Thu Sep 24 09:16:08 2020 tmp -> var/tmp
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 userconfig
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 usr
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 var
drwxr-xr-x        0 Thu Sep 24 09:16:08 2020 wlan
```

Interesting trivia: at the `Scanning JFFS2 FS:` part, it waited some time (hence the dots, which presumably represented "scanning progress") then showed the output. This makes it seem like it's not a typical `ls` command from [`busybox`](https://busybox.net/).

### `fsinfo`

```console
=> fsinfo

---mtdparts_init--current_mtd_partnum=0-

--- jffs2_part_info: partition number 0 for device nand0 (single part)
jffs2_part_info:rootfs0,1a20000
### filesystem type is JFFS2
Compression: NONE
    frag count: 1574
    compressed sum: 3186690
    uncompressed sum: 3186690
Compression: ZERO
    frag count: 0
    compressed sum: 0
    uncompressed sum: 0
Compression: RTIME
    frag count: 2
    compressed sum: 16
    uncompressed sum: 54
Compression: RUBINMIPS
    frag count: 0
    compressed sum: 0
    uncompressed sum: 0
Compression: COPY
    frag count: 0
    compressed sum: 0
    uncompressed sum: 0
Compression: DYNRUBIN
    frag count: 0
    compressed sum: 0
    uncompressed sum: 0
Compression: ZLIB
    frag count: 8093
    compressed sum: 14221354
    uncompressed sum: 30241871
```

### `nand info`

```console
=> nand info   

Device 0: nand0, sector size 128 KiB
Page size      2048 b
OOB size         64 b
Erase size   131072 b
```

### `version`

```console
=> version  

U-Boot 2013.04 (Nov 25 2021 - 21:45:49)
arm-buildroot-linux-uclibcgnueabi-gcc (Buildroot 2013.02) 4.7.2
GNU ld (GNU Binutils) 2.23.1
```

### `cmp`

Interesting method to crash the system, which scared me when I was investigating this at 4 in the morning.

```console
=> cmp 
cmp - memory compare

Usage:
cmp [.b, .w, .l] addr1 addr2 count
```

If you try to compare two random bytes, in memory, the system immediately reboots. I assume it might be because accessing those two memory addresses was not allowed by the processor's security/mode restrictions? I look up that keyword, "prefetch abort", and Stack Overflow tells me it's a common crash on ARM processors (which this is). Apparently I just triggered a buffer overflow (by accessing memory I wasn't supposed to using `cmp`?)

What I find cool is that this crash seems to dump all the registers and CPU flags to console. This might come in handy later, though I still don't know how to use it for anything.

```console
=> cmp 30 29 1


U-Boot 2013.04 (Nov 25 2021 - 21:45:49)

CPU  : ZX279127@A9,800MHZ
Board: ZTE zx279127evb
I2C:   ready
DRAM:  128 MiB
prefetch abort
pc : [<3eff4c90>]          lr : [<48049dbc>]
sp : 47563f30  ip : 47563fe0     fp : 47563bf3
r10: 55555555  r9 : 00000000     r8 : 47563f40
r7 : 55555555  r6 : 47fa4000     r5 : 55555555  r4 : 55555555
r3 : 00000000  r2 : 00000000     r1 : 0020a000  r0 : 47fa4000
Flags: nZCv  IRQs off  FIQs off  Mode SVC_32
Resetting CPU ...

resetting ...

Boot SPI NAND
13

U-Boot 2013.04 (Nov 25 2021 - 21:45:49)

CPU  : ZX279127@A9,800MHZ
Board: ZTE zx279127evb
I2C:   ready
DRAM:  128 MiB
com1
1_8000000,48000000
product_vid = 65
vid=65-F660
bootsel=3
NAND:  manuid=c8,d1

Manu ID: 0xc8, Chip ID: 0xd1 (GLGADEVICE SPI NAND GD5F1GQ4UBYIG  128MiB 3,3V)
128 MiB
<nand_read_skip_bad_,1217>!mtdpart=0x1,offset=0x0,mtdpartoffset=0x180000,mtdPartsize=0x80000,length=0x20000
In:    serial
Out:   serial
Err:   serial
Net:   addr 0x94000008 before value is f9ffffcf
addr 0x94000008 after value is ffffffcf
serdes init done
init phy first!
eth0

Hit 1 to upgrade software version
Hit any key to stop autoboot:  0 
=> 
```

### `i2c`

I am not sure what i2c devices are connected to the ONT, but I assume it might be the two radio antennae.

```console
=> i2c
i2c - I2C sub-system

Usage:
i2c crc32 chip address[.0, .1, .2] count - compute CRC32 checksum
i2c loop chip address[.0, .1, .2] [# of objects] - looping read of device
i2c md chip address[.0, .1, .2] [# of objects] - read from I2C device
i2c mm chip address[.0, .1, .2] - write to I2C device (auto-incrementing)
i2c mw chip address[.0, .1, .2] value [count] - write to I2C device (fill)
i2c nm chip address[.0, .1, .2] - write to I2C device (constant address)
i2c probe [address] - test for and show device(s) on the I2C bus
i2c read chip address[.0, .1, .2] length memaddress - read to memory 
i2c write memaddress chip address[.0, .1, .2] length - write memory to i2c
i2c reset - re-init the I2C Controller
i2c speed [speed] - show or set I2C bus speed
```

I found the below functionality by complete accident: you can search for a whole range of device IDs, up to 128 on this device.

```console
=> i2c probe
Valid chip addresses:zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
50 51zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
zx_i2c_wait I2C_ERROR_DEVICE occur 
```

Two device IDs, `50` and `51` seem to exist. Verifying with the below command, this is true.

```console
=> i2c probe 50
Valid chip addresses: 50
=> i2c probe 51
Valid chip addresses: 51
=> i2c probe 52
Valid chip addresses:zx_i2c_wait I2C_ERROR_DEVICE occur
```

# Other uninvestigated things

I have not been able to investigate or confirm any exploits, jailbreak paths/methods, vulnerabilities, or hidden functionalities, options, and files, nor have found any way to permanently enable `telnet`, `ssh`, nor to modify/access any superuser accounts/credentials. Deeper investigation is needed on everything if the research is to be useful for power users.

I have seen what looks like a public key and username, the default SSID of the ONT's default-included Wi-Fi network, as well as Linux Kernel and Compiler details:

```console
$ strings decompressed.bin | grep -a "Linux version"
Linux version 3.4.110 (root@19638b498751) (gcc version 4.7.2 (Buildroot 2013.02) ) #96 Thu Nov 25 21:50:05 CST 2021
Linux version 3.4.110 (hanwen@localhost.localdomain) (gcc version 4.7.2 (Buildroot 2013.02) ) #107 SMP Thu Apr 20 14:33:52 CST 2017
Linux version 3.4.110 (hanwen@localhost.localdomain) (gcc version 4.7.2 (Buildroot 2013.02) ) #105 SMP Thu Apr 20 14:17:16 CST 201
```

You may use `file`, `binwalk -e`, `strings`, and `grep` utilities to traverse the flash dump for things you are interested in, and do not assume that I've correctly interpreted what I've shared here, or that what is shared here is the entire content of this device's memory/functionality.

# Gallery

<ImageFigure file="zte-f660/under_diagram.jpg" alt="A photo of the ZTE F660's underbody view, facing the camera above it. The antennae are at the top but appear cut off, implying that the device is face-down on the floor and the I/O port is facing forwards. The fiber-optic cable's port is labelled 'PON'. Above it is a sticker with the following information: ZTE Brand Logo, the device's MAC Address marked 'MAC', the device's serial number marked 'GPON SN', another unknown serial number marked 'D-SN', the device's default SSID labelled 'SSID1', and that SSID's default password, labelled 'WPA/WPA2-PSK'. The information is censored for anonymity. The device's date is marked October 2019, it's product type is called 'GPON ONT', the model number is 'ZXHN F660', and its' power rating is 12 Volts, 1 Ampere. There is a 'Wi-Fi Certified' sticker, a sticker of a yellow colored triangle with a thin black colored border and a black colored star/flash in the middle, and a yellow-colored rectangle sticker that says 'CLASS 1 LASER PRODUCT'. Below that, is a sticker which says 'EN'. There are totally two screws inside their screwholes." caption="F660 Bottom Body View" />

# Miscellaneous Links

I used these links and they worked, but try them on your own to verify.

- [ZTE ONU Telnet Enabler](https://github.com/stich86/zteOnu)
- https://github.com/mkst/zte-config-utility
- https://reverseengineering.stackexchange.com/a/31852
- https://reverseengineering.stackexchange.com/questions/33339/how-to-decrypt-zte-f670-routers-encrypted-config-bin-with-payload-type-5-with-t?rq=1

---

[^1]: Credentials are randomly generated by ZTE ONU Telnet Enabler, they are not persistent and will change at reboot.
[^2]: Serial console output is enabled by default, and the serial console input may be enabled by sending a character at the timed prompt during bootup.
