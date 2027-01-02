import test from 'node:test';
import assert from 'node:assert/strict';
import { chipDie } from '../.vitepress/theme/lib/dies.js';

test('chipDie gives the die of the commercial names', () => {
    const names = {
        CA8271: ['Cortina CA8271S', 'CA8271NI', 'NLD0605APB'],
        CA8289: ['Cortina CA8289'],
        'Apollo MP': ['Realtek RTL9606', 'RTL9601', 'RTL9601-CG', 'RTL9607', 'RTL9602B'],
        RTL9601B: ['Realtek RTL9601B'],
        RTL9602C: ['Realtek RTL9601C', 'RTL9601CI', 'RTL9601D', 'RTL9601D-VA3', 'RTL9602C', 'RTL9602C-VA5'],
        RTL9603CVD: ['Realtek RTL9603CVD', 'RTL9603C-VD4', 'RTL9603CE-VD', 'RTL9602C-VD5'],
        RTL9607C: ['Realtek RTL9607C / RTL9607Cv2', 'RTL9607Cv2', 'RTL9607C-VB', 'RTL9603C', 'RTL9606C', 'RTL8198D'],
        RTL8277C: ['Realtek RTL9607DQ', 'RTL9607DM', 'RTL9615C', 'RTL9619', 'RTL8277C', 'CA8277C'],
        RTL9607F: ['Realtek RTL9607F', 'RTL9607FS'],
        unknown: ['Realtek RTL960x', 'RTL9607D', '']
    };
    for (const [die, models] of Object.entries(names)) for (const m of models) assert.equal(chipDie(m), die, m);
    assert.equal(chipDie(), 'unknown');
});
