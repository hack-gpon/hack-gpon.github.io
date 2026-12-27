---
title: TTL UART Adapter
has_children: false
nav_order: 2
description: How to connect to the serial console of a SFP stick with a USB to TTL adapter
---

A USB to TTL adapter connects the serial console of a stick to a computer. The console shows the boot log, gives access to the bootloader and is often the only way to recover a bricked stick.

# What you need

- **A USB to TTL adapter with 3.3 V logic**, e.g. with a FT232R, CP2102 or CH340 chip. If it has a 3.3 V / 5 V jumper or switch, set it to 3.3 V. A recommended one is the DSD TECH with the FT232RL chip ([Amazon.com](https://www.amazon.com/dp/B07BBPX8B8), [Amazon.it](https://www.amazon.it/dp/B07BBPX8B8)).
- **Access to the pins of the SFP connector**: a breakout board, or a SFP connector with the wires soldered. See [Molex ONT](/molex-ont).
- **A 3.3 V power supply** for the stick, of at least 500 mA, better 1 A.
- **A terminal program**: PuTTY, `picocom`, `minicom` or `screen`.

::: danger Warning
The logic and the power supply of the sticks are at 3.3 V: 5 V can destroy them. An Arduino at 5 V, such as the Uno, cannot be used as an adapter without a level shifter.
:::

# Wiring

The SFP standard does not have a serial port, so the manufacturers reuse some of the slow pins of the connector, or leave the console on pads of the PCB. The normal use of each pin is in [Ethernet and SFP pins](/ethernet-sfp-pins#sfp). Choose the stick to see where the wires go:

<SfpSerial />

RX and TX are always crossed: the RX of the adapter goes to the TX of the stick, and the other way around. On pin 2 there is the TX of the stick, because in the standard it is an output (TX_Fault). The tables of some pages, and the labels of some adapters, name the two wires the other way around: if nothing appears, swap them.

# Power supply

The adapter is often not enough to power a stick: for example the 3.3 V output of the FT232R chip gives 50 mA[^ft232r], while a stick can have peaks of about 1.5 A[^tomav]. Some adapters have a bigger regulator and work, but a stick that **reboots continuously** usually has a weak power supply.

- Use a separate 3.3 V supply, or a step-down converter set to 3.3 V: measure the output before connecting the stick.
- Connect together the grounds of the supply, of the adapter and of the stick.
- With a separate supply do not connect the 3.3 V pin of the adapter.

A stick in the SFP cage of a router or of a switch is already powered, but the pins of the console cannot be reached.

# Connection

1. Connect the wires with the power off, then connect the adapter to the computer.
2. Open the terminal at 115200 8-N-1 without flow control. On Linux:
   ```sh
   picocom -b 115200 /dev/ttyUSB0
   ```
   On Windows the number of the `COM` port is in the Device Manager.
3. Power the stick: the boot log appears after a few seconds.
4. To enter the bootloader press a key during the first seconds: which one is on the page of the stick.

# Troubleshooting

| What happens | What to check |
| ------------ | ------------- |
| Nothing appears | Swap RX and TX, then check the common ground, the pins of the stick and the port of the computer |
| Unreadable characters | Wrong speed: a few devices use 57600, 38400 or 9600 instead of 115200 |
| The log is visible but the keys do nothing | Turn off the flow control, and check the wire on the TX of the adapter. On some sticks the input is disabled by the bootloader or by the firmware |
| The boot log starts again and again | Weak power supply. Some Realtek sticks also reboot by themselves when they are not connected to an OLT: see `OMCI_FAKE_OK` on their pages |
| `Permission denied` on Linux | Add the user to the `dialout` group, or `uucp` on Arch Linux, and log in again |
| The host reports a permanent TX fault | It is normal on the sticks with the console on pin 2, that is also TX_Fault |

The pins and the advice on the power supply come from the pages of the sticks and from the [GPON SFP Serial Console](https://github.com/tomav/gpon-sfp-serial-console) guide (CC BY 4.0); the same author also has a [step by step guide](https://tvi.al/get-started-with-your-sfp-to-ttl-adapter/) for their breakout board.

[^ft232r]: *FT232R USB UART IC Datasheet*, FTDI https://ftdichip.com/wp-content/uploads/2020/08/DS_FT232R.pdf
[^tomav]: *Troubleshooting*, tomav/gpon-sfp-serial-console https://github.com/tomav/gpon-sfp-serial-console/blob/master/troubleshooting.md
