import test from 'node:test';
import assert from 'node:assert/strict';
import {assembleMultipolygon} from './geo-multipolygon.mjs';
const parts=[{"type":"way","role":"outer","geometry":[{"lon":0,"lat":0},{"lon":4,"lat":0},{"lon":4,"lat":4}],"ref":1},{"type":"way","role":"outer","geometry":[{"lon":0,"lat":0},{"lon":0,"lat":4},{"lon":4,"lat":4}],"ref":2},{"type":"way","role":"inner","geometry":[{"lon":1,"lat":1},{"lon":2,"lat":1},{"lon":2,"lat":2},{"lon":1,"lat":2},{"lon":1,"lat":1}],"ref":3}];
test('stitch reversed member ways and preserve courtyard',()=>{const p=assembleMultipolygon(parts);assert.equal(p.length,1);assert.equal(p[0].length,2);assert.equal(p[0][0].length,5);});
test('reject incomplete rings',()=>assert.throws(()=>assembleMultipolygon([parts[0]]),/Unclosed/));
test('multiple separate outers',()=>assert.equal(assembleMultipolygon([{"type":"way","role":"outer","geometry":[{"lon":0,"lat":0},{"lon":4,"lat":0},{"lon":4,"lat":4}],"ref":1},{"type":"way","role":"outer","geometry":[{"lon":0,"lat":0},{"lon":0,"lat":4},{"lon":4,"lat":4}],"ref":2},{"type":"way","role":"inner","geometry":[{"lon":1,"lat":1},{"lon":2,"lat":1},{"lon":2,"lat":2},{"lon":1,"lat":2},{"lon":1,"lat":1}],"ref":3},{"type":"way","role":"outer","geometry":[{"lon":8,"lat":8},{"lon":9,"lat":8},{"lon":9,"lat":9},{"lon":8,"lat":8}],"ref":4}]).length,2));
