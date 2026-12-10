// @ts-nocheck
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const route = readFileSync('src/routes/car-page/+page.svelte', 'utf8');
const queue = readFileSync('src/lib/carmode/requestsQueue.js', 'utf8');

test('queued requests retain their selected FIFO order', () => {
    assert.match(route, /const nextRequest = requests\[0\]/);
    assert.match(route, /currentTrack\.set\(nextRequest\);[\s\S]*?autoPlay\.playSelectedTrack\(nextRequest/);
    assert.match(queue, /return \{track: queue\[0\] \?\? null, queue: queue\.slice\(1\)\}/);
});
