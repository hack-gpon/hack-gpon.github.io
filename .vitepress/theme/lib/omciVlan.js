/* Copyright (C) Erny <info@erny.dev>
 * SPDX-License-Identifier: MPL-2.0-no-copyleft-exception
*/

// Convert hex string to binary representation: spaces, new lines, `0x` and the usual separators are ignored
function hex2bin(hexString) {
    const hex = hexString.replace(/0x/gi, '').replace(/[\s:,;-]/g, '').toLowerCase();
    if (!/^[0-9a-f]+$/.test(hex)) throw new Error('The hex string is not valid!');
    if (hex.length % 32) throw new Error(`Each rule is 16 bytes (32 hex digits), but the table has ${hex.length} digits.`);
    return [...hex].map((c) => parseInt(c, 16).toString(2).padStart(4, '0')).join('');
}

// Helper function to splice binary array and convert to decimal
function binSpliceToDec(binArray, len) {
    const result = binArray.splice(0, len);
    return parseInt(result.join(""), 2);
}

// GPON OMCI VLAN Table parser
export function vlanTableParse(hexString) {
    const binaryArray = hex2bin(hexString).split('');
    var result = new Array();
        
    while(binaryArray.length > 0) {
        var vlanRule = new Array();
            
        vlanRule.push(binSpliceToDec(binaryArray, 4));
        vlanRule.push(binSpliceToDec(binaryArray, 13));
        vlanRule.push(binSpliceToDec(binaryArray, 3));
        binaryArray.splice(0, 12); // Padding
        vlanRule.push( binSpliceToDec(binaryArray, 4));
        vlanRule.push(binSpliceToDec(binaryArray, 13));
        vlanRule.push(binSpliceToDec(binaryArray, 3));
        const extended = binSpliceToDec(binaryArray, 8); // DHCP filter, padding in the first versions of the standard
        vlanRule.push(binSpliceToDec(binaryArray, 4));
        vlanRule.push(binSpliceToDec(binaryArray, 2));
        binaryArray.splice(0, 10); // Padding
        vlanRule.push(binSpliceToDec(binaryArray, 4));
        vlanRule.push(binSpliceToDec(binaryArray, 13));
        vlanRule.push(binSpliceToDec(binaryArray, 3));
        binaryArray.splice(0, 12); // Padding
        vlanRule.push(binSpliceToDec(binaryArray, 4));
        vlanRule.push(binSpliceToDec(binaryArray, 13));
        vlanRule.push(binSpliceToDec(binaryArray, 3));
        
        vlanRule.push(extended);
        result.push(vlanRule);
    }
        
    return result;
}

/** The opposite of `vlanTableParse`. */
export function vlanTableBuild(rules) {
    const widths = [4, 13, 3, -12, 4, 13, 3, 8, 4, 2, -10, 4, 13, 3, -12, 4, 13, 3];
    return rules.map((rule) => {
        const values = [...rule.slice(0, 6), rule[14] ?? 0, ...rule.slice(6, 14)];
        const bits = widths.map((w) => (w < 0 ? '0'.repeat(-w) : values.shift().toString(2).padStart(w, '0'))).join('');
        return bits.match(/.{4}/g).map((b) => parseInt(b, 2).toString(16)).join('');
    }).join('\n');
}

const etherTypes = ['', 'IPv4', 'PPPoE', 'ARP', 'IPv6', 'EAPOL'];
const dhcp = ['', 'DHCPv4', 'DHCPv6'];
const list = (tags) => tags.map((t) => t.label).join(' + ') || 'untagged';
const vlan = (vid, from) => ({ vid, label: vid === null ? (from ?? 'any VLAN') : `VLAN ${vid}` });

/**
 * Meaning of a rule of `vlanTableParse`, in the upstream direction: `router` and `operator` are the tags on the two
 * sides of the stick, the outer one first; `vid` is `null` when the rule accepts any VLAN.
 */
