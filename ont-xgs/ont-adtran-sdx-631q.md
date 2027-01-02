---
title: Adtran SDX 631q
has_children: false
parent: Adtran
kernel: 4.9.337
---

# Hardware Specifications

|                 |                                  |
| --------------- | -------------------------------- |
| Vendor/Brand    | Adtran                           |
| Model           | SDX 631q                         |
| Chipset         | [MaxLinear PRX120](/chipset-maxlinear-prx) rev 2 ([U-Boot](#system-information)) |
| Flash           | MT29F2G01 256MB                  |
| RAM             | 256MB                            |
| System          | Linux 4.9.337                    |
| 2.5GBaseT       | Yes (1x 10M/100M/1G/2.5G)        |
| Optics          | SC/APC                           |
| IP address      | 192.168.0.1                      |
| Web Gui         |                                  |
| SSH             |                                  |
| Telnet          |                                  |
| Serial          |                                  |
| Serial baud     |                                  |
| Serial encoding |                                  |
| Form Factor     | ONT                              |

<OntDrawing name="adtran-sdx-631q" />

The SDX 631q is the 2.5GbE indoor ONT of the Adtran SDX 630 series. The 10GbE variant is the [SDX 631](/xgs/ont-adtran-sdx-631), the variant with one FXS port is the SDX 631qv.

## Specifications

From the SDX 630 series datasheet:

|                        |                                                                      |
| ---------------------- | -------------------------------------------------------------------- |
| PON                    | XGS-PON (ITU-T G.9807.1), 9.9532 Gbit/s symmetric, up to 1:128 split |
| Wavelengths            | 1577 nm downstream, 1270 nm upstream                                 |
| Management             | OMCI (ITU-T G.988), BBF.247, TR-471 speedtest, Y.1731                |
| Operating temperature  | 0 °C ~ +40 °C                                                        |
| Dimensions (D x W x H) | 114.5 x 133.3 x 35.5 mm                                              |
| Weight                 | 0.75 lbs / 0.3 kg                                                    |
| Relative humidity      | up to 95%, non-condensing                                            |
| Mounting               | Desk, wall, fiber tray, wall mount box, DIN rail                     |

## Photos

### Exterior

<ImageFigure file="adtran-sdx-631q/top.jpg" alt="Top of the Adtran SDX 631q showing the four status indicators" caption="Top cover and status indicators" />

<ImageFigure file="adtran-sdx-631q/ports.jpg" alt="Connector panel showing the optical port, 2.5GbE port, reset button and power input" caption="Connector panel with SC/APC optical port, 2.5GbE port, reset button and power input" />

<ImageFigure file="adtran-sdx-631q/underside.jpg" alt="Underside showing wall-mount slots, rubber feet and a redacted product label" caption="Underside with wall-mount slots, 1 and 2 screws under pads" />

### Interior

<ImageFigure file="adtran-sdx-631q/open-enclosure.jpg" alt="Open enclosure showing the PCB and the fibre running to the optical connector" caption="Open enclosure and internal fibre routing" />

<ImageFigure file="adtran-sdx-631q/pcb-component-side.jpg" alt="Component side of the PCB with the heatsink and optical assembly" caption="PCB component side" />

<ImageFigure file="adtran-sdx-631q/pcb-reverse-side.jpg" alt="Reverse side of the Adtran SDX 631q PCB" caption="PCB reverse side" />

## System Information

::: details Boot log (SDX 631q)
<<< ./serial_dump/adtran-sdx-631q/sdx-631q-bootlog.txt
:::

# Miscellaneous Links

- [Adtran SDX 630 Series](https://www.adtran.com/en/products-and-services/sdx-630-series-for-standard-deployments)
- [SDX 630 Series datasheet](https://www.adtran.com/-/media/adtran/resources/data-sheets/pdfs/sdx-630-series.pdf)
