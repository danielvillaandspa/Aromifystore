// First-party, opt-in measurement only. No personal data, cookies or external tags.
const key='aromify-visitor-consent-v2',session='aromify-visitor-session-v2',entry=session+'-entry';
const endpoint='https://metrics.shoparomify.store/events';
const copy={ar:['خصوصية الإحصاءات','نستخدم إحصاءات اختيارية لتحسين المتجر. يتم حفظ بيانات النشاط دون الاسم أو معلومات الدفع لمدة تصل إلى 90 يومًا.','السماح بالإحصاءات','رفض','إعدادات الإحصاءات'],he:['פרטיות ומדידה','איסוף סטטיסטיקה אופציונלי לשיפור החנות. נתוני הפעילות נשמרים עד 90 יום ללא שם או פרטי תשלום.','אישור מדידה','דחייה','הגדרות מדידה'],en:['Analytics privacy','Optional statistics help improve our store. Activity data is retained for up to 90 days without names or payment details.','Allow analytics','Decline','Analytics settings']};
const lang=()=>Object.hasOwn(copy,document.documentElement.lang)?document.documentElement.lang:'he';
const allowed=()=>{try{return !navigator.globalPrivacyControl&&localStorage.getItem(key)==='yes';}catch{return false;}};
function landing(){const route=document.documentElement.dataset.route||location.pathname;return /cart/i.test(route)?'cart':/product\//i.test(route)?'product':/products/i.test(route)?'products':/offer/i.test(route)?'offers':route==='/'||/home|index/i.test(route)?'home':'other';}
function source(){try{const h=new URL(document.referrer).hostname;if(h===location.hostname)return 'direct';if(/(^|\.)(facebook\.com|instagram\.com|t\.co|tiktok\.com)$/.test(h))return 'social';if(/(^|\.)(google\.[a-z.]+|bing\.com)$/.test(h))return 'search';return 'referral';}catch{return 'direct';}}
export function trackVisitor(name,product=null){
 try{if(window.__build||!allowed())return;
 let id=sessionStorage.getItem(session);if(!id){id=crypto.randomUUID();sessionStorage.setItem(session,id);}
 let first;try{first=JSON.parse(sessionStorage.getItem(entry));}catch{}
 if(!first){first={landing:landing(),source:source()};sessionStorage.setItem(entry,JSON.stringify(first));}
 void fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({id:crypto.randomUUID(),visitor:id,name,product:/^p[0-9]{1,4}$/.test(product||'')?product:null,consent:true,source:first.source,landing:first.landing,device:matchMedia('(max-width:760px)').matches?'mobile':'desktop'})}).catch(()=>{});
 }catch{}
}
let pageSent=false;
function page(){if(pageSent||!allowed())return;pageSent=true;trackVisitor('page_view');if(landing()==='product'){const id=document.querySelector('#product-detail-content [data-cart-add]')?.dataset.cartAdd;if(id)trackVisitor('product_view',id);}}
function mount(){
 if(navigator.globalPrivacyControl||window.__build||!document.body||document.getElementById('aromify-measurement'))return;
 const panel=document.createElement('details');panel.id='aromify-measurement';panel.className='footer-col';const summary=document.createElement('summary'),body=document.createElement('div'),title=document.createElement('strong'),text=document.createElement('p'),actions=document.createElement('div'),yes=document.createElement('button'),no=document.createElement('button');
 yes.type=no.type='button';yes.className='btn btn-gold';no.className='btn btn-ghost';actions.append(yes,no);body.append(title,text,actions);panel.append(summary,body);
 const footer=document.querySelector('.footer-grid')||document.querySelector('footer')||document.querySelector('main')||document.body;footer.append(panel);
 if(landing()==='cart'){panel.classList.add('store-note');yes.className=no.className='store-button';}
 function labels(){const c=copy[lang()];[title,text,yes,no,summary].forEach((n,i)=>n.textContent=c[i]);}
 labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 try{panel.open=localStorage.getItem(key)===null;}catch{panel.open=false;}
 yes.onclick=()=>{try{localStorage.setItem(key,'yes');panel.open=false;page();}catch{}};
 no.onclick=()=>{try{localStorage.setItem(key,'no');sessionStorage.removeItem(session);sessionStorage.removeItem(entry);pageSent=false;panel.open=false;}catch{}};
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;try{const u=new URL(a.href);if(u.protocol==='https:'&&['wa.me','api.whatsapp.com'].includes(u.hostname))trackVisitor('whatsapp_open');}catch{}});
 page();
}
mount();
