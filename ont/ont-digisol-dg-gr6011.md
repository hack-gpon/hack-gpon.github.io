---
title: Digisol DG-GR6011
has_children: false
parent: Digisol
alias: V-SOL HG322G
sdk: Realtek MSDK 4.8
kernel: 4.4.140
pon: GPON, EPON
epon: 1/1
---

# Hardware Specifications

|                 |                                                                         |
| --------------- | ----------------------------------------------------------------------- |
| Vendor/Brand    | Digisol                                                                 |
| Model           | DG-GR6011                                                               |
| ODM             | V-SOL, board of the HG322G                                              |
| PCB             | `M12.210005`                                                            |
| Chipset         | [Realtek RTL9603CVD](/chipset-realtek-rtl960x#rtl9603cvd), marked RTL9601D |
| CPU             | MIPS interAptiv V2.0, 1 core with 2 VPEs, big endian                    |
| CPU Clock       | 1050 MHz (697.95 BogoMIPS for each VPE)                                 |
| Flash           | 16 MB SPI NOR, Fudan FM25Q128A                                          |
| RAM             | 64 MB DDR2, inside the SoC package                                      |
| Laser driver    | Semtech GN25L95                                                         |
| Bootloader      | Bismarck 3.5 preloader, U-Boot 2011.12 (prompt `9603CVD#`)              |
| System          | Linux 4.4.140 (GCC Realtek MSDK-4.8.5p1)                                |
| PON             | GPON and EPON                                                           |
| 2.5GBaseT       | No                                                                      |
| Ethernet ports  | 1x 10/100/1000 RJ45                                                     |
| POTS ports      | 1x RJ11 (FXS)                                                           |
| Optics          | SC/UPC                                                                  |
| IP address      | 192.168.3.1                                                             |
| Web Gui         | ✅ user `admin`                                                          |
| Telnet          | ✅ to enable from the Web GUI, see below                                 |
| Serial          | ✅ 4-pin header `XS3`, 3.3 V                                             |
| Serial baud     | 115200                                                                  |
| Serial encoding | 8-N-1                                                                   |
| Power           | 12 V DC                                                                 |
| Form Factor     | ONT                                                                     |

The DG-GR6011 is a router ONT with a Gigabit LAN port and a phone port, without Wi-Fi, sold in India. The hardware data come from a unit opened and read on the serial console[^gr6011-openwrt], the commands from the guides of ankurpandeyvns[^gr6011-guide][^gr6011-bridge].

::: info Note
The guides call the chipset "RTK9607C", and the device tree of the stock firmware says `rtk,9607c` too: it is the name of the Realtek platform. The chip is another one: it reads chip ID `0x96032000`, has one core and no GIC, so a firmware for the [RTL9607C](/chipset-realtek-rtl960x#rtl9607c) does not run on it.
:::

## List of software versions

- V1.0.00-231212
- V1.0.00-240813
- V1.1.00-250121

## List of partitions

| dev  | offset     | size     | name     | content                                                              |
| ---- | ---------- | -------- | -------- | -------------------------------------------------------------------- |
| mtd0 | `0x000000` | 160 KiB  | `boot`   | Preloader and U-Boot                                                 |
| mtd1 | `0x028000` | 8 KiB    | `env`    | U-Boot environment                                                   |
| mtd2 | `0x02a000` | 8 KiB    | `env2`   | U-Boot environment, second copy                                      |
| mtd3 | `0x02c000` | 848 KiB  | `config` | JFFS2, mounted on `/var/config`: settings, MAC address, laser calibration |
| mtd4 | `0x100000` | 2560 KiB | `k0`     | Kernel                                                               |
| mtd5 | `0x380000` | 6 MiB    | `r0`     | First root filesystem (SquashFS)                                     |
| mtd6 | `0x980000` | 6 MiB    | `r1`     | Second root filesystem (SquashFS)                                    |
| mtd7 | `0xf80000` | 512 KiB  | `opt3`   | SquashFS, mounted on `/custconf`: default settings of the brand      |

There are two root filesystems but only one kernel. The laser calibration is the file `/var/config/rtkbosa_k.bin`: it is different on each unit, so save `mtd3` before writing the flash.

## LEDs and buttons

| Function     | GPIO            | Active |
| ------------ | --------------- | ------ |
| Power        | bank 1, pin 3   | low    |
| Internet     | bank 1, pin 7   | low    |
| LAN          | bank 0, pin 12  | -      |
| Reset button | bank 1, pin 5   | low    |
| Laser off (TX disable) | bank 0, pin 2 | high |

The LAN port is the port 3 of the internal switch, with the PHY inside the SoC.

# Shell access

1. In the Web GUI open `Security` > `Login Privilege` (`Remote Access` on some versions) and enable Telnet on the LAN.
2. Log in with Telnet on `192.168.3.1`: the prompt `>` is a limited command line.
3. Run `enterlinuxshell` to get a root shell.

```
telnet 192.168.3.1
> enterlinuxshell
#
```

Useful commands of the limited command line:

| Command                                          | Use                                            |
| ------------------------------------------------ | ---------------------------------------------- |
| `show deviceinfo`                                | Versions, PON vendor ID and serial number      |
| `show status`, `show wan`, `show lan`, `show tr069` | Status and settings                         |
| `config remoteaccess telnet lan allow wan deny`  | Telnet only from the LAN                       |
| `config save`                                    | Save the settings                              |
| `backup tftp <server> <file>`                    | Backup of the settings (`restore tftp` to restore it) |

# GPON/OMCI settings

From the root shell. Write down the original values first; all the changes need a reboot.

## Getting/Setting ONU GPON Serial Number

```sh
flash get PON_VENDOR_ID
flash get GPON_SN
flash set PON_VENDOR_ID VEND
flash set GPON_SN VEND1234ABCD
reboot
```

## Getting/Setting ONU GPON PLOAM password

```sh
flash get GPON_PLOAM_PASSWD
flash set GPON_PLOAM_PASSWD 0123456789AB
```

## Getting the OMCI hardware version and the equipment ID

```sh
flash get HW_HWVER
flash get GPON_ONU_MODEL
```

## Getting/Setting the PON mode

`PON_MODE` is `1` for GPON and `2` for EPON.

```sh
mib get PON_MODE
```

## Backup of the settings

```sh
flash all cs > /tmp/settings.txt
```

`flash default cs` restores the default settings and keeps the hardware ones, such as the calibration.

## Checking the provisioning of the OLT

```sh
omcicli get devmode       # bridge or router
omcicli dump conn         # GEM ports and VLAN rules
omcicli dump srvflow      # service flows
cat /proc/rtk_smuxdev/interface
```

# Bridge mode

When the OLT configures the ONT as a router, the bridge mode of the Web GUI does not always work: on Airtel (India, IPoE on VLAN 100) it was limited to about 100 Mbps with the VLAN tag and did not connect without it. On the same line a bridge made by hand reached 740-820 Mbps in download and 250-470 Mbps in upload[^gr6011-bridge].

This OLT accepts only the MAC address of the ONT, so `ebtables` replaces the MAC address of the router with it, and back:

```
Router --> br0 --> source MAC: router -> ONT --> nas0_0 --> OLT
Router <-- br0 <-- destination MAC: ONT -> router <-- nas0_0 <-- OLT
```

## Trying it

Start from the router mode with a working connection, and read:

```sh
ifconfig nas0_0                 # MAC address of the ONT and public IP
route -n | grep nas0_0          # gateway
arp -n                          # MAC address of the gateway and of the router
```

Then, on the ONT:

```sh
sleep 480 && reboot &           # goes back to normal after 8 minutes

echo 1 > /proc/fc/ctrl/flow_flush
iptables -t nat -F
ifconfig nas0_0 0.0.0.0
brctl addif br0 nas0_0

ebtables -t nat -A PREROUTING -i nas0_0 -d <ONT_MAC> -j dnat --to-destination <ROUTER_MAC>
ebtables -t nat -A POSTROUTING -o nas0_0 -j snat --to-source <ONT_MAC> --snat-arp
ebtables -F portmapping
```

The last command is needed because the ONT adds rules that drop the traffic when `nas0_0` enters the bridge. On the router, set the public IP on the WAN, the same gateway and a static ARP entry for it:

```sh
ip addr add <PUBLIC_IP>/24 dev <WAN>
ip neigh replace <GATEWAY_IP> lladdr <GATEWAY_MAC> dev <WAN> nud permanent
ip route replace default via <GATEWAY_IP> dev <WAN> src <PUBLIC_IP>
```

Nothing is written in the flash: a reboot goes back to the router mode.

## Keeping it after a reboot

The root filesystem is read-only, but the ONT runs `/var/config/run_customized_sdk.sh` at each boot, from the writable partition. It runs before the OMCI daemon and the process manager (`/bin/systemd`), which sets the interfaces again about 30 seconds later: the script has to wait for the public IP on `nas0_0` and for the Web GUI (`boa`) before making the bridge, then check that `nas0_0` is still in `br0` and that the `portmapping` rules are still empty. The guide has the complete scripts, with the DHCP renewal too[^gr6011-bridge].

The firmware has no `wget`, `curl` or `scp`; to copy a file use `nc`:

```sh
# on the ONT
nc -l -p 9999 > /var/config/run_customized_sdk.sh
# on the PC
nc -w 3 192.168.3.1 9999 < run_customized_sdk.sh
```

::: warning
`/var/config` also holds the laser calibration and the factory settings: do not delete the other files.
:::

[^gr6011-guide]: *Digisol DG-GR6011 Guide*, ankurpandeyvns https://gist.github.com/ankurpandeyvns/7b457fd238ee40c073e982de5e4fca6e
[^gr6011-bridge]: *Digisol DG-GR6011 GPON ONT: Bridge Mode for Airtel IPoE (Static IP)*, ankurpandeyvns https://gist.github.com/ankurpandeyvns/f43365027210dd98651c88774fb182ba
[^gr6011-openwrt]: *Live-Silicon Verified Hardware Facts*, Mr-T-443/digisol-gr6011-openwrt at 832b477 https://github.com/Mr-T-443/digisol-gr6011-openwrt/blob/832b477093a64e3462b0a62eb793e0abf467fde3/docs/analysis/04-live-silicon-facts.md
