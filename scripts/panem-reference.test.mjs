import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

test('Panem: preserva la referencia original del sinsajo y su procedencia',()=>{
  const root=new URL('../public/brands/axl-rivera/projects/panem-sistema-de-poder/',import.meta.url);
  const ref=JSON.parse(readFileSync(new URL('references/provenance.json',root),'utf8'));
  const bytes=readFileSync(new URL(ref.file,root));
  assert.equal(ref.file,'references/mockingjay-2012.jpg');
  assert.equal(bytes.length,54347);
  assert.deepEqual([...bytes.subarray(0,3)],[255,216,255]);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'05ea9b8b6694487f3d15b2e7d8cdd8c83b47f3ea23a16515be96b712021a9258');
  assert.equal(ref.sha256,'05ea9b8b6694487f3d15b2e7d8cdd8c83b47f3ea23a16515be96b712021a9258');
  assert.match(ref.rights,/revisión de derechos/i);
});
