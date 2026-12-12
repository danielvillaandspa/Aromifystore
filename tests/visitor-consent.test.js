import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

test('consent gates product, quote and WhatsApp events without sending customer details',async t=>{
 const dom=new JSDOM('<html lang="ar" data-route="product/example"><body><aside hidden><button data-cart-add="p1"></button></aside><main id="product-detail-content"><button data-cart-add="p8"></button><a href="https://wa.me/000?text=private">Order</a></main></body></html>',{url:'https://shoparomify.store/product-example.html'});
 const w=dom.window,calls=[],globals={window:w,document:w.document,navigator:w.navigator,localStorage:w.localStorage,sessionStorage:w.sessionStorage,MutationObserver:w.MutationObserver,matchMedia:()=>({matches:true}),fetch:async (url,opts)=>calls.push(JSON.parse(opts.body))};
 for(const [key,value] of Object.entries(globals)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 t.after(()=>w.close());
 const {trackVisitor}=await import('../assets/js/visitor-measurement.js');
 const [allow,revoke]=document.querySelectorAll('#aromify-measurement button');
 trackVisitor('checkout');assert.equal(calls.length,0);allow.click();
 assert.equal(calls[1].product,'p8');trackVisitor('checkout');
 const a=document.querySelector('a');a.onclick=e=>e.preventDefault();a.click();
 assert.deepEqual(calls.map(x=>x.name),['page_view','product_view','checkout','whatsapp_open']);
 assert.equal(new Set(calls.map(x=>x.visitor)).size,1);assert(!JSON.stringify(calls).includes('private'));
 revoke.click();trackVisitor('checkout');assert.equal(calls.length,4);
 Object.defineProperty(navigator,'globalPrivacyControl',{value:true});allow.click();trackVisitor('checkout');assert.equal(calls.length,4);
});
