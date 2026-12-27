/** The list of Peter-Pon (GPL-2.0-only): it is read by the browser from its repository and never copied into the site. */
export const repository = 'https://github.com/metal-stress/peter-pon-openwrt-falcon';
const path = 'main/tree/package/gpon/omci-utils-ng/src/src/presets/labels.json';
export const listUrl = `https://raw.githubusercontent.com/metal-stress/peter-pon-openwrt-falcon/${path}`;
export const listPage = `${repository}/blob/${path}`;

const ports = { 11: 'PPTP', 329: 'VEIP' };

/** The rows of the table. The cells are named "ME.attribute" or "ME.instance.attribute", and a missing one stays empty. */
export function parseIdentities(data) {
    if (!Array.isArray(data?.devices))
        throw new Error('The list has another format');
    return data.devices.filter((d) => d?.label).map((d) => {
        const cell = (key) => String(d.identity?.[key]?.text ?? d.identity?.[key]?.v ?? '');
        return {
            id: String(d.name ?? d.label),
            label: String(d.label),
            vendor: cell('256.1'),
            hardware: cell('256.2'),
            equipment: cell('257.1'),
            omcc: cell('257.2'),
            software: [...new Set([cell('7.0.1'), cell('7.1.1')])].filter(Boolean),
            port: ports[d.service_point?.class] ?? '',
            isps: Array.isArray(d.operators) ? d.operators.map(String) : [],
            source: String(d.src ?? '')
        };
    });
}

/** Every word must be in the row, in any column. */
export function searchIdentities(rows, text) {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return rows.filter((r) => {
        const all = [r.label, r.vendor, r.hardware, r.equipment, r.port, ...r.software, ...r.isps].join(' ').toLowerCase();
        return words.every((w) => all.includes(w));
    });
}
