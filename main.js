// Taricents storefront interactivity
(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));

  const state = {
    products: [
      {id:'p1', title:'Amber Noir', type:'Men', price:12000, notes:['Woody','Spice','Vanilla'], img:'Amber Noir.jpeg'},
      {id:'p2', title:'Velvet Rose', type:'Women', price:9500, notes:['Floral','Vanilla'], img:'Velvet Rose.jpeg'},
      {id:'p3', title:'Citrus Veil', type:'Unisex', price:8800, notes:['Citrus','Floral'], img:'Citrus veil.jpeg'},
      {id:'p4', title:'Oud Majesty', type:'Men', price:18000, notes:['Woody','Spice'], img:'Oud Majesty.jpeg'},
      {id:'p5', title:'Jasmine Muse', type:'Women', price:11000, notes:['Floral'], img:'Jasmine Muse.jpeg'},
      {id:'p6', title:'Gilded Air', type:'Unisex', price:14000, notes:['Citrus','Woody'], img:'Gilded Air.jpeg'},
      {id:'p7', title:'Saffron Dusk', type:'Unisex', price:15000, notes:['Spice','Woody'], img:'Saffron Dusk.jpeg'},
      {id:'p8', title:'Marine Veil', type:'Men', price:8500, notes:['Citrus'], img:'Marine Veil.jpeg'},
      {id:'p9', title:'Garden Bloom', type:'Women', price:9900, notes:['Floral'], img:'Garden Bloom.jpeg'},
      {id:'p10', title:'Vanilla Smoke', type:'Unisex', price:13200, notes:['Vanilla','Woody'], img:'Vanilla Smoke.jpeg'},
      {id:'p11', title:'Cedar Isle', type:'Men', price:11800, notes:['Woody'], img:'Cedar Isle.jpeg'},
      {id:'p12', title:'Blush Petals', type:'Women', price:10500, notes:['Floral','Vanilla'], img:'Blush Petals.jpeg'},
      {id:'p13', title:'Citrus Ember', type:'Men', price:10200, notes:['Citrus','Spice'], img:'Citrus Ember.jpeg'},
      {id:'p14', title:'Ivory Musk', type:'Unisex', price:12500, notes:['Floral'], img:'Ivory Musk.jpeg'},
      {id:'p15', title:'Rose Gold', type:'Women', price:14500, notes:['Floral','Vanilla'], img:'Rose Gold.jpeg'},
      {id:'p16', title:'Spiced Oud', type:'Men', price:17500, notes:['Woody','Spice'], img:'Spiced Oud.jpeg'},
      {id:'p17', title:'Coco Drift', type:'Unisex', price:11200, notes:['Vanilla'], img:'Coco Drift.jpeg'},
      {id:'p18', title:'Citrus Bloom', type:'Women', price:9000, notes:['Citrus','Floral'], img:'Citrus Bloom.jpeg'},
      {id:'p19', title:'Noir Spice', type:'Men', price:13500, notes:['Spice'], img:'Noir Spice.jpeg'},
      {id:'p20', title:'Pearl Haze', type:'Unisex', price:10800, notes:['Floral'], img:'Pearl Haze.jpeg'},
      {id:'p21', title:'Velour Night', type:'Men', price:12800, notes:['Woody'], img:'Velour Night.jpeg'},
      {id:'p22', title:'Honey Fleur', type:'Women', price:11400, notes:['Floral','Vanilla'], img:'Honey Fleur.jpeg'},
      {id:'p23', title:'Citrine Mist', type:'Unisex', price:9400, notes:['Citrus'], img:'Citrine Mist.jpeg'},
      {id:'p24', title:'Santal Grain', type:'Men', price:16000, notes:['Woody','Vanilla'], img:'Santal Grain.jpeg'},
      {id:'p25', title:'Orchid Silk', type:'Women', price:12200, notes:['Floral'], img:'Orchid Silk.jpeg'},
      {id:'p26', title:'Gold Aura', type:'Unisex', price:15500, notes:['Citrus','Vanilla'], img:'Gold Aura.jpeg'}
    ],
    cart: loadCart(),
  };

  function loadCart(){
    try{ return JSON.parse(localStorage.getItem('taricents_cart')||'[]'); }catch{ return [] }
  }
  function saveCart(){ localStorage.setItem('taricents_cart', JSON.stringify(state.cart)); updateCartBadge(); }

  // UI refs
  const grid = $('#productGrid');
  const priceRange = $('#priceRange');
  const priceValue = $('#priceValue');
  const cartDrawer = $('#cartDrawer');
  const overlay = $('#overlay');
  const cartItems = $('#cartItems');
  const cartTotalEl = $('#cartTotal');
  const cartCount = $('#cartCount');

  // Render products
  function renderProducts(){
    if(!grid) return;
    const type = ($('input[name="type"]:checked')||{}).value || 'All';
    const notes = $$('input[name="note"]:checked').map(i=>i.value);
    const maxPrice = Number(priceRange?.value || 20000);
    const filtered = state.products.filter(p =>
      (type==='All' || p.type===type) &&
      (notes.length===0 || notes.every(n => p.notes.includes(n))) &&
      p.price <= maxPrice
    );
    grid.innerHTML = filtered.map(p => cardHTML(p)).join('') || emptyState();
    // add events
    $$('.product .add').forEach(btn=>btn.addEventListener('click', e=>{
      const id = e.currentTarget.getAttribute('data-id');
      addToCart(id);
    }));
  }

  function cardHTML(p){
    return `
      <article class="product">
        <div class="product-media">
          <img src="${p.img}" alt="${p.title}" loading="lazy" decoding="async" />
          <span class="tag">${p.type}</span>
        </div>
        <div class="product-body">
          <div class="product-title">${p.title}</div>
          <div class="product-notes">${p.notes.join(' • ')}</div>
        </div>
        <div class="product-foot">
          <div class="price">₦${p.price}</div>
          <button class="btn primary add" data-id="${p.id}">Add to Cart</button>
        </div>
      </article>`
  }
  function emptyState(){
    return `<div class="card" style="grid-column:1/-1; text-align:center">No perfumes match your filters.</div>`
  }

  // Cart
  function addToCart(id){
    const prod = state.products.find(p=>p.id===id); if(!prod) return;
    const found = state.cart.find(i=>i.id===id);
    if(found) found.qty += 1; else state.cart.push({id, qty:1});
    saveCart();
    openCart();
    renderCart();
  }
  function removeFromCart(id){ state.cart = state.cart.filter(i=>i.id!==id); saveCart(); renderCart(); }
  function setQty(id, qty){ const it = state.cart.find(i=>i.id===id); if(!it) return; it.qty = Math.max(1, qty); saveCart(); renderCart(); }
  function cartLines(){
    return state.cart.map(i=>({ ...state.products.find(p=>p.id===i.id), qty:i.qty }))
  }
  function cartTotal(){ return cartLines().reduce((s,l)=>s + l.price*l.qty, 0) }
  function updateCartBadge(){ const count = state.cart.reduce((s,i)=>s+i.qty,0); if(cartCount) cartCount.textContent = String(count); }
  function renderCart(){
    if(!cartItems) return;
    const lines = cartLines();
    cartItems.innerHTML = lines.map(l=>`
      <div class="cart-row">
        <img src="${l.img}" alt="${l.title}">
        <div>
          <div class="title">${l.title}</div>
          <div class="muted">₦${l.price}</div>
          <div class="qty">
            <button class="icon-btn" data-act="dec" data-id="${l.id}">-</button>
            <span>${l.qty}</span>
            <button class="icon-btn" data-act="inc" data-id="${l.id}">+</button>
            <button class="btn small danger" data-act="rm" data-id="${l.id}">🗑 </button>
          </div>
        </div>
        <div class="price">₦${l.price*l.qty}</div>
      </div>`).join('') || `<div class="card">Your cart is empty.</div>`;
    if(cartTotalEl) cartTotalEl.textContent = String(cartTotal());
    // attach row events
    $$('.cart-row [data-act]').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        const act = e.currentTarget.getAttribute('data-act');
        const id = e.currentTarget.getAttribute('data-id');
        const item = state.cart.find(i=>i.id===id);
        if(!item) return;
        if(act==='inc') setQty(id, item.qty+1);
        if(act==='dec') setQty(id, item.qty-1);
        if(act==='rm') removeFromCart(id);
      })
    })
  }

  // Drawer
  function openCart(){ cartDrawer?.classList.add('open'); overlay?.removeAttribute('hidden'); overlay.style.display='block'; }
  function closeCart(){ cartDrawer?.classList.remove('open'); overlay?.setAttribute('hidden',''); overlay.style.display='none'; }
  $('#openCart')?.addEventListener('click', openCart);
  $('#closeCart')?.addEventListener('click', closeCart);
  overlay?.addEventListener('click', closeCart);

  // Filters
  $$('#primary-menu .nav-link,[data-scroll]').forEach(a=>a.addEventListener('click', (e)=>{
    const href = e.currentTarget.getAttribute('href');
    if(href?.startsWith('#')){
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({behavior:'smooth', block:'start'});
    }
  }))
  $$('.filters input').forEach(i=> i.addEventListener('input', renderProducts));
  priceRange?.addEventListener('input', ()=>{ priceValue.textContent = priceRange.value; renderProducts(); })
  $('#clearFilters')?.addEventListener('click', ()=>{
    const all = $$('.filters input');
    all.forEach(i=>{
      if(i.type==='radio') i.checked = i.value==='All';
      if(i.type==='checkbox') i.checked = false;
    });
    if(priceRange){ priceRange.value = '20000'; priceValue.textContent = '20000'; }
    renderProducts();
  })

  // Collections cards filter shortcut
  $$('.collections-grid .card.clickable').forEach(c=>c.addEventListener('click', ()=>{
    const t = c.getAttribute('data-filter');
    const r = $$('input[name="type"]'); r.forEach(i=> i.checked = i.value===t);
    document.querySelector('#shop')?.scrollIntoView({behavior:'smooth'});
    renderProducts();
  }))

  // Mobile full-screen menu helpers
  const mqlMobile = window.matchMedia('(max-width: 600px)');
  function ensureMobileTop(menu){
    if(menu.querySelector('.mobile-menu-top')) return;
    const top = document.createElement('div');
    top.className = 'mobile-menu-top';
    top.innerHTML = `
      <div class="brand"><span class="logo-mark">T</span><span class="logo-text">Taricents</span></div>
      <button type="button" class="mobile-close">Close</button>
    `;
    menu.insertBefore(top, menu.firstChild);
    top.querySelector('.mobile-close')?.addEventListener('click', closeMobileMenu);
  }
  function openMobileMenu(){
    const menu = $('#primary-menu'); const btn = $('.nav-toggle');
    if(!menu) return;
    if(mqlMobile.matches){
      ensureMobileTop(menu);
      menu.classList.add('fullscreen','show');
      document.body.classList.add('no-scroll');
    } else {
      menu.classList.add('show');
    }
    btn?.setAttribute('aria-expanded','true');
  }
  function closeMobileMenu(){
    const menu = $('#primary-menu'); const btn = $('.nav-toggle');
    if(!menu) return;
    menu.classList.remove('show','halfpanel','fullscreen');
    document.body.classList.remove('no-scroll');
    btn?.setAttribute('aria-expanded','false');
  }
  // Toggle button
  $('.nav-toggle')?.addEventListener('click', ()=>{
    const menu = $('#primary-menu');
    if(menu.classList.contains('show')) closeMobileMenu(); else openMobileMenu();
  })
  // Close after navigating
  $$('#primary-menu a').forEach(a=> a.addEventListener('click', closeMobileMenu))
  // Clean up on resize
  mqlMobile.addEventListener('change', ()=>{ closeMobileMenu(); })

  // Contact form mock
  $('#contactForm')?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const s = $('#contactStatus'); s.textContent = 'Sending...';
    setTimeout(()=>{ s.textContent = 'Thank you. We will reach out shortly.' }, 700);
  })

  // Footer year
  const y = new Date().getFullYear();
  $('#year')?.replaceChildren(document.createTextNode(String(y)));

  // Initial render
  updateCartBadge();
  renderProducts();
  renderCart();

  // Expose for checkout
  window.__taricents = {
    getCart: () => JSON.parse(localStorage.getItem('taricents_cart')||'[]'),
    products: () => state.products,
    clearCart: () => { localStorage.removeItem('taricents_cart'); state.cart=[]; updateCartBadge(); renderCart(); }
  }
})();
