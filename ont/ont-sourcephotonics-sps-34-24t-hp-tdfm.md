---
title: SourcePhotonics SPS-34-24T-HP-TDFM
has_children: false
parent: SourcePhotonics
---

# Hardware Specifications

|                    |                    |
| ------------------ | ------------------ |
| Vendor/Brand       | SourcePhotonics    |
| Model              | SPS-34-24T-HP-TDFM |
| ODM                | ✅                 |
| Chipset            | [Lantiq FALC ON-S PEB 38035 ET (PEB98035)](/chipset-lantiq-falc-on) |
| CPU                |                    |
| CPU Clock          |                    |
| Flash              |                    |
| RAM                |                    |
| Bootloader         |                    |
| System             |                    |
| Serial baud        |                    |
| Load addr          |                    |
| SFP interfaces     |                    |
| Optics             | SC                 |
| IP address         |                    |
| Web Gui            |                    |
| SSH                |                    |
| Telnet             |                    |
| Serial             | ✅ on SFP          |
| Form Factor        | miniONT SFP        |

<SfpDrawing name="sourcephotonics-tdfm" />

<!--@partial: ./_partials/ont-lantiq-falcon-architecture.md-->

## Serial

The stick has a TTL 3.3v UART console that can be accessed from the SFP connector. See the [TTL UART adapter](/ttl-uart-adapter) page.

<SfpSerial name="SourcePhotonics SPS-34-24T-HP-TDFM" />

<MolexWiring name="SourcePhotonics SPS-34-24T-HP-TDFM" caption="How to connect the stick to the USB-TTL adapter with a Molex board" />

# Miscellaneous Links

- [SourcePhotonics SPS-34-24T-HP-TDFM Datasheet](/assets/pdf/SPS-34-24T-HP-TDFM.pdf)

[^ponwiki-sps]: Chipset information sourced from [pon.wiki](https://pon.wiki/), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
