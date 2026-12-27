```
 _   _               _       ____  ____    ___   _   _ 
| | | |  __ _   ___ | | __  / ___||  _ \  / _ \ | \ | |
| |_| | / _` | / __|| |/ / | |  _ | |_) || | | ||  \| |
|  _  || (_| || (__ |   <  | |_| ||  __/ | |_| || |\  |
|_| |_| \__,_| \___||_|\_\  \____||_|     \___/ |_| \_|
```

# Hack GPON

Worldwide wiki on how to access, change and edit ONTs, built with [VitePress](https://vitepress.dev/).

if you want to contribute there is something to be done:

- a unique template for all sticks
- how to use arduino as TTL/UART adapter
- theoretical information on GPON
- absent stick information
- quick start
- absent and new ont

## How to build

- Install node (22)
- Run `npm ci` to install the dependencies
- Run `npm run dev` to start the development server on http://localhost:5173
- Run `npm run build` to build the website in `.vitepress/dist` (`npm run preview` serves the build)

Alternatively, you can just run `docker compose up` and open http://localhost:5173

## Structure

| Folder      | Section                   | URL                  |
| ----------- | ------------------------- | -------------------- |
| `ont`       | ONT GPON                  | `/<file name>/`      |
| `ont-xgs`   | ONT XGS-PON               | `/xgs/<file name>/`  |
| `ont-epon`  | ONT EPON                  | `/epon/<file name>/` |
| `router`    | Router & HGU              | `/router/<file name>/` |
| `tools`     | Tools                     | `/<file name>/`      |
| `sfp`       | SFP Resources & standard  | `/<file name>/`      |
| `gpon`      | GPON Resources & standard | `/<file name>/`      |
| `sfp-cage`  | SFP cage                  | `/<file name>/`      |

The devices with Wi-Fi go in `router`, whatever their PON standard is; the ones without it in the `ont*` folder of their
standard.

Use ` ```console ` for a terminal session: write the prompt before each command, and the output as it is. The prompts
(`# `, `$ `, `> `, `#ONT/system>`, `=>`, `WAP>`…) and the output are shown differently from the commands, and only the
commands are copied. In these blocks a line that starts with `# ` is a command run as root, not a comment: for scripts and
commands with comments use ` ```sh `, without prompts. Use ` ```output ` for a block with only output.

Images and other static files are in `public/assets/` and are served from `/assets/`.

The sidebar is generated from the front matter of the pages:

```yaml
---
title: Huawei MA5671A   # title of the page and of the sidebar item
parent: Huawei          # title of the parent page
has_children: true      # the page has child pages
nav_order: 1            # optional, position in the sidebar (otherwise sorted by title)
nav_title: MA5671A      # optional, shorter name for the menu
section: Calculators    # required in `tools`, `sfp` and `gpon`: group of the menu, see below
nav_exclude: true       # optional, hide the page from the sidebar
alias: Some other name  # optional, "Also sold as"
redirect_to: /other-page # optional, the page redirects to another one
redirect_from: /old-page, /xgs/old-page # optional, old URLs of the page, comma separated
pon: GPON, XGS-PON      # in `router`, and for the ONTs that work on more PONs (its folder first): GPON, XGS-PON, EPON
epon: 10/1              # speed of EPON, download/upload in Gbps: 1/1, 10/1 or 10/10. Leave it out when it is not known
search: false           # optional, exclude the page from the search (was `search_exclude`)
---
```

The pages in `tools`, `sfp` and `gpon` are in the menu by topic and not by folder. Their `section` is one of `Guides`, `Calculators`,
`Decoders and converters`, `PON`, `OMCI` and `SFP`: the list is `menu` in `.vitepress/pages.ts`. The same groups are in the sidebar, in the
menu at the top and in the home page.

Only one `key: value` per line is read for the navigation: YAML lists and multi-line values are not supported (the build prints a warning).

Links to a redirect page are replaced at build time by links to its destination.

When you rename or move a page, add its old URL to `redirect_from`: the build writes a redirect there, so that the links
from other sites keep working. Do not leave a copy of the page in the old place, GitHub would lose its history.

### Variants of a device

A "Hardware Specifications" table with two columns is shown on the right of the page, above the outline. To document
more variants of a device (e.g. hardware revisions), add a column for each one, with its name in the header row: a
table with more than two columns stays in the page, at full width.

### System of the devices

The device pages (the ones with a "Hardware Specifications" table) can document their software in the front
matter. The [Statistics](https://hack-gpon.org/statistics/) page is built from these keys and from the `Chipset` row of the table:

```yaml
---
title: Zyxel PMG3000-D20B
parent: Zyxel
sdk: Lantiq FALC ON SDK      # optional, one of the SDK names of .vitepress/theme/lib/kernel.js
kernel: 3.10.12, 3.10.49     # optional, the Linux versions found in the firmware, comma separated
---
```

- `kernel`: the versions printed by the kernel itself (boot log, `uname -r`, `Linux version` string of the image),
  numbers only: `4.14.275`, not `4.14.275.saturn2-sfu-r2.2`. Use `2.6` alone only when the exact 2.6 version is
  not known. Do not copy the version of a data sheet.
- `sdk`: the SDK the firmware is built on. The names are listed in `sdks` in `.vitepress/theme/lib/kernel.js`:
  add a new one there. If every device of an SDK with a documented kernel runs the same branch, set its `kernel`
  there too: the statistics then use it, marked as inferred, for the devices of that SDK that do not document
  their kernel.
- `os`: only for a device that does not run Linux (`ecos`, `rtems`, `bare-metal`), or `linux` when the version is unknown
  and there is no SDK to name.

The build stops with an error on a malformed version, on a kernel branch that is not in `kernelBranches` (add it
with its release and end-of-life dates from https://cdn.kernel.org/pub/linux/kernel/) or on an unknown SDK. Keep
the `System` row of the table as well: it is the human-readable version of the same information.

### Lists of the SFP and ONT modules

The Statistics page also lists every ONT page with a "Hardware Specifications" table: under "SFP modules" when its
`Form Factor` row contains `SFP`, e.g. `miniONT SFP`, under
"Router & HGU" when the page is in the `router` folder, otherwise under "ONT modules". The columns come from the rows of
that table; the missing ones stay empty.

### Search of the ONTs

The "Find an ONT" page is built from the same tables and from the headings of the ONT pages: a section called
`Setting ...`, `Getting/Setting ...` or `Changing ...` followed by `serial number`, `PLOAM`, `LOID`, `vendor ID`,
`equipment ID`, `hardware version`, `software version` or `MAC address` is found by the filters. When the settings are
explained in another page, list them in the front matter:

```yaml
settings: serial, ploam, loid, vendor, equipment, mac   # also: hardware, software
settings_page: /ont-lantiq-print-eeprom
```

The port that the ONT shows to the OLT is `PPTP` for the ONTs and `VEIP` for the routers and HGUs. The other cases are in
the front matter:

```yaml
uni: PPTP, VEIP   # or only one of them
```

### External links

`npm run check-links` checks the external links, and a workflow does it every week: it opens an issue with the
broken ones, or adds the new ones to the issue already open. Replace them with a copy of the [Web Archive](https://web.archive.org/) or, if there is none, mark them as dead:
`~~[Name](https://...)~~`.

### Open source firmware

The routers and the SFP cages with an open source firmware (OpenWrt, RTLPlayground) have it in the "Hardware
Specifications" table, with a link. The statistics page shows it for the routers and in the Wi-Fi table, where the variants
take it from the column whose `Model` is at the start of their name:

```markdown
| Model                | Omnia                  | Mox                    |
| Open source firmware | [OpenWrt](https://...) | [OpenWrt](https://...) |
```

### Wi-Fi of the devices

The pages of the `router` and `sfp-cage` folders document their radios in a `# Wi-Fi` section, right after the "Hardware
Specifications" table, with a row for each band. The Statistics page lists them all.

```md
# Wi-Fi

| Band    | Standard           | MIMO | Max PHY rate | Chipset  |
| ------- | ------------------ | ---- | ------------ | -------- |
| 2.4 GHz | Wi-Fi 6 (802.11ax) | 2x2  | 574 Mbps     | MT7976CN |
| 5 GHz   | Wi-Fi 6 (802.11ax) | 2x2  | 2402 Mbps    | MT7976CN |
```

- `Band`: `2.4 GHz`, `5 GHz` or `6 GHz`; `Standard`: the best one of the band, `Wi-Fi 4 (802.11n)`, `Wi-Fi 5 (802.11ac)`,
  `Wi-Fi 6 (802.11ax)` or `Wi-Fi 7 (802.11be)`. The build fails with other values.
- `Max PHY rate`: the one of the widest channel the radio supports. Leave the values you do not know empty.
- If the page has more variants of the device, add a column with their name before `Band`, e.g. `Model`.

### SFP interfaces

The names of the interfaces of the SFP port (`SGMII`, `HSGMII`, `2500BASE-X`, `10GBASE-R`, `XGMII`, ...) automatically get
a tooltip with their speed and a link to the "SFP interfaces" page. The list is in `.vitepress/theme/lib/sfpInterfaces.js`.
In the SFP cage pages write `No` when an interface is not supported.

## Syntax

Alerts:

```md
::: info Note
Some text with **markdown**
:::
```

The available types are `info` (blue), `tip` (green), `warning` (yellow), `danger` (red) and `details` (collapsible).

Images with caption (the file is relative to `public/assets/img/`):

```md
<ImageFigure file="vendor/photo.jpg" alt="Alternative text" caption="Caption" />
```

Serial dumps (the file is relative to the page):

```md
::: details Boot log
<<< ./serial_dump/boot.txt
:::
```

Partials with parameters (Liquid templates in the `_partials` folders):

```md
<!--@partial: ./_partials/ont-luna-sdk-useful-commands.md
flash: "flash"
ploam: "ascii"
-->
```

Pages written with the old Jekyll syntax (`{% include alert.html ... %}`, `{% include image.html ... %}`, ...) can be converted with `npm run convert -- path/to/page.md`.
