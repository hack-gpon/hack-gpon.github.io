/**
 * Linux kernel and SDK registries, used by the `kernel`, `sdk` and `os` front matter keys of the
 * device pages and by the statistics page (see `.vitepress/pages.ts`).
 *
 * Release and end-of-life dates are the dates of the first and of the last tarball of each branch
 * on https://cdn.kernel.org/pub/linux/kernel/ (for 2.6.32, the `longterm` directory).
 * `eol: null` means the branch is still maintained upstream.
 */

/** Kernel branches. A 2.6 branch is named after its third number (`2.6.30`), the others after two. */
export const kernelBranches = {
  '2.6.30': { released: '2009-06-10', last: '2.6.30.10', eol: '2009-12-04' },
  '2.6.32': { released: '2009-12-03', last: '2.6.32.71', eol: '2016-03-12', lts: true },
  '2.6.34': { released: '2010-05-16', last: '2.6.34.15', eol: '2014-02-11', lts: true },
  '2.6.36': { released: '2010-10-20', last: '2.6.36.4', eol: '2011-02-17' },
  '3.4': { released: '2012-05-21', last: '3.4.113', eol: '2016-10-26', lts: true },
  '3.10': { released: '2013-06-30', last: '3.10.108', eol: '2017-11-05', lts: true },
  '3.16': { released: '2014-08-03', last: '3.16.85', eol: '2020-06-11', lts: true },
  '3.18': { released: '2014-12-08', last: '3.18.140', eol: '2019-05-16', lts: true },
  '4.1': { released: '2015-06-22', last: '4.1.52', eol: '2018-05-29', lts: true },
  '4.4': { released: '2016-01-10', last: '4.4.302', eol: '2022-02-03', lts: true },
  '4.9': { released: '2016-12-11', last: '4.9.337', eol: '2023-01-07', lts: true },
  '4.14': { released: '2017-11-12', last: '4.14.336', eol: '2024-01-10', lts: true },
  '4.19': { released: '2018-10-22', last: '4.19.325', eol: '2024-12-05', lts: true },
  '5.4': { released: '2019-11-25', last: '5.4.302', eol: '2025-12-03', lts: true },
  '5.10': { released: '2020-12-14', last: '5.10.276', eol: '2026-12-01', lts: true },
  '5.15': { released: '2021-10-31', last: '5.15.227', eol: '2026-12-01', lts: true },
  '6.1': { released: '2022-12-12', eol: null, lts: true },
  '6.6': { released: '2023-10-30', eol: null, lts: true },
  '6.12': { released: '2024-11-18', eol: null, lts: true },
  '6.18': { released: '2025-12-01', eol: null, lts: true }
}

/** The whole 2.6 series, for pages that only state "Linux 2.6". */
export const kernel26 = { released: '2003-12-18' }

/**
 * SDKs, by the exact name to use in the `sdk` key. `kernel` is set only when every device with a
 * documented kernel version agrees on it: the statistics then attribute that branch to the devices
 * of the SDK that do not document their kernel, and mark it as inferred.
 */
export const sdks = {
  'Realtek Luna SDK 1.7': { vendor: 'Realtek', kernel: '2.6.30' },
  'Realtek Luna SDK 1.9': { vendor: 'Realtek', kernel: '2.6.30' },
  'Realtek Luna SDK 3.3': { vendor: 'Realtek', kernel: '3.18' },
  'Realtek MSDK 4.8': { vendor: 'Realtek' },
  'Realtek Unified SDK 2.2': { vendor: 'Realtek' },
  'Realtek ASDK64 10.2': { vendor: 'Realtek' },
  'Lantiq FALC ON SDK': { vendor: 'Lantiq', kernel: '3.10' },
  'Cortina Saturn SDK': { vendor: 'Cortina Access' },
  'MaxLinear PRX SDK': { vendor: 'MaxLinear' },
  'Broadcom SDK': { vendor: 'Broadcom' },
  'EcoNet TCLinux': { vendor: 'EcoNet' },
  'Huawei Dopra Linux': { vendor: 'HiSilicon' }
}

/** Values of the `os` key: devices that do not run Linux. */
export const operatingSystems = ['linux', 'ecos', 'rtems', 'bare-metal']

const versionPattern = /^\d+\.\d+(\.\d+){0,2}$/

/**
 * Branch of a kernel version: `2.6.30.9` -> `2.6.30`, `3.10.49` -> `3.10`, `2.6` -> `2.6`.
 * Returns undefined for a malformed version.
 */
export function kernelBranch(version) {
  if (!versionPattern.test(version)) return undefined
  const parts = version.split('.')
  if (parts[0] === '2' && parts[1] === '6') return parts.length >= 3 ? parts.slice(0, 3).join('.') : '2.6'
  return parts.slice(0, 2).join('.')
}

/** Series used to group the statistics: `2.6.30` -> `2.6`, `3.10` -> `3.10`. */
export function kernelSeries(branch) {
  return branch.startsWith('2.6') ? '2.6' : branch
}

/** Parses the `kernel` key, a comma separated list of versions, e.g. `3.10.12, 3.10.49`. */
export function parseKernels(value) {
  if (value === undefined || value === null || value === '') return []
  return String(value)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
}

/**
 * Checks a version of the `kernel` key. Returns an error message, or undefined if the version is
 * valid and its branch is in the registry.
 */
export function checkKernel(version) {
  const branch = kernelBranch(version)
  if (!branch) return `"${version}" is not a kernel version, use the numbers only, e.g. 3.10.49`
  if (branch !== '2.6' && !kernelBranches[branch]) {
    return `kernel branch ${branch} is not in the registry, add it to .vitepress/theme/lib/kernel.js`
  }
  return undefined
}

/** Release date, end of life and maintained flag of a series, as of `today` (YYYY-MM-DD). */
export function seriesInfo(series, today) {
  const branches = Object.entries(kernelBranches).filter(([b]) => kernelSeries(b) === series)
  const released = series === '2.6' ? kernel26.released : branches[0]?.[1].released
  const eols = branches.map(([, b]) => b.eol)
  const maintained = eols.some((e) => e === null || e > today)
  const eol = maintained ? null : eols.sort().at(-1) ?? null
  return { released, eol, maintained }
}

/** Sort key of a series or branch: `2.6.30` < `3.4` < `3.10` < `4.4`. */
export function compareVersions(a, b) {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? -1) - (pb[i] ?? -1)
    if (d) return d
  }
  return 0
}
