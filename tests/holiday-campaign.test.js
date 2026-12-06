import test from 'node:test';
import assert from 'node:assert/strict';
import {winterState} from '../assets/js/winter-2027.js';
const at=s=>Date.parse(s+'+02:00');
test('holiday campaign activation and expiry',()=>{assert.equal(winterState(at('2026-11-30T23:59:59')).active,false);assert.equal(winterState(at('2026-12-01T00:00:00')).active,true);assert.equal(winterState(at('2027-01-08T00:00:00')).active,false);});
test('countdown switches from Christmas to New Year without promising delivery',()=>{assert.equal(winterState(at('2026-12-24T00:00:00')).days,1);assert.equal(winterState(at('2026-12-25T00:00:00')).days,7);assert.equal(winterState(at('2027-01-01T00:00:00')).newYear,true);});
