---
title: Root Procedure for Huawei MA5671A (V3)
has_children: false
parent: Huawei MA5671A
---

# Root the stick

The browser procedure below has also been [reported to work](https://github.com/hack-gpon/hack-gpon.github.io/pull/518#discussion_r4485260237) on an Alcatel-Lucent [G-010S-P](/ont-nokia-g-010s-p#web-rooting). The firmware version was not provided in that report, so it does not establish compatibility with every G-010S-P firmware version.

::: warning Nokia G-010S-A
For Nokia G-010S-A, use the [Nokia serial-console instructions and helper](/ont-nokia-g-010s-a#enabling-serial) and its [serial pinout](/ont-nokia-g-010s-a#serial). Its boot log may omit the `U-Boot` banner expected here, and the GPIO and Linux-shell steps are different. Receiving only `ROM:` lines does not mean that U-Boot commands can be executed.
:::

Connect the SFP adapter to the TTL adapter according to the following diagram:

| USB TTL (UART) Adapter | wire colour in picture | SFP 20pins Molex connector |
| ---------------------- | ---------------------- | -------------------------- |
| 3.3V                   | red                    | 3.3 (pin #15 and #16)      |
| TX                     | green                  | RX (pin #2)                |
| RX                     | blue                   | TX (pin #7)                |
| GND                    | black                  | GND (pin #14)              |

<ImageFigure file="web-root-procedure/ttl-sfp.jpg" alt="Example of how the molex SFP - TTL connection should look like" caption="Example of how the molex SFP - TTL connection should look like" />

<ImageFigure file="web-root-procedure/sfp-sfp.jpg" alt="Example of how the SFP - molex SFP connection should look like" caption="Example of how the SFP - molex SFP connection should look like" />

::: warning Note
Try PIN 10 or other GND PINs if the connection doesn't work with PIN 14.
:::

::: warning Note
Some USB TTL adapters label TX and RX pins the other way around: try to swap them if the connection doesn't work.
:::

Connect the TTL adapter to the computer, once done press the following button. A window will open that will execute the root.

<RootLantiq model-name="Huawei MA5671A" unlock-huawei-shell />

::: info Info
If this procedure does not work, you can use this [alternative procedure](/ont-huawei-ma5671a-ymodem)
:::

# Connect to the stick via SSH

After this is done, reboot the stick, after connecting it to a router via an ethernet mediaconverter or directly plugging it in an SFP port, with the port's IP set to any IP of the `192.168.1.0/24` subnet (the stick has the IP `192.168.1.10`)

::: warning Note
If your LAN subnet is `192.168.1.0/24` make sure you have no ip conflicts.
:::

::: warning Note
On some SFP host devices you might not be able to connect to the stick if there's no optical signal (RX loss), in that case you need to connect the fiber to make changes on the stick
:::

Run the terminal and login to the stick using ssh:

```shell
ssh root@192.168.1.10
```

The password is `admin123`.

::: info Info
If you use a modern OpenSSH version (e.g. >= 8.8) you will have to enable some deprecated algorithms: `ssh -oKexAlgorithms=+diffie-hellman-group1-sha1 -oHostKeyAlgorithms=+ssh-dss root@192.168.1.10`
:::

# TX Fault / Serial

The stick stays in a perpetual "TX Fault" state since the same SFP pin is used for both serial and TX Fault signaling. If that causes you issues (normally it shouldn't), you can issue the commands below to disable it. Note that it will disable both the TX Fault signal and Serial on the stick after boot.

```sh
fw_setenv asc0 1
fw_setenv preboot "gpio set 3;gpio input 100;gpio input 105;gpio input 106;gpio input 107;gpio input 108"
```

In case you need to re-enable it, issue the following commands from the bootloader (FALCON)

```console
FALCON => setenv asc0 0
FALCON => saveenv
```

# Miscellaneous Links
- [List of root procedure for Huawei MA5671A](/ont-huawei-ma5671a-root)
