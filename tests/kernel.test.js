import test from 'node:test';
import assert from 'node:assert/strict';
import {
    checkKernel,
    compareVersions,
    kernelBranch,
    kernelBranches,
    kernelSeries,
    parseKernels,
    sdks,
    seriesInfo
} from '../.vitepress/theme/lib/kernel.js';

test('kernelBranch keeps the third number only for 2.6', () => {
    assert.equal(kernelBranch('2.6.30.9'), '2.6.30');
    assert.equal(kernelBranch('2.6.36'), '2.6.36');
    assert.equal(kernelBranch('2.6'), '2.6');
    assert.equal(kernelBranch('3.10.49'), '3.10');
    assert.equal(kernelBranch('4.14.275'), '4.14');
    assert.equal(kernelBranch('5.10'), '5.10');
});

test('kernelBranch rejects anything that is not a plain version', () => {
    for (const bad of ['3', 'Linux 3.10', '3.10.49-rt', '4.14.275.saturn2', 'v4.4', '']) {
        assert.equal(kernelBranch(bad), undefined, bad);
    }
});

test('kernelSeries groups the 2.6 branches', () => {
    assert.equal(kernelSeries('2.6.30'), '2.6');
    assert.equal(kernelSeries('2.6'), '2.6');
    assert.equal(kernelSeries('3.18'), '3.18');
});

test('parseKernels splits a comma separated list', () => {
    assert.deepEqual(parseKernels('3.10.12, 3.10.49'), ['3.10.12', '3.10.49']);
    assert.deepEqual(parseKernels('4.4'), ['4.4']);
    assert.deepEqual(parseKernels(undefined), []);
    assert.deepEqual(parseKernels(''), []);
    assert.deepEqual(parseKernels(4.4), ['4.4']);
});

test('checkKernel accepts known branches and explains the errors', () => {
    assert.equal(checkKernel('2.6.30.9'), undefined);
    assert.equal(checkKernel('2.6'), undefined);
    assert.equal(checkKernel('6.18.68'), undefined);
    assert.match(checkKernel('Linux 3.10'), /not a kernel version/);
    assert.match(checkKernel('3.2.1'), /not in the registry/);
});

test('seriesInfo computes the end of life as of a date', () => {
    assert.deepEqual(seriesInfo('3.10', '2026-12-16'), { released: '2013-06-30', eol: '2017-11-05', maintained: false });
    // 5.10 was maintained until 1 December 2026
    assert.equal(seriesInfo('5.10', '2026-11-30').maintained, true);
    assert.equal(seriesInfo('5.10', '2026-12-16').maintained, false);
    assert.equal(seriesInfo('6.18', '2026-12-16').maintained, true);
    // the 2.6 series ends with its last long term branch, 2.6.32
    assert.deepEqual(seriesInfo('2.6', '2026-12-16'), { released: '2003-12-18', eol: '2016-03-12', maintained: false });
});

test('compareVersions orders branches numerically', () => {
    const sorted = ['4.14', '3.10', '2.6.30', '4.4', '3.4', '2.6'].sort(compareVersions);
    assert.deepEqual(sorted, ['2.6', '2.6.30', '3.4', '3.10', '4.4', '4.14']);
});

test('the registries are consistent', () => {
    for (const [branch, info] of Object.entries(kernelBranches)) {
        assert.match(info.released, /^\d{4}-\d{2}-\d{2}$/, branch);
        if (info.eol !== null) assert.ok(info.eol > info.released, branch);
        if (info.last) assert.equal(kernelBranch(info.last), branch);
    }
    for (const [name, sdk] of Object.entries(sdks)) {
        if (sdk.kernel) assert.ok(kernelBranches[sdk.kernel], `${name}: unknown branch ${sdk.kernel}`);
    }
});
