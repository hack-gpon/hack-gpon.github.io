---
title: Lantiq EEPROM decoder
has_children: false
description: Decode the EEPROM of the Lantiq sticks from the variables sfp_a0_low_128 and sfp_a2_info
pageClass: sfp-interfaces
---

Paste the value of `sfp_a0_low_128`, `sfp_a2_info` or both, read on the stick with `fw_printenv sfp_a0_low_128` and `fw_printenv sfp_a2_info`. For a dump made on the router with `ethtool` use the [SFP EEPROM decoder and editor](/ont-ethtool-print-eeprom).

The button *Copy as Markdown for the wiki* copies the table in the format of the *EEPROM0 layout* and *EEPROM1 layout* sections of the ONT pages.

<LantiqEeprom type="eeprom-lantiq" />
