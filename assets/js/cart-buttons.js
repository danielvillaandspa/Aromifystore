import { getPrices, apiConfigured, money } from './store-api.js';
import { readCart, setQuantity, maxQuantity } from './cart-state.js';

let trackVisitor=()=>{};
import('./visitor-measurement.js').then(m=>{trackVisitor=m.trackVisitor;}).catch(()=>{});

const labels = {
  he: { added: 'נוסף לסל', limit: 'הכמות המרבית בסל', failed: 'שמירת הסל נכשלה' },
  ar: { added: 'تمت الإضافة للسلة', limit: 'وصلت للحد الأقصى في السلة', failed: 'تعذر حفظ السلة' },
  en: { added: 'Added to cart', limit: 'Maximum cart quantity', failed: 'Could not save the cart' },
};

function updateCount() {
  const count = Object.values(readCart()).reduce((total, quantity) => total + quantity, 0);
  document.querySelectorAll('[data-cart-count]').forEach((element) => {
    element.hidden = !count;
    element.textContent = count;
  });
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-cart-add]');
  if (!button) return;
  const id = button.dataset.cartAdd;
  const quantity = readCart()[id] || 0;
  const copy = labels[document.documentElement.lang] || labels.he;
  const added=quantity<maxQuantity&&setQuantity(id,quantity+1);
  const message = quantity >= maxQuantity ? copy.limit : added ? copy.added : copy.failed;
  if(added)trackVisitor('add_to_cart',id);
  const original = button.textContent;
  button.textContent = message;
  button.disabled = true;
  setTimeout(() => {
    button.textContent = original;
    button.disabled = false;
  }, 1100);
});

document.addEventListener('aromify-cart-change', updateCount);
window.addEventListener('storage', updateCount);
updateCount();

if (apiConfigured) {
  getPrices().then((prices) => {
    function renderPrices() {
      document.querySelectorAll('[data-live-price]').forEach((element) => {
        const price = prices[element.dataset.livePrice];
        if (!Number.isSafeInteger(price) || price < 0) return;
        const label = money(price);
        if (element.textContent !== label) element.textContent = label;
      });
    }
    renderPrices();
    new MutationObserver(renderPrices).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {}); // Keep the published prices if the price service is unavailable.
}

// Customer support link: no tracking, no admin assets, no changes to checkout.
function mountCustomerSupport(){
  const target=document.querySelector('.footer-contact')||document.querySelector('footer');
  if(!target||document.getElementById('aromify-live-support'))return;
  const a=document.createElement('a');a.id='aromify-live-support';a.className='btn btn-gold';a.target='_blank';a.rel='noopener noreferrer';
  const update=()=>{const lang=['ar','he','en'].includes(document.documentElement.lang)?document.documentElement.lang:'he';a.href='https://chat.shoparomify.store/?lang='+lang;a.textContent={ar:'محادثة الدعم المباشرة',he:'צ׳אט שירות לקוחות',en:'Live customer support'}[lang];};
  update();target.append(a);new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
mountCustomerSupport();
