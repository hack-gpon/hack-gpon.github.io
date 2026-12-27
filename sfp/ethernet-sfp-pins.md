---
title: Ethernet and SFP pins
section: SFP
nav_order: 3
has_children: false
description: What goes through each pin of an Ethernet port, of a single pair cable and of a SFP, and at which speed
---

The same 1, 2.5 or 10 Gbps travel in a very different way on an Ethernet cable and on the pins of a SFP: the cable has four slow pairs with many levels, the SFP has one very fast pair for each direction with only two levels.

In the drawings the **volume is the speed**: the lanes per direction, multiplied by the bits sent for each hertz, multiplied by the bandwidth. Choose a speed, or click on its volume. Only the drawing of the single pair is not to scale, because its speeds are too far from each other.

# Ethernet cable (RJ45) {#rj45}

<EthernetPins type="rj45" />

- With the **contacts towards you** and the cable down the pin 1 is on the left; from the side of the **clip** it is on the right. Looking at a port with the clip at the bottom, the pin 1 is on the left.
- At **10 and 100 Mbps** a pair sends and another one receives. The switch has the two pairs swapped; today almost all the ports swap them by themselves when needed (auto MDI-X).
- From **1 Gbps** all the four pairs send and receive at the same time: each end subtracts its own signal from what it hears. A cable with only one broken pair falls back to 100 Mbps, or does not link.
- The dashed lines are the bandwidth of the cable categories: a speed that goes over the line needs a better cable, or a short one. For example 10GBASE-T uses 400 MHz and Cat 6 is specified up to 250 MHz, so it is limited to 55 m.
- The two wires of a pair carry the same signal with opposite sign: a disturbance hits both, and the receiver cancels it.

# Single Pair Ethernet (BASE-T1) {#t1}

The standards with a name that ends in **T1** use only one pair, that sends and receives at the same time. They are made for cars, industry and sensors, where the weight and the cost of the cable matter: they are not compatible with the RJ45 ports, a media converter is needed.

<EthernetPins type="t1" />

- **10BASE-T1L** is the *long* one: only 10 Mbps, but up to 1 km. It replaces the old serial buses in industry.
- **10BASE-T1S** is the *short* one: more devices can share the same pair, and take turns to send (PLCA).
- **100BASE-T1** and **1000BASE-T1** are the ones used in cars; 2.5, 5 and 10GBASE-T1 are for cameras and computers on board.
- With only one pair the frequency is much higher: 10GBASE-T1 uses 2.8 GHz against the 400 MHz of 10GBASE-T, so it only reaches 15 m.
- The connectors are the ones of IEC 63171, with two pins. The same pair can also bring the power, up to 50 W: it is called PoDL (Power over Data Lines).

# SFP and SFP+ {#sfp}

<EthernetPins type="sfp" />

- **Only four pins carry the data**: TD+ and TD- from the host to the module, RD+ and RD- from the module to the host. The others are slow signals, power and ground.
- The signal has only two levels, so the speed comes from the frequency: that is why a 2.5 Gbps stick needs a host that can raise the clock to 3.125 GBd.
- With 8B/10B two bits out of ten are not data, with 64B/66B only two out of sixty-six: 10 Gbps need only 3.3 times the frequency of 2.5 Gbps.
- The host reads the [EEPROM](/ont-ethtool-print-eeprom) from SDA and SCL: there the module tells which speeds it supports.
- Many sticks use some of the slow pins for the [serial console](/ttl-uart-adapter#wiring).

The names of the interfaces, and which ones work together, are in [SFP interfaces](/sfp-interfaces).

# From the SFP to the cable

A copper SFP, a media converter or a router has a **PHY** between the two worlds: at 1 Gbps it receives 1.25 GBd on one pair and sends 125 MBd on four pairs, and the other way around. An optical module does not need it: it turns on and off the laser with the same signal of the pins.

A GPON or XGS-PON stick is different: the pins of the SFP carry Ethernet, the fiber carries the frames of the PON, and the chip inside translates between the two.

---

The drawings are inspired by [the one of Wikipedia](https://en.wikipedia.org/wiki/Ethernet_over_twisted_pair) on the twisted pair, where the values of the cables come from. The pins of the SFP are the ones of INF-8074 and SFF-8431.
