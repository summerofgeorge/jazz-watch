import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load} from 'cheerio';

const src=new URL('../src/',import.meta.url);
const read=file=>readFileSync(new URL(file,src));
test('Jazz Watch installs at the calendar and uses local phone icons',()=>{
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.name,'Jazz Watch');
  assert.equal(manifest.display,'standalone');
  for(const field of ['start_url','id','scope'])assert.equal(manifest[field],'./');
  const $=load(read('index.html'));
  const guide=$('#install');
  assert.equal(guide.find('summary').text(),'Add to your phone');
  assert.match(guide.text(),/iPhone · Safari/);
  assert.match(guide.text(),/Android · Chrome/);
  const png=(file,size)=>{
    assert.ok(file.startsWith('./'));
    const b=read(file);
    assert.equal(b.toString('ascii',1,4),'PNG');
    assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[size,size]);
  };
  png($('link[rel="apple-touch-icon"]').attr('href'),180);
  for(const [size,purpose] of [[192,'any'],[512,'any'],[512,'maskable']]){
    const icon=manifest.icons.find(e=>e.purpose===purpose&&e.sizes===size+'x'+size);
    assert.ok(icon,purpose+' icon '+size);
    png(icon.src,size);
  }
});
