// Veilora — main controller
const state = {
  allProducts: [],
  filtered: [],
  search: '',
  category: '',
  maxPrice: 2000,
  minRating: 0,
  sort: 'default',
};

document.addEventListener('DOMContentLoaded', init);

async function init(){
  initTheme();
  renderCategories();
  renderTestimonials();
  setupEventListeners();
  setupReveal();
  renderCart();
  updateWishCount();
  updateAuthUI();
  await loadProducts();
}

async function loadProducts(){
  showSkeletons('productsGrid', 6);
  showSkeletons('bestGrid', 4);
  showSkeletons('carousel', 4, true);
  const products = await fetchProducts(100);
  state.allProducts = products;
  state.filtered = products;
  populateCategoryFilter();
  renderProducts();
  renderBestSellers();
  renderCarousel();
}

function showSkeletons(id, n, horizontal=false){
  const el = document.getElementById(id); if (!el) return;
  el.innerHTML = Array.from({length:n}).map(() =>
    `<div class="skeleton ${horizontal?'min-w-[260px] h-80':'h-80'}"></div>`
  ).join('');
}

/* ---------- Categories ---------- */
function renderCategories(){
  const grid = document.getElementById('categoriesGrid');
  grid.innerHTML = VEILORA_CATEGORIES.map(c => `
    <div class="cat-card reveal" onclick="filterByCategory('${c.name}')">
      <img src="${c.img}" alt="${c.name}" loading="lazy"/>
      <div class="overlay">
        <span class="text-xs tracking-widest opacity-80">Collection</span>
        <h3 class="font-serif text-2xl">${c.name}</h3>
        <span class="text-xs opacity-70" id="cat-count-${c.name}">—</span>
      </div>
    </div>
  `).join('');
}
function filterByCategory(cat){
  state.category = (cat === state.category) ? '' : cat;
  document.getElementById('filterCategory').value = state.category;
  document.getElementById('shop').scrollIntoView({behavior:'smooth'});
  renderProducts();
}

function populateCategoryFilter(){
  const cats = [...new Set(state.allProducts.map(p => p.category))].sort();
  const sel = document.getElementById('filterCategory');
  sel.innerHTML = '<option value="">All Categories</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join('');
  // update category counts
  cats.forEach(c => {
    const el = document.getElementById('cat-count-' + c);
    if (el) el.textContent = `${state.allProducts.filter(p=>p.category===c).length} items`;
  });
}

