---
title: ReefOS
has_children: false
badge: foss-verified
platform: Realtek RTL9601D (mainline Linux)
source: https://github.com/micallan17/open-wave-fiber-onu-fw
devices: ont-ufiber-wave-fiber-onu:works
---

[ReefOS (`open-wave-fiber-onu-fw`)](https://github.com/micallan17/open-wave-fiber-onu-fw), by [@micallan17](https://github.com/micallan17), is a 100% open-source (`GPL-2.0-only`) replacement firmware for the Ubiquiti Wave Fiber ONU ported from [open-dfp-34x-2c (BuchOS)](https://github.com/saquili/open-dfp-34x-2c). It builds a mainline Linux 6.18 LTS kernel, a ground-up GPL-2.0 `RTL8290C` BOSA optical driver (dynamically loading each unit's factory calibration from the read-only `hw` partition), native `RTL8221B` 2.5GbE support, an ITU-T G.984.3/G.988 GPON/OMCI stack, and a web management UI with zero proprietary blobs.

# Compatibility

<FirmwareCompatibility />

ReefOS is verified live on the [UFiber WaveFiber ONU](/ont-ufiber-wave-fiber-onu) on production Huawei (`HWTC`) GPON OLTs in transparent L2 bridge (SFU / PPTP Ethernet UNI) mode with AES-128 encryption.

# Releases

Release images are built by the repository's public GitHub Actions CI. Each [release](https://github.com/micallan17/open-wave-fiber-onu-fw/releases) includes `SHA256SUMS`, the corresponding sources archive, a CycloneDX SBOM (`*-sbom.cdx.json`), Ed25519-signed update images, and GitHub build provenance attestations:

```sh
sha256sum -c --ignore-missing SHA256SUMS
gh attestation verify IMAGE -R micallan17/open-wave-fiber-onu-fw
```

# Installing

ReefOS installs from stock Ubiquiti firmware into the **inactive (standby) bank** via `tools/install-wavefiber.sh`, verifying the `/proc/mtd` layout, reading back and hashing the written flash, and arming U-Boot's one-shot watchdog trial boot (`sw_tryactive`) so a failed boot automatically rolls back to the untouched stock firmware.

::: danger Warning
Back up the full 16 MB SPI NOR flash and follow the [installation guide](https://github.com/micallan17/open-wave-fiber-onu-fw#installing-safely-from-stock-ubiquiti-firmware) before flashing. Never overwrite `boot`, `hw` (which holds per-unit `RTL8290C` factory optical calibration), or `sec`.
:::

# Usage

Management access, configuration, dual-bank updates, and diagnostics are documented in the [ReefOS repository](https://github.com/micallan17/open-wave-fiber-onu-fw).
