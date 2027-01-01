---
title: Should you replace the ONT of your ISP
section: Guides
nav_title: Should you replace it
nav_order: 0
description: What you gain, what you lose, and the simpler ways to try first
---

The ONT of an ISP has a firmware made for its network, and often most of the settings are hidden. Replacing it is interesting, but many people can get what they want without it.

# Start from what you want {#goal}

| You want | You need |
| -------- | -------- |
| Your own firewall, VPN, DNS or ad blocking | Your router behind the one of the ISP, or bridge mode. **The ONT can stay** |
| A better Wi-Fi | An access point. **The ONT can stay** |
| No double NAT | Bridge mode on the router of the ISP. **The ONT can stay** |
| One box less, with the fibre directly in your router | An SFP stick |
| Bridge mode, but your ISP does not give it | An ONT of yours |
| A 2.5 or 10 Gbps port, because the one of your ONT is the limit | An ONT with a faster port |
| To learn how a PON works | An ONT with a shell, see [Find an ONT](/find-ont) |

# What you gain {#gain}

- You choose the router, and when to update it.
- Fewer boxes and power supplies.
- You can read the optical power, the state of the registration and the VLANs of the line.
- You can keep a spare ONT ready for a fault.

# What you lose {#lose}

- **Support**: with your ONT the ISP can refuse to help. Keep the original one: you need it to report a fault.
- **Phone and TV**: they can be tied to the device of the ISP. Check them before you start.
- **Updates**: the security of the router, and the changes that the ISP makes on its network, are now your problem. A change of the OLT can stop your ONT without warning.
- **Money**: a stick, a router with a [good SFP cage](/sfp-interfaces) and an access point can cost more than expected.
- **Speed does not change**: the limit is the profile of your contract on the OLT.

::: danger Warning
On a PON many houses share the same fibre. An ONT with a wrong laser or a copied serial number can disturb the others too.
:::

# Try the simple way first {#simple-way}

1. Put your router behind the one of the ISP, and use it for some days.
2. If the double NAT is a problem, ask for bridge mode, or look for it in the settings.
3. If it is not enough, find out what your ISP uses: PON type, VLAN, PPPoE or DHCP, how the phone works.
4. Read the values of the original ONT and [replace it](/clone-ont).

# Can you use your own device? {#router-freedom}

It depends on the country: in some of them the ISP must let you use your own router, and sometimes also your own ONT. In that case ask the ISP to register yours, there is nothing to clone.

What matters is where the network of the ISP ends, the *network termination point* (NTP). At **point A** it ends at the socket on the wall, and the ONT is yours to choose. At **point B** it ends at the ONT or modem, and only the router is yours.

The [Free Software Foundation Europe](https://fsfe.org/activities/routers/) follows the rules of each country:

<RouterFreedom />

- **With limits** often means that the fibre is an exception: read the details.
- **Not guaranteed** does not mean forbidden: often there is no rule, and the ISP decides.
- The rules can be newer than these data: check also the site of the regulator and the conditions of your ISP.

# If an AI sent you here {#ai}

The chatbots often invent commands, models and serial numbers that do not exist. Check each step on the page of your ONT, and never write a value that you did not read on your own device.

---

The idea of this page comes from [Why Bypass Your ISP CPE](https://pon.wiki/why/) of PON dot WIKI, which has more details and a questionnaire.
