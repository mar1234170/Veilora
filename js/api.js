// Veilora API layer — DummyJSON
const API_BASE = 'https://dummyjson.com';

async function fetchProducts(limit = 100) {
  try {
    const res = await fetch(`${API_BASE}/products?limit=${limit}`);
    if (!res.ok) throw new Error('Network error');
    const data = await res.json();
    return data.products.map(remapProduct);
  } catch (e) {
    console.error('fetchProducts', e);
    showToast('Failed to load products. Please retry.');
    return [];
  }
}

// Map DummyJSON products to "Veilora" modest-fashion labels for the demo
const VEILORA_NAMES = {
  beauty: { cat: 'Accessories', prefix: 'Silk' },
  fragrances: { cat: 'Accessories', prefix: 'Petal' },
  furniture: { cat: 'Abayas', prefix: 'Royal' },
  groceries: { cat: 'Accessories', prefix: 'Pearl' },
  'home-decoration': { cat: 'Hijabs', prefix: 'Velvet' },
  'kitchen-accessories': { cat: 'Hijabs', prefix: 'Chiffon' },
  laptops: { cat: 'Abayas', prefix: 'Noor' },
  'mens-shirts': { cat: 'Jilbabs', prefix: 'Madinah' },
  'mens-shoes': { cat: 'Abayas', prefix: 'Layali' },
  'mens-watches': { cat: 'Accessories', prefix: 'Amber' },
  'mobile-accessories': { cat: 'Accessories', prefix: 'Lumen' },
  motorcycle: { cat: 'Khimars', prefix: 'Sahara' },
  'skin-care': { cat: 'Accessories', prefix: 'Rose' },
  smartphones: { cat: 'Khimars', prefix: 'Aria' },
  'sports-accessories': { cat: 'Skirts', prefix: 'Hana' },
  sunglasses: { cat: 'Accessories', prefix: 'Sahar' },
  tablets: { cat: 'Dresses', prefix: 'Yasmin' },
  tops: { cat: 'Dresses', prefix: 'Zahra' },
  vehicle: { cat: 'Jilbabs', prefix: 'Falaq' },
  'womens-bags': { cat: 'Accessories', prefix: 'Mira' },
  'womens-dresses': { cat: 'Dresses', prefix: 'Zahra' },
  'womens-jewellery': { cat: 'Accessories', prefix: 'Lulu' },
  'womens-shoes': { cat: 'Accessories', prefix: 'Najma' },
  'womens-watches': { cat: 'Accessories', prefix: 'Qamar' }
};

function remapProduct(p) {
  const m = VEILORA_NAMES[p.category] || { cat: 'Dresses', prefix: 'Veilora' };
  return {
    id: p.id,
    title: `${m.prefix} ${capitalize(p.title.split(' ')[0])} ${m.cat.slice(0,-1)}`,
    description: p.description,
    price: p.price,
    rating: p.rating,
    stock: p.stock,
    thumbnail: p.thumbnail,
    images: p.images,
    category: m.cat,
    originalCategory: p.category
  };
}
function capitalize(s){return s ? s.charAt(0).toUpperCase()+s.slice(1).toLowerCase() : '';}

const VEILORA_CATEGORIES = [
  { name: 'Hijabs',     img: 'https://images.unsplash.com/photo-1611042553365-9b101441c135?w=600&q=80' },
  { name: 'Khimars',    img: 'https://images.unsplash.com/photo-1582142306909-195724d33ffc?w=600&q=80' },
  { name: 'Abayas',     img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80' },
  { name: 'Jilbabs',    img: 'https://images.unsplash.com/photo-1617922001439-4a2e6562f328?w=600&q=80' },
  { name: 'Dresses',    img: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80' },
  { name: 'Skirts',     img: 'https://images.unsplash.com/photo-1583496661160-fb5886a13d44?w=600&q=80' },
  { name: 'Accessories',img: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&q=80' },
  { name: 'New Season', img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80' }
];