/* ---------- Products ---------- */
function renderProducts(){
  let list = [...state.allProducts];
  if (state.search) list = list.filter(p => p.title.toLowerCase().includes(state.search) || p.description.toLowerCase().includes(state.search) || p.category.toLowerCase().includes(state.search));
  if (state.category) list = list.filter(p => p.category === state.category);
  list = list.filter(p => p.price <= state.maxPrice && p.rating >= state.minRating);

  switch(state.sort){
    case 'priceAsc': list.sort((a,b)=>a.price-b.price); break;
    case 'priceDesc': list.sort((a,b)=>b.price-a.price); break;
    case 'rating': list.sort((a,b)=>b.rating-a.rating); break;
    case 'newest': list.sort((a,b)=>b.id-a.id); break;
  }
  state.filtered = list;

  const grid = document.getElementById('productsGrid');
  const empty = document.getElementById('noResults');
  if (!list.length){ grid.innerHTML=''; empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  grid.innerHTML = list.slice(0, 18).map(productCard).join('');
}

function productCard(p){
  return `
  <article class="product-card reveal">
    <div class="img-wrap">
      <img src="${p.thumbnail}" alt="${p.title}" loading="lazy"/>
      <button class="fav-btn ${isWished(p.id)?'active':''}" data-fav="${p.id}" onclick='toggleWish(${JSON.stringify(p).replace(/'/g,"&apos;")})' aria-label="Wishlist">
        <svg width="18" height="18" fill="${isWished(p.id)?'white':'none'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
      </button>
      <button onclick='openQuickView(${JSON.stringify(p).replace(/'/g,"&apos;")})' class="absolute bottom-3 left-3 right-3 py-2 bg-white/95 dark:bg-[#1a1414]/95 rounded-full text-xs font-medium opacity-0 group-hover:opacity-100 transition" style="opacity:0;transition:opacity .3s" onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0">Quick View</button>
    </div>
    <div class="p-5">
      <p class="text-xs tracking-widest text-sand uppercase">${p.category}</p>
      <h3 class="font-serif text-lg mt-1 leading-tight truncate">${p.title}</h3>
      <p class="text-xs text-ink/60 dark:text-blush/60 mt-1 line-clamp-2">${p.description}</p>
      <div class="flex items-center gap-1 mt-2 text-xs">
        ${renderStars(p.rating)}
        <span class="ml-1 text-ink/60 dark:text-blush/60">(${p.rating.toFixed(1)})</span>
        <span class="ml-auto text-ink/50 dark:text-blush/50">${p.stock} in stock</span>
      </div>
      <div class="flex items-center justify-between mt-4">
        <span class="font-serif text-2xl">$${p.price}</span>
        <button onclick='addToCart(${JSON.stringify(p).replace(/'/g,"&apos;")})' class="btn-primary !py-2 !px-4 text-xs">Add To Cart</button>
      </div>
    </div>
  </article>`;
}
function renderStars(r){
  const full = Math.floor(r); const half = r - full >= .5;
  let html = '';
  for (let i=0;i<5;i++){
    html += `<svg width="12" height="12" fill="${i<full || (i===full && half)?'#DDBEA9':'none'}" stroke="#DDBEA9" stroke-width="1.5" viewBox="0 0 24 24"><path d="M12 2l3.1 6.3 7 1-5 4.9 1.2 7L12 17.8 5.7 21.2 7 14.2 2 9.3l7-1z"/></svg>`;
  }
  return html;
}

function renderBestSellers(){
  const top = [...state.allProducts].sort((a,b)=>b.rating-a.rating).slice(0,4);
  document.getElementById('bestGrid').innerHTML = top.map(productCard).join('');
}

let carouselOffset = 0;
function renderCarousel(){
  const items = [...state.allProducts].sort((a,b)=>b.id-a.id).slice(0,10);
  document.getElementById('carousel').innerHTML = items.map(p =>
    `<div class="min-w-[260px] sm:min-w-[300px]">${productCard(p)}</div>`
  ).join('');
}
function slideCarousel(dir){
  const car = document.getElementById('carousel');
  const w = car.children[0]?.offsetWidth + 20 || 320;
  carouselOffset = Math.max(0, Math.min(carouselOffset + dir*w, w * (car.children.length - 3)));
  car.style.transform = `translateX(-${carouselOffset}px)`;
}

/* ---------- Quick View ---------- */
function openQuickView(p){
  document.getElementById('quickViewContent').innerHTML = `
    <div class="grid sm:grid-cols-2 gap-6">
      <img src="${p.thumbnail}" class="w-full h-80 object-cover rounded-2xl"/>
      <div>
        <p class="text-xs tracking-widest text-sand uppercase">${p.category}</p>
        <h3 class="font-serif text-3xl mt-2">${p.title}</h3>
        <div class="flex items-center gap-1 mt-2">${renderStars(p.rating)}<span class="ml-1 text-sm text-ink/60">(${p.rating.toFixed(1)})</span></div>
        <p class="mt-4 text-sm text-ink/70 dark:text-blush/70">${p.description}</p>
        <div class="mt-6 flex items-center justify-between">
          <span class="font-serif text-4xl">$${p.price}</span>
          <span class="text-xs text-sand">${p.stock} left</span>
        </div>
        <button onclick='addToCart(${JSON.stringify(p).replace(/'/g,"&apos;")});closeModal("quickView")' class="btn-primary w-full mt-6 py-3">Add To Cart</button>
      </div>
    </div>`;
  openModal('quickView');
}

/* ---------- Testimonials ---------- */
const TESTIMONIALS = [
  { name: 'Amira K.', img:'https://i.pravatar.cc/100?img=47', rating:5, text:'Absolutely in love with my Veilora abaya — the fabric is divine and the cut is so flattering!' },
  { name: 'Layla R.', img:'https://i.pravatar.cc/100?img=45', rating:5, text:'Beautiful packaging, fast shipping, and the hijabs feel like a dream. My new favourite store.' },
  { name: 'Noor S.',  img:'https://i.pravatar.cc/100?img=44', rating:4.5, text:'Modesty without compromising on style. Every piece feels intentional and elegant.' }
];
function renderTestimonials(){
  document.getElementById('testimonials').innerHTML = TESTIMONIALS.map(t => `
    <div class="bg-white dark:bg-[#2a1e1e] rounded-2xl p-6 shadow-md reveal hover:shadow-xl transition">
      <div class="flex items-center gap-1">${renderStars(t.rating)}</div>
      <p class="mt-4 text-sm text-ink/70 dark:text-blush/70 italic">"${t.text}"</p>
      <div class="flex items-center gap-3 mt-5">
        <img src="${t.img}" class="w-12 h-12 rounded-full object-cover"/>
        <div><div class="font-medium">${t.name}</div><div class="text-xs text-sand">Verified Customer</div></div>
      </div>
    </div>
  `).join('');
}

/* ---------- Events ---------- */
function setupEventListeners(){
  document.getElementById('menuToggle').onclick = () => document.getElementById('mobileMenu').classList.toggle('hidden');
  document.getElementById('searchToggle').onclick = () => document.getElementById('searchBar').classList.toggle('hidden');
  document.getElementById('cartBtn').onclick = () => toggleCart(true);
  document.getElementById('wishBtn').onclick = () => showToast(wishlist.length ? `${wishlist.length} item(s) in your wishlist` : 'Wishlist is empty');
  document.getElementById('loginBtn').onclick = () => openModal('loginModal');
  document.getElementById('registerBtn').onclick = () => openModal('registerModal');
  document.getElementById('themeToggle').onclick = toggleTheme;

  document.getElementById('searchInput').addEventListener('input', e => debouncedSearch(e.target.value));
  document.getElementById('filterCategory').onchange = e => { state.category = e.target.value; renderProducts(); };
  document.getElementById('filterPrice').oninput = e => { state.maxPrice = +e.target.value; document.getElementById('priceVal').textContent = '$' + e.target.value; renderProducts(); };
  document.getElementById('filterRating').onchange = e => { state.minRating = +e.target.value; renderProducts(); };
  document.getElementById('filterSort').onchange = e => { state.sort = e.target.value; renderProducts(); };

  document.getElementById('loginForm').addEventListener('submit', e => { e.preventDefault(); handleLogin(e.target); });
  document.getElementById('registerForm').addEventListener('submit', e => { e.preventDefault(); handleRegister(e.target); });
  document.getElementById('newsletterForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail').value;
    const msg = document.getElementById('newsletterMsg');
    if (!validateEmail(email)) { msg.textContent='Please enter a valid email'; msg.className='mt-3 text-sm text-red-500'; return; }
    msg.textContent='✦ Thank you for subscribing!'; msg.className='mt-3 text-sm text-sand';
    e.target.reset();
  });

  // Smooth scroll + active nav
  document.querySelectorAll('.nav-link').forEach(a => {
    a.addEventListener('click', () => {
      document.querySelectorAll('.nav-link').forEach(x => x.classList.remove('active'));
      a.classList.add('active');
      document.getElementById('mobileMenu').classList.add('hidden');
    });
  });

  // Back to top
  const backTop = document.getElementById('backTop');
  window.addEventListener('scroll', () => {
    backTop.classList.toggle('hidden', window.scrollY < 400);
  });
  backTop.onclick = () => window.scrollTo({top:0, behavior:'smooth'});

  // Section observer for active nav
  const sections = document.querySelectorAll('section[id]');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting){
        const id = en.target.id;
        document.querySelectorAll('.nav-link').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => obs.observe(s));
}

