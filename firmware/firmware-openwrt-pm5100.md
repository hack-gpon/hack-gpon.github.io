---
title: OpenWrt for the PM5100-T1
has_children: false
badge: foss
platform: EcoNet EN7523 (OpenWrt, Linux 6.18)
source: https://github.com/itsmylife44/pm5100-openwrt
devices: ont-zyxel-pmg5100-t1:reported
---

[OpenWrt for the PM5100-T1](https://github.com/itsmylife44/pm5100-openwrt), by [@itsmylife44](https://github.com/itsmylife44), replaces the Zyxel firmware of the [PM5100-T1](/ont-zyxel-pmg5100-t1) with OpenWrt and Linux 6.18. It is installed from a PC over the network cable, without opening the case and without a serial adapter.

The ONT stays a bridge: VLAN, PPPoE and DHCP are handled by the router behind it, as with the original firmware.

::: warning Experimental
So far it runs on one device, which had the Zyxel firmware `V5.42(ACOB.0)b4` and was installed from Windows. The installers for macOS and Linux have been tested only against a simulated device. Going back to the Zyxel firmware needs a UART.
:::

- [Releases](https://github.com/itsmylife44/pm5100-openwrt/releases), with the SHA-256 checksums
- [Guide in English](https://github.com/itsmylife44/pm5100-openwrt#readme) and [in Italian](https://github.com/itsmylife44/pm5100-openwrt/blob/main/README.it.md)
- Source code: [OpenWrt](https://github.com/itsmylife44/openwrt/tree/pm5100-t1), [kernel](https://github.com/itsmylife44/airoha_kernel/tree/pm5100-t1) and [build files](https://github.com/itsmylife44/pm5100-openwrt/tree/main/build)

Both forks start from the work of [@Sirherobrine23](https://github.com/Sirherobrine23), who wrote the GPON and OMCI support.

# What changes from the original firmware

| | Original firmware | OpenWrt |
| --- | --- | --- |
| Kernel | Linux 4.4.115 | Linux 6.18 |
| OMCI | `mosapp`, closed source | In the kernel, with the `xpon-agent` service, open source |
| Web interface | Zyxel | LuCI, with pages for the fiber state, the fiber settings and the updates |
| GPON identity | `ATGS` from the zloader, `prolinecmd` | From LuCI |
| TR-069 | Yes | No |

The only vendor binary in the image is the firmware of the Airoha EN8811H network chip, from `linux-firmware`.

<ImageFigure file="openwrt-pm5100/fiber.png" alt="Fiber page in LuCI with the connection state, the speed, the signal and the traffic chart" caption="Fiber page in LuCI" />

# Compatibility

<FirmwareCompatibility />

The [PM5100-T0](/ont-zyxel-pmg5100-t0) has not been tested. The installer continues only if the active firmware is a Zyxel `V5.x(ACOB.x)`.

# Installing

The installer needs only Python 3.8 and a cable straight from the PC to the ONT. It sends the image through the [Multiboot of the bootloader](/ont-zyxel-pmg5100-t1#multiboot):

1. Download the ZIP of the [latest release](https://github.com/itsmylife44/pm5100-openwrt/releases/latest) and extract it.
2. Start `install.bat` on Windows, or `python3 install_openwrt.py` on macOS and Linux.
3. Unplug the fiber and follow the steps on the screen. The program says when to remove the power and when to plug it back in.
4. Open `http://192.168.1.1`, log in as `root` with an empty password and set one.

`check.bat`, or `python3 install_openwrt.py check`, only asks the bootloader which firmware is active and writes nothing.

::: danger Do not install it twice
Multiboot always writes the slot that is not active. With OpenWrt running, a second installation would erase the Zyxel firmware. The installer asks which firmware is active and stops if it is not the Zyxel one, but other Multiboot tools do not. Use the Update page of LuCI for the next versions.
:::

The Zyxel settings and passwords are erased.

# Connecting the fiber

In **Fiber settings** enter the GPON serial number of your own ONT and, if you know them, the Equipment ID, the hardware version and the software versions. The Vendor ID, the PLOAM password, the LOID with its password and the ONT type (SFU or HGU) are in the **Other details** tab.

If the state does not become O5, or there is no traffic, and the old ONT pads the Equipment ID with zeros (as the [ZTE F6005](/ont-zte-f6005) does), enable **Pad the model with zeros**.

With the fiber enabled the ONT has the fixed address `192.168.1.1` and no DHCP server.

# Speed

Speed tests on a 2.5 Gbit/s FiberCop line:

| Hardware acceleration | Download | Upload |
| --- | --- | --- |
| On (default) | 1.4 to 2.1 Gbit/s | About 1 Gbit/s |
| Off | 0.6 Gbit/s | 0.4 Gbit/s |

# Flash layout

OpenWrt uses only one of the two firmware slots, and all the other partitions are read-only:

| Partition | Use |
| --- | --- |
| `tclinux` | Zyxel firmware, never written |
| `tclinux_slave` | OpenWrt; the last 8 MiB keep the saved settings |

The table is for an ONT that had the Zyxel firmware in `tclinux`. The image is copied to RAM at boot, so the packages installed by hand are lost at every reboot. The settings are saved about 20 seconds after a change.

# Known limits

- The LAN LED stays off. The power, PON and LOS LEDs are driven.
- The CPU temperature is an estimate, without the factory calibration.
- After a forgotten password or a wrong IP address, a UART is needed.
