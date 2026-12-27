---
title: Lantiq EEPROM decoder and editor
section: Decoders and converters
nav_title: Lantiq EEPROM
nav_order: 5
has_children: false
description: Decode and edit the EEPROM of the Lantiq sticks from the variables sfp_a0_low_128 and sfp_a2_info
pageClass: sfp-interfaces
---

Paste the value of `sfp_a0_low_128`, `sfp_a2_info` or both, read on the stick with `fw_printenv sfp_a0_low_128` and `fw_printenv sfp_a2_info`. For a dump made on the router with `ethtool` use the [SFP EEPROM decoder and editor](/ont-ethtool-print-eeprom).

*Edit the values* makes the table editable: the serial number, the passwords, the MAC address and the names can also be written as text. The checksums are computed again, and the tool shows the commands to save the new values on the stick.

The button *Copy as Markdown for the wiki* copies the table in the format of the *EEPROM0 layout* and *EEPROM1 layout* sections of the ONT pages.

<LantiqEeprom type="eeprom-lantiq" />

::: danger Warning
Keep a copy of the original values: the ones of `fw_printenv sfp_a0_low_128` and `fw_printenv sfp_a2_info` are enough to go back. Which variables are used depends on the firmware: see the page of the [firmware](/firmware-lantiq-openwrt) and of the stick.
:::

The editor has the functions of the desktop application [MA5671A-Eeprom](https://github.com/hack-gpon/MA5671A-Eeprom/releases) by MrFreeZZ, that also works offline.
