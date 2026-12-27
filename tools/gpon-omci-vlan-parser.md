---
title: GPON OMCI VLAN Table parser
section: Decoders and converters
nav_title: OMCI VLAN table
nav_order: 2
has_children: false
description: Tool for parsing the GPON OMCI VLAN Table (ME 171)
---

Paste the value of the *Received frame VLAN tagging operation table* of the ME 171 (*Extended VLAN tagging operation configuration data*), one or more rules of 16 bytes: the drawing shows which VLAN the router uses and which one goes to the operator. The table is decoded in the browser, nothing is sent.

<OmciVlanParser />

# How to read it

- The rules describe the traffic **from the router to the operator**. In the other direction the ONT normally does the opposite, but the operator can choose a different behaviour with the *Downstream mode* attribute, that is not in this table.
- **swap** changes the VLAN, **add** puts one more tag (on a tagged frame it is QinQ), **remove** takes it away, **pass** leaves the frame as it is, **discard** drops it.
- When there are two tags the outer one is the first.
- The gray rules are the default ones: they are used when no other rule matches.
- The table does not say which GEM port carries each VLAN: it is in other entities of the [MIB](/mib).
