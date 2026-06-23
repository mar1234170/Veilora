// Search with debounce + suggestions
let searchTimeout;
function debouncedSearch(value){
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => performSearch(value), 250);
}
function performSearch(q){
  state.search = q.trim().toLowerCase();
  renderProducts();
  renderSuggestions(state.search);
}
function renderSuggestions(q){
  const box = document.getElementById('suggestions');
  if (!q) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  const matches = state.allProducts
    .filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    .slice(0, 6);
  if (!matches.length) { box.classList.add('hidden'); return; }
  box.innerHTML = matches.map(p => `
    <button class="w-full flex items-center gap-3 p-3 hover:bg-blush/60 dark:hover:bg-[#3a2a2a] text-left" onclick="jumpToProduct(${p.id})">
      <img src="${p.thumbnail}" class="w-10 h-10 rounded-lg object-cover"/>
      <div class="flex-1 min-w-0">
        <div class="text-sm font-medium truncate">${p.title}</div>
        <div class="text-xs text-ink/60 dark:text-blush/60">${p.category} · $${p.price}</div>
      </div>
    </button>
  `).join('');
  box.classList.remove('hidden');
}
function jumpToProduct(id){
  const p = state.allProducts.find(x => x.id === id);
  if (p) openQuickView(p);
  document.getElementById('suggestions').classList.add('hidden');
}