export function vlanRuleExplain(rule) {
    const [outerPrio, outerVid, , innerPrio, innerVid, , type, remove, addOuterPrio, addOuterVid, , addInnerPrio, addInnerVid, , extended] = rule;
    if (rule.slice(7, 14).every((v, i) => v === [3, 15, 8191, 7, 15, 8191, 7][i])) {
        return { action: 'delete', router: [], operator: [], title: 'Deleted rule', text: 'This row deletes a rule from the table of the stick.', isDefault: false, etherType: '' };
    }
    const isDefault = (innerPrio === 14 || innerPrio === 15) && (outerPrio === 14 || outerPrio === 15) && !(innerPrio === 15 && (type || extended));
    const received = (vid) => vlan(vid < 4095 ? vid : null);
    const inner = received(innerPrio === 14 ? 4096 : innerVid);
    const outer = received(outerPrio === 14 ? 4096 : outerVid);
    const router = innerPrio === 15 ? [] : outerPrio === 15 ? [inner] : [outer, inner];

    const added = (vid) => {
        if (vid < 4095) return vlan(vid);
        const source = vid === 4097 ? outer : inner;
        return source.vid === null ? vlan(null, 'same VLAN') : source;
    };
    const tags = [];
    if (addOuterPrio !== 15) tags.push(added(addOuterVid));
    if (addInnerPrio !== 15) tags.push(added(addInnerVid));
    const operator = [...tags, ...router.slice(remove).map((t) => (t.vid === null ? vlan(null, 'same VLAN') : t))];

    const etherType = [type && (etherTypes[type] ?? `type ${type}`), extended && (dhcp[extended] ?? `criteria ${extended}`)].filter(Boolean).join(' ');
    const only = etherType ? ` ${etherType}` : '';
    const sends = router.length ? list(router) : 'untagged traffic';
    const same = operator.length === router.length && operator.every((t, i) => (t.vid === null ? t.label === 'same VLAN' && router[i].vid === null : t.vid === router[i].vid));
    let action = 'swap';
    let text = `changes it to ${list(operator)}`;
    if (remove === 3) [action, text] = ['discard', 'discards it'];
    else if (same) {
        const priority = [addOuterPrio, addInnerPrio].filter((p) => p < 8).join(' and ');
        [action, text] = ['pass', priority ? `keeps the VLAN and sets the priority to ${priority}` : 'passes it as it is'];
    }
    else if (!remove || !router.length) [action, text] = ['add', `adds ${list(tags)}`];
    else if (!tags.length) [action, text] = ['remove', operator.length ? `removes the outer tag and leaves ${list(operator)}` : 'removes the tag'];
    const title = router.length ? `${sends[0].toUpperCase()}${sends.slice(1)} at the router` : 'Untagged at the router';
    return {
        action,
        router,
        operator: remove === 3 ? [] : operator,
        etherType,
        isDefault,
        title: title + (only && `, only${only}`),
        text: `The router sends ${sends}${only && ` (${etherType})`} → the stick ${text}.`
    };
}

const filterPriority = { 8: 'any', 14: 'default rule', 15: 'no tag here' };
const treatmentPriority = { 8: 'copy from the inner tag', 9: 'copy from the outer tag', 10: 'from the DSCP', 15: 'do not add this tag' };
const filterVid = { 4096: 'any' };
const treatmentVid = { 4096: 'copy from the inner tag', 4097: 'copy from the outer tag' };
const filterTpid = { 0: 'any', 4: '0x8100', 5: 'input TPID', 6: 'input TPID, DE 0', 7: 'input TPID, DE 1' };
const treatmentTpid = {
    0: 'copy from the inner tag',
    1: 'copy from the outer tag',
    2: 'output TPID, DE from the inner tag',
    3: 'output TPID, DE from the outer tag',
    4: '0x8100',
    6: 'output TPID, DE 0',
    7: 'output TPID, DE 1'
};
const meanings = [
    filterPriority, filterVid, filterTpid, filterPriority, filterVid, filterTpid,
    { 0: 'any', 1: 'IPv4 (0x0800)', 2: 'PPPoE (0x8863, 0x8864)', 3: 'ARP (0x0806)', 4: 'IPv6 (0x86DD)', 5: 'EAPOL (0x888E)' },
    { 3: 'discard the frame' },
    treatmentPriority, treatmentVid, treatmentTpid, treatmentPriority, treatmentVid, treatmentTpid,
    { 0: 'any', 1: 'DHCPv4', 2: 'DHCPv6' }
];

/** Meaning of the special values of a field, by its position in the rule. */
export const vlanFieldMeaning = (index, value) => meanings[index][value] ?? '';

/** Three services on different VLANs, the untagged traffic and the default rules. */
export const vlanExample = vlanTableBuild([
    [15, 4096, 0, 8, 835, 0, 0, 1, 15, 0, 0, 8, 3310, 0],
    [15, 4096, 0, 8, 836, 0, 0, 1, 15, 0, 0, 8, 3578, 0],
    [15, 4096, 0, 8, 837, 0, 0, 0, 15, 0, 0, 8, 100, 0],
    [15, 4096, 0, 15, 4096, 0, 0, 0, 15, 0, 0, 0, 3320, 4],
    [15, 4096, 0, 14, 4096, 0, 0, 3, 15, 0, 0, 15, 0, 0],
    [14, 4096, 0, 14, 4096, 0, 0, 0, 15, 0, 0, 15, 0, 0]
]);
