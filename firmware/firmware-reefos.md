---
title: ReefOS
has_children: false
badge: foss-verified
platform: Realtek RTL9601D (mainline Linux)
source: https://github.com/micallan17/open-wave-fiber-onu-fw
devices: ont-ufiber-wave-fiber-onu:works, ont-odi-realtek-dfp-34x-2c2:works
---

[ReefOS (`open-wave-fiber-onu-fw`)](https://github.com/micallan17/open-wave-fiber-onu-fw), by [@micallan17](https://github.com/micallan17), is a 100% open-source (`GPL-2.0-only`) replacement firmware for Realtek `RTL9601D` GPON hardware ported from [open-dfp-34x-2c (BuchOS)](https://github.com/saquili/open-dfp-34x-2c). From a single source tree it builds a mainline Linux 6.18 LTS kernel, ground-up GPL-2.0 optical drivers (`RTL8290C` BOSA with dynamic per-unit `hw` calibration loading on the Wave Fiber ONU, and `GN25L95` SFP with I2C DDM on ODI / Luleey sticks), full 2.5GbE host support (`RTL8221B` RJ45 or auto-probing `2500BaseX` / `HiSGMII` / `1000BaseX` / `SGMII`), an ITU-T G.984.3/G.988 GPON/OMCI stack, and a web management UI with zero proprietary blobs.

# Compatibility

<FirmwareCompatibility />

ReefOS is verified live on production Huawei (`HWTC`) GPON OLTs in transparent L2 bridge (SFU / PPTP Ethernet UNI) mode with AES-128 encryption on:

- **[UFiber WaveFiber ONU](/ont-ufiber-wave-fiber-onu)** (`BOARD=ubnt_wave_fiber_onu`, `RTL9601D` + `RTL8290C` BOSA + `RTL8221B` 2.5GbE, 16 MB SPI NOR)
- **[ODI / Luleey DFP-34X-2C2/2C3 & Luleey LL-XS2510](/ont-odi-realtek-dfp-34x-2c2)** (`BOARD=odi_dfp_34x_2c3`, `RTL9601D` + `GN25L95` SFP, 8 MB SPI NOR — soak-tested live on the ODI-based Luleey LL-XS2510)

::: warning
It is not compatible with the [ZTE based DFP-34X-2C2](/ont-odi-zte-dfp-34x-2c2).
:::

# Releases

Release images for both targets are built by the repository's public GitHub Actions CI. Each [release](https://github.com/micallan17/open-wave-fiber-onu-fw/releases) includes `SHA256SUMS`, the corresponding sources archive, per-target CycloneDX SBOMs (`*-sbom.cdx.json` and `*-dfp34x-sbom.cdx.json`), Ed25519-signed update images, and GitHub build provenance attestations:

```sh
sha256sum -c --ignore-missing SHA256SUMS
gh attestation verify IMAGE -R micallan17/open-wave-fiber-onu-fw
```

# Installing

Both targets install from stock firmware into the **inactive (standby) bank** and boot on a **5-minute watchdog trial** (`sw_tryactive`) first, automatically rolling back to the untouched stock firmware if the trial fails or is not committed:

- **UFiber WaveFiber ONU:** Flash via `tools/install-wavefiber.sh`, which verifies the 16 MB `/proc/mtd` layout, hashes the written flash back from SPI NOR, and arms trial boot. Future upgrades use `reefos-vX.Y.Z-update-signed.bin`.
- **ODI / Luleey DFP-34X-2C2/2C3 & LL-XS2510:** Upload `reefos-vX.Y.Z-dfp34x-web-install.tar` directly through the stock Web UI's Firmware Upgrade page (POSIX `fwu.sh`, compatible with stripped Luleey BusyBox). On first boot, ReefOS automatically imports the stick's existing `config` XML (GPON SN, PLOAM password, OMCI IDs, MAC, management IP such as `192.168.18.1` on Luleey or `192.168.1.1` on ODI, and stock admin password). Future upgrades use `reefos-vX.Y.Z-dfp34x-update-signed.bin`.

::: danger Warning
Back up the full SPI NOR flash before flashing and follow the [Wave Fiber ONU](https://github.com/micallan17/open-wave-fiber-onu-fw#installing-safely-from-stock-ubiquiti-firmware) or [ODI / Luleey SFP](https://github.com/micallan17/open-wave-fiber-onu-fw#installing-safely-on-odi--luleey-dfp-34x-2c22c3-sfp-sticks) installation guide. Never overwrite `boot`, `hw` / `sec` (Wave Fiber ONU), or `config` (ODI / Luleey SFP).
:::

# Usage

Management access, configuration, dual-bank updates, and diagnostics are documented in the [ReefOS repository](https://github.com/micallan17/open-wave-fiber-onu-fw).
