---
title: Free/Iliad
has_children: true
---

# Free/Iliad network

Iliad's (Italy) PON network is delivered through two types of technology: GPON or EPON where available. The latter is not actually pure 10G-EPON but DPoE (DOCSIS Provisioning over EPON), confirmed by analyzing the physical layer signals.

Using a Xilinx Kintex 7 FPGA with an integrated logic analyzer, an optical module has been connected to the FPGA's transceiver. The transceiver synchronized successfully and the sync header sequence was the one expected for 10G-EPON: a FEC codeword is a sequence of 31 words. Those words have a sync header binary value of `10` or `01` repeated 27 times corresponding to the original message plus `00, 11, 11, 00` corresponding to the FEC parity information. Discarding the latter part and descrambling the remaining data, the packets have been retrieved.

As an example, a packet starts with `55 d5 55 1b 3c 07 5f` in hex, which corresponds to a DPoE (10G) preamble (actually it's missing one starting `0x55` byte but the CRC8 at the end is correct nonetheless).

## Replacing the box

Once an ONU is registered and provisioned on the Free OLT (see [Free/Iliad network](/epon/free_iliad) for that dialogue), the router behind the user port still has to bring up the WAN itself. This is what a router replacing the Freebox has to do.

::: info Note
Measured on a Free line in France. Identity values (the Freebox MAC, the IPv6 prefix, the line's IPv4, relay addresses) are shown as placeholders. Supply your own line's values.
:::

### VLANs

The OLT provisions two C-VLANs on the link. An untagged frame is not classified and goes nowhere.

| C-VLAN | Use |
| -----: | --- |
| 835 | a Free management VLAN; only ARP was seen on it (a downstream rule rewrites the priority to 7) |
| 836 | Internet |

### The WAN MAC

**The network answers only the Freebox MAC address.** On VLAN 836 a host with its own MAC gets no reply; the same host with the Freebox MAC as its source gets the full service. Set the MAC of your own Freebox on the VLAN 836 interface (see [Identity (MAC / serial) and the OLT](/epon/free_iliad#identity-mac-serial-and-the-olt) for how the OLT treats identities).

### Addressing

The Free WAN carries IPv6 natively and IPv4 inside an IPv6 tunnel.

* A Router Advertisement arrives with the *managed* and *other* flags set, MTU 1700.
* **IPv6 is delivered by DHCPv6**: an address (`IA_NA`) and a delegated prefix (`IA_PD`, for example a `/60`). A static IPv6 address in the prefix without DHCPv6 gets nothing out.
* **There is no DHCPv4** (no reply on VLAN 836, with the Freebox MAC or another MAC). IPv4 is carried by an **IPv4-in-IPv6 tunnel** (`ipip6`, encapsulation limit off) to a Free relay. The tunnel's local address is `<delegated /64>:0:ffff:ffff:0`; the line's fixed IPv4 goes on the tunnel interface as a `/32`, and the default route goes through the tunnel.
* **MTU.** With the VLAN 836 interface at 1540 bytes, the tunnel carries 1500-byte IPv4 packets without fragmentation. The ONU has to pass frames of that size. With the interface at 1500, the tunnel is limited to 1460.
* The DHCPv6 server also announces a MAP-E rule (options 94 to 96). It names the same relay and the same local address, which is where to read both, but another IPv4 address, shared and limited to a range of ports, not the line's fixed IPv4.

A generic Linux recipe (placeholders for everything that identifies the line):

```sh
# VLAN 836 interface with the Freebox MAC
ip link add link <wan-nic> name wan836 type vlan id 836
ip link set wan836 address <Freebox MAC>
ip link set <wan-nic> mtu 1540
ip link set wan836 mtu 1540
ip link set wan836 up

# IPv6: run a DHCPv6 client on wan836 requesting IA_NA and IA_PD
#        (no DHCPv4 is served on this network)

# IPv4-in-IPv6 tunnel to the Free relay
ip -6 addr add <delegated /64>:0:ffff:ffff:0/128 dev wan836 nodad
ip -6 tunnel add ip4tnl0 mode ipip6 \
    remote <relay> local <delegated /64>:0:ffff:ffff:0 encaplimit none dev wan836
ip link set ip4tnl0 mtu 1500 up
ip addr add <fixed IPv4>/32 dev ip4tnl0
ip route replace default dev ip4tnl0
```

The same WAN in OpenWrt (`/etc/config/network`), with the packages `odhcp6c` and `map`. The `dslite` protocol does not fit: it excludes the tunnel from NAT.

```
config device
	option type '8021q'
	option ifname '<wan-nic>'
	option vid '836'
	option name '<wan-nic>.836'
	option macaddr '<Freebox MAC>'
	option mtu '1540'

config interface 'wan6'
	option device '<wan-nic>.836'
	option proto 'dhcpv6'
	option reqprefix '60'
	option iface_map '0'

config interface 'wan'
	option proto 'map'
	option maptype 'lw4o6'
	option peeraddr '<relay>'
	option ipaddr '<fixed IPv4>'
	option ip4prefixlen '32'
	option ip6prefix '<delegated /64>:0:ffff:ffff:0'
	option ip6prefixlen '128'
	option psidlen '0'
	option offset '0'
	option tunlink 'wan6'
	option mtu '1500'
	option encaplimit 'ignore'
```

`iface_map '0'` keeps OpenWrt from bringing up a second tunnel from the MAP-E rule.

### Per-identity rate profile

The OLT applies a rate profile tied to the subscription and to the identity the ONU registers with, not to its optics or hardware. The Freebox identity gets the rates of the subscription, which differ from one Free offer to another. An older identity still attached to the same subscription is provisioned with a much lower profile: in one example, under 1 Gb/s downstream on a multi-gigabit offer. An identity the line does not know gets no service at all (see [Identity (MAC / serial) and the OLT](/epon/free_iliad#identity-mac-serial-and-the-olt)).

Only the upstream part of the profile is visible in the OAM: the queue sizes in `D7/010D` differ with the identity (4th byte `0x5A` for the Freebox, `0x28` for the older identity in the same example). No OAM attribute carries the downstream rate.

### Traps

* A host with its own MAC on VLAN 836 gets nothing: source the Freebox MAC.
* DHCPv4 never answers; IPv4 is the tunnel only.
* After the ONU registers again, the gateway answers but forwards nothing further until the DHCPv6 client renews its lease.
* The unsolicited Router Advertisements (about 4 per minute) come down the broadcast LLID of the PON, not the LLID of the ONU. If the ONU does not pass them to the router, the default route obtained at start-up expires after 4 hours and Internet access stops, with the PON link still up.
* The ONU must apply the upstream REPORT threshold (`D7/000B`) as the OLT sends it. A threshold ten times larger cuts the upstream to a few Mb/s and ends in a deregistration.

See also the [Free/Iliad network](/epon/free_iliad) page for the OLT dialogue, and the [F-MDCONU3A](/epon/free_iliad_F-MDCONU3A) and [F-MDCONU5A](/epon/free_iliad_F-MDCONU5A) pages for the Free ONUs.
