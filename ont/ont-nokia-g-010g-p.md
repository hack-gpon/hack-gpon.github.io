---
title: Nokia G-010G-P
has_children: false
parent: Nokia
alias: CIG G-97C1/CIG G-97CU
kernel: 2.6.30.9
sdk: Realtek Luna SDK 1.9
---

# Hardware Specifications

|                  |                                                                     |
| ---------------- | ------------------------------------------------------------------- |
| Vendor/Brand     | Nokia                                                               |
| Model            | G-010G-P                                                            |
| ODM              | CIG                                                                 |
| ODM Product Code | G-97C1                                                              |
| Chipset          | [Realtek RTL9601B](/chipset-realtek-rtl960x)                        |
| Flash            |                                                                     |
| RAM              |                                                                     |
| System           | Linux 2.6.30.9 (Luna SDK 1.9.0)                                                                |
| 2.5GBaseT        | No                                                                  |
| Optics           | SC/APC                                                              |
| IP address       | 192.168.100.1  (after a factory reset the ONT uses 10.89.42.157/16) |
| Web Gui          | ✅ user `admin`, password `1234`                                    |
| SSH              |                                                                     |
| Telnet           | ✅ user `root`, password `huigu309`                                 |
| Serial           | ✅                                                                  |
| Serial baud      | 115200                                                              |
| Serial encoding  | 8-N-1                                                               |
| Form Factor      | ONT                                                                 |

<NokiaName name="G-010G-P" />

<OntDrawing name="nokia-g-010g-p" />

<ImageFigure file="g-010g-p.jpg" alt="G-010G-P" caption="Nokia G-010G-P" />

## List of software versions

### Nokia
- 3FE45655BOCK02
- 3FE45655AOCK94
- 3FE45655AOCK88

### CIG
- R4.2.84.008

# Usage of GponSLID

## Access Full Shell

To access a complete linux shell just type:
```console
#ONT>system
#ONT/system>shell
```

To exit the shell and reach the parent menu type `exit` or `x`, in each menu the `help` command will show how to use the shell

<!--@partial: ./_partials/ont-nokia-useful-command.md-->

# Miscellaneous Links
- [MIB file parser](https://github.com/nanomad/nokia-ont-mib-parser) for NOKIA's GPON ONTs (*helps you parsing the .mib file located in `/mnt/rwdir`*)


