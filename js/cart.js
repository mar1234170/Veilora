// Cart & Wishlist — LocalStorage
const CART_KEY = 'veilora_cart';
const WISH_KEY = 'veilora_wishlist';

let cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
let wishlist = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');

function saveCart(){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); renderCart(); }
function saveWish(){ localStorage.setItem(WISH_KEY, JSON.stringify(wishlist)); updateWishCount(); }

function addToCart(product){
  const existing = cart.find(i => i.id === product.id);
  if (existing) existing.qty += 1;
  else cart.push({ id: product.id, title: product.title, price: product.price, thumbnail: product.thumbnail, qty: 1 });
  saveCart();
  showToast(`✦ ${product.title} added to cart`);
}
function removeFromCart(id){ cart = cart.filter(i => i.id !== id); saveCart(); }
function updateQty(id, delta){
  const it = cart.find(i => i.id === id); if (!it) return;
  it.qty += delta;
  if (it.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart();
}
function clearCart(){ cart = []; saveCart(); showToast('Cart cleared'); }

function toggleWish(product){
  const i = wishlist.findIndex(p => p.id === product.id);
  if (i >= 0) { wishlist.splice(i,1); showToast('Removed from wishlist'); }
  else { wishlist.push({id:product.id,title:product.title,thumbnail:product.thumbnail,price:product.price}); showToast('♡ Added to wishlist'); }
  saveWish();
  document.querySelectorAll(`[data-fav="${product.id}"]`).forEach(b => b.classList.toggle('active'));
}
function isWished(id){ return wishlist.some(p => p.id === id); }
function updateWishCount(){
  const el = document.getElementById('wishCount');
  if (el) el.textContent = wishlist.length;
}

function renderCart(){
  const container = document.getElementById('cartItems');
  const countEl = document.getElementById('cartCount');
  const itemCountEl = document.getElementById('cartItemCount');
  const totalEl = document.getElementById('cartTotal');
  const totalItems = cart.reduce((s,i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s,i) => s + i.qty * i.price, 0);

  if (countEl) countEl.textContent = totalItems;
  if (itemCountEl) itemCountEl.textContent = totalItems;
  if (totalEl) totalEl.textContent = '$' + totalPrice.toFixed(2);

  if (!container) return;
  if (!cart.length){
    container.innerHTML = `<div class="text-center py-12 text-ink/60 dark:text-blush/60"><div class="text-5xl mb-3">🛍</div><p>Your cart is empty</p></div>`;
    return;
  }
  container.innerHTML = cart.map(i => `
    <div class="flex gap-4 bg-blush/40 dark:bg-[#221818] p-3 rounded-2xl">
      <img src="${i.thumbnail}" alt="${i.title}" class="w-20 h-20 object-cover rounded-xl"/>
      <div class="flex-1 min-w-0">
        <h4 class="text-sm font-medium truncate">${i.title}</h4>
        <p class="text-sand font-serif text-lg mt-1">$${i.price}</p>
        <div class="flex items-center gap-2 mt-2">
          <button onclick="updateQty(${i.id},-1)" class="w-7 h-7 rounded-full bg-white dark:bg-[#1a1414] border border-sand">−</button>
          <span class="text-sm w-6 text-center">${i.qty}</span>
          <button onclick="updateQty(${i.id},1)" class="w-7 h-7 rounded-full bg-white dark:bg-[#1a1414] border border-sand">+</button>
          <button onclick="removeFromCart(${i.id})" class="ml-auto text-xs text-ink/60 dark:text-blush/60 hover:text-sand">Remove</button>
        </div>
      </div>
    </div>
  `).join('');
}

function toggleCart(open){
  const sb = document.getElementById('cartSidebar');
  const ov = document.getElementById('cartOverlay');
  if (open) { sb.classList.remove('translate-x-full'); ov.classList.remove('hidden'); }
  else { sb.classList.add('translate-x-full'); ov.classList.add('hidden'); }
}