function resetFilters(){
  state.search=''; state.category=''; state.maxPrice=2000; state.minRating=0; state.sort='default';
  document.getElementById('filterCategory').value='';
  document.getElementById('filterPrice').value=2000;
  document.getElementById('priceVal').textContent='$2000';
  document.getElementById('filterRating').value=0;
  document.getElementById('filterSort').value='default';
  document.getElementById('searchInput').value='';
  renderProducts();
}

/* ---------- Reveal on scroll ---------- */
function setupReveal(){
  const obs = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('visible'); obs.unobserve(e.target); }}), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
  // Observe future reveals (cards)
  new MutationObserver(() => document.querySelectorAll('.reveal:not(.visible)').forEach(el => obs.observe(el)))
    .observe(document.body, {childList:true, subtree:true});
}

/* ---------- Theme ---------- */
function initTheme(){
  const saved = localStorage.getItem('veilora_theme');
  if (saved === 'dark') { document.documentElement.classList.add('dark'); document.getElementById('iconSun').classList.remove('hidden'); document.getElementById('iconMoon').classList.add('hidden'); }
}
function toggleTheme(){
  document.documentElement.classList.toggle('dark');
  const isDark = document.documentElement.classList.contains('dark');
  localStorage.setItem('veilora_theme', isDark ? 'dark' : 'light');
  document.getElementById('iconSun').classList.toggle('hidden', !isDark);
  document.getElementById('iconMoon').classList.toggle('hidden', isDark);
}

/* ---------- Modal ---------- */
function openModal(id){ document.getElementById(id).classList.remove('hidden'); }
function closeModal(id){ document.getElementById(id).classList.add('hidden'); }
document.addEventListener('click', e => {
  if (e.target.classList && e.target.classList.contains('modal')) e.target.classList.add('hidden');
});

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2400);
}
