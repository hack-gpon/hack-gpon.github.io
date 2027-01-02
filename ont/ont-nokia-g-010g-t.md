---
title: Nokia G-010G-T
has_children: false
parent: Nokia
alias: CIG G-97CP/G-97CU
sdk: Realtek Luna SDK 1.9
kernel: 2.6.30.9
---

# Hardware Specifications

|                  |                                                                                |
| ---------------- | ------------------------------------------------------------------------------ |
| Vendor/Brand     | Nokia                                                                          |
| Model            | G-010G-T                                                                       |
| ODM              | CIG                                                                            |
| ODM Product Code | [G-97CP](/ont-cig-g-97cp)                                                      |
| Chipset          | [Realtek RTL9601D](/chipset-realtek-rtl960x)                                   |
| Flash            | 16MB                                                                           |
| RAM              | 32MB                                                                           |
| System           | Linux 2.6.30.9 (Luna SDK 1.9.0)                                                         |
| 2.5GBaseT        | Yes                                                                            |
| Optics           | SC/APC                                                                         |
| IP address       | 192.168.100.1  (after a factory reset the ONT uses 10.89.42.157/16)            |
| Web Gui          | ✅ user `admin`, password `1234`                                               |
| SSH              | Can be enabled, locked down by iptables rule                                   |
| Telnet           | ✅ user `ONTUSER`, password `1234`, but has access to GponSLID and not GponCLI |
| Serial           | ✅                                                                             |
| Serial baud      | 115200                                                                         |
| Serial encoding  | 8-N-1                                                                          |
| Form Factor      | ONT                                                                            |

<NokiaName name="G-010G-T" />

<OntDrawing name="nokia-g-010g-t" />

<ImageFigure file="q-010g-t_front.jpg" alt="Nokia G-010G-T Front" caption="Nokia G-010G-T Front" />
<ImageFigure file="q-010g-t_back.jpg" alt="Nokia G-010G-T Back" caption="Nokia G-010G-T Back" />
<ImageFigure file="q-010g-t_ports.jpg" alt="Nokia G-010G-T Ports" caption="Nokia G-010G-T Ports" />
<ImageFigure file="q-010g-t_internal_up.jpg" alt="Nokia G-010G-T Internal Up" caption="Nokia G-010G-T Internal Up" />
<ImageFigure file="q-010g-t_internal_down.jpg" alt="Nokia G-010G-T Internal Down" caption="Nokia G-010G-T Internal Down" />
<ImageFigure file="q-010g-t_flash.jpg" alt="Nokia G-010G-T Winbond 25Q128 Flash memory" caption="Nokia G-010G-T Winbond 25Q128 Flash memory" />
<ImageFigure file="q-010g-t_laser_driver.jpg" alt="Nokia G-010G-T Semtech GN25L95 Laser Driver" caption="Nokia G-010G-T Semtech GN25L95 Laser Driver" />
<ImageFigure file="q-010g-t_rtl8221b.jpg" alt="Nokia G-010G-T Realtek RTL8221B" caption="Nokia G-010G-T Realtek RTL8221B" />
<ImageFigure file="q-010g-t_rtl9601d.jpg" alt="Nokia G-010G-T Realtek RTL9601D" caption="Nokia G-010G-T Realtek RTL9601D" />

## List of software versions
- 3FE49717AOCK12 
- 3FE49717AOCK49 
- 3FE49717AOCK87 (Fiberhost / INEA, Poland): web page, SSH and Telnet do not answer, and the known passwords do not open the Linux shell from the serial port[^aock87]

## List of partitions

| dev  | size     | erasesize | name     | format                                          |
| ---- | -------- | --------- | -------- | ----------------------------------------------- |
| mtd0 | 00040000 | 00001000  | "Boot"   | Binary                                          |
| mtd1 | 00002000 | 00001000  | "Config" | [jffs2](https://en.wikipedia.org/wiki/JFFS2)    |
| mtd2 | 00002000 | 00001000  | "ImageA" | [cramfs](https://en.wikipedia.org/wiki/Cramfs)  |
| mtd3 | 0003c000 | 00001000  | "ImageB" | [cramfs](https://en.wikipedia.org/wiki/Cramfs)  |

## Kernel command line arguments
```
console=ttyS0,115200  
root=/dev/mtdblock3 
mtdparts=sflash:512K@0x0(Boot),0x180000@0x80000(Config),7M@0x200000(ImageA),7M@0x900000(ImageB) 
rootfstype=cramfs 
hasEeprom=0 
5srst=0 
eqvid=3FE49715ADAA01 
uboot_version=V3.9.08 
major=f4 
minor=1
```

Note: When **Reset** button is held for over 5 seconds then parameter `5srst=0` is changed to `1`.

## Serial

The ONT has a TTL 3.3v UART console (configured as 115200 8-N-1) that can be accessed from the top surface. To accept TX line commands, the GND of the TTL adapter should be attached to the ONT's shield:

<ImageFigure file="q-010g-t_ttl.jpg" alt="Nokia G-010G-T TTL" caption="Nokia G-010G-T TTL" />

::: warning Note
Some USB TTL adapters label TX and RX pins the other way around: try to swap them if the connection doesn't work.
:::

<!--@partial: ./_partials/ont-realtek-rtl960x-cig-g97cp-architecture.md-->

<!--@partial: ./_partials/ont-nokia-use.md
username: "ONTUSER"
-->

<!--@partial: ./_partials/ont-nokia-useful-command.md-->

## Notes for Openreach ONT

Serial speed is 9600 8n1.  Serial is iactive until the reset button is held down for ~30 seconds, then it'll break into the ONT> command line.
There is no running webserver.  Telnet and Dropbear are running (if you disable the firewall) but no login is configured, so not useful. 

# Miscellaneous Links
- [MIB file parser](https://github.com/nanomad/nokia-ont-mib-parser) for NOKIA's GPON ONTs (*helps you parsing the .mib file located in `/mnt/rwdir`*)
- [ispreview.co.uk](https://www.ispreview.co.uk/index.php/2022/09/pictured-openreachs-future-2-5gbps-ont-for-fttp-broadband.html)

[^aock87]: *Nokia G-010G-T: firmware 3FE49717AOCK87*, issue 513 https://github.com/hack-gpon/hack-gpon.github.io/issues/513
