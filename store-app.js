/* ===========================================================
   FLUX FIT — Storefront App Logic
=========================================================== */

let activeFilter = "all";
let selectedPayMethod = "bkash";

function $(sel) { return document.querySelector(sel); }
function $all(sel) { return document.querySelectorAll(sel); }

function money(n) {
  return "৳" + Number(n).toLocaleString("en-BD");
}

function showToast(msg) {
  const t = $("#toast");
  $("#toastMsg").textContent = msg;
  t.classList.add("show");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Page switching ---------- */
function showPage(page) {
  $("#page-home").classList.toggle("hidden", page !== "home");
  $("#page-admin").classList.toggle("hidden", page !== "admin");
  if (page === "admin" && window.renderAdmin) {
    renderAdmin();
  }
  if (page === "home") {
    renderStorefront();
  }
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function filterAndShow(catId) {
  activeFilter = catId;
  showPage("home");
  $all("nav.main a").forEach(a => {
    a.classList.toggle("active", a.dataset.cat === catId);
  });
}

/* ---------- Theme application ---------- */
function applyTheme() {
  const s = DB.getSettings();
  const root = document.documentElement.style;
  root.setProperty("--bg", s.theme.bg);
  root.setProperty("--ink", s.theme.ink);
  root.setProperty("--accent", s.theme.accent);
  // shop name / branding
  $all(".logo span:not(.dot)").forEach(el => {
    el.innerHTML = `${s.shopName.toUpperCase()}<small>${s.tagline}</small>`;
  });
  $("#announceBar").textContent = s.deliveryNote || "";
  $("#footPhone").textContent = "ফোন: " + (s.phone || "যোগ করা হয়নি");
  $("#footEmail").textContent = "ইমেইল: " + (s.email || "যোগ করা হয়নি");
  $("#footAddr").textContent = "ঠিকানা: " + (s.address || "যোগ করা হয়নি");

  // payment chips in footer reflect enabled methods
  const chipsWrap = document.querySelector(".pay-icons");
  if (chipsWrap) {
    chipsWrap.innerHTML = "";
    if (s.payments.bkash.enabled) chipsWrap.innerHTML += `<span class="pay-chip bkash">bKash</span>`;
    if (s.payments.nagad.enabled) chipsWrap.innerHTML += `<span class="pay-chip nagad">Nagad</span>`;
    if (s.payments.cod.enabled) chipsWrap.innerHTML += `<span class="pay-chip cod">Cash on Delivery</span>`;
  }
}

/* ---------- Category strip ---------- */
function renderCatStrip() {
  const cats = DB.getCategories();
  const strip = $("#catStrip");
  let html = `<a href="#" class="cat-pill ${activeFilter==='all'?'active':''}" onclick="filterAndShow('all')">সব</a>`;
  cats.forEach(c => {
    html += `<a href="#" class="cat-pill ${activeFilter===c.id?'active':''}" onclick="filterAndShow('${c.id}')">${c.name}</a>`;
  });
  strip.innerHTML = html;

  // also refresh top nav links to match categories (first 3 shown)
  const nav = document.querySelector("nav.main");
  let navHtml = `<a href="#" data-cat="all" class="${activeFilter==='all'?'active':''}" onclick="filterAndShow('all')">সব প্রোডাক্ট</a>`;
  cats.slice(0, 4).forEach(c => {
    navHtml += `<a href="#" data-cat="${c.id}" class="${activeFilter===c.id?'active':''}" onclick="filterAndShow('${c.id}')">${c.name}</a>`;
  });
  nav.innerHTML = navHtml;
}

/* ---------- Product grid ---------- */
function renderStorefront() {
  applyTheme();
  renderCatStrip();

  const all = DB.getProducts();
  const cats = DB.getCategories();
  const filtered = activeFilter === "all" ? all : all.filter(p => p.category === activeFilter);

  const catName = activeFilter === "all" ? "সব প্রোডাক্ট" : (cats.find(c => c.id === activeFilter)?.name || activeFilter);
  $("#gridTitle").textContent = catName;
  $("#gridCount").textContent = filtered.length + " আইটেম";

  const grid = $("#productGrid");

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>এখনো কোনো প্রোডাক্ট নেই</h3>
        <p>অ্যাডমিন প্যানেল থেকে প্রোডাক্ট যোগ করো — শার্ট, ক্যাপ বা গ্যাজেট।</p>
        <a href="#" class="btn btn-outline" style="margin-top:18px;" onclick="showPage('admin')">অ্যাডমিন প্যানেলে যাও →</a>
      </div>`;
    updateCartCount();
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const catLabel = cats.find(c => c.id === p.category)?.name || p.category;
    let badge = "";
    if (p.stock <= 0) badge = `<span class="badge out">স্টক আউট</span>`;
    else if (p.stock <= (p.lowStockAt || 5)) badge = `<span class="badge low">স্টক কম</span>`;
    const imgContent = p.image
      ? `<img src="${p.image}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;">`
      : `<span class="ph">ছবি নেই</span>`;
    return `
      <div class="card">
        <div class="card-img">
          ${imgContent}
          <div class="card-img-hoverline"></div>
          ${badge}
        </div>
        <div class="card-body">
          <span class="card-cat">${catLabel}</span>
          <span class="card-title">${p.name}</span>
          <div class="card-price">
            <span>${money(p.price)}</span>
            <button class="add-btn" ${p.stock<=0?'disabled':''} onclick="addToCart('${p.id}')" title="কার্টে যোগ করো">+</button>
          </div>
        </div>
      </div>`;
  }).join("");

  updateCartCount();
}

/* ---------- Cart ---------- */
function addToCart(productId) {
  const products = DB.getProducts();
  const product = products.find(p => p.id === productId);
  if (!product || product.stock <= 0) {
    showToast("এই প্রোডাক্ট স্টকে নেই");
    return;
  }
  const cart = DB.getCart();
  const existing = cart.find(c => c.id === productId);
  if (existing) {
    if (existing.qty >= product.stock) {
      showToast("স্টকে যত আছে তত যোগ হয়ে গেছে");
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  DB.saveCart(cart);
  updateCartCount();
  showToast(product.name + " কার্টে যোগ হয়েছে");
}

function updateCartCount() {
  const cart = DB.getCart();
  const count = cart.reduce((sum, c) => sum + c.qty, 0);
  $("#cartCount").textContent = count;
}

function openCart() {
  renderCartDrawer();
  $("#overlay").classList.add("show");
  $("#cartDrawer").classList.add("show");
}
function closeCart() {
  $("#overlay").classList.remove("show");
  $("#cartDrawer").classList.remove("show");
}

function renderCartDrawer() {
  const cart = DB.getCart();
  const products = DB.getProducts();
  const body = $("#cartBody");
  const foot = $("#cartFoot");

  if (cart.length === 0) {
    body.innerHTML = `<div style="padding:40px 0; text-align:center; color:var(--ink-soft);">তোমার কার্ট খালি</div>`;
    foot.innerHTML = "";
    return;
  }

  let subtotal = 0;
  body.innerHTML = cart.map(item => {
    const p = products.find(pp => pp.id === item.id);
    if (!p) return "";
    const lineTotal = p.price * item.qty;
    subtotal += lineTotal;
    const imgContent = p.image
      ? `<img src="${p.image}" style="width:100%;height:100%;object-fit:cover;">`
      : `ছবি নেই`;
    return `
      <div class="cart-item">
        <div class="cart-thumb">${imgContent}</div>
        <div class="cart-info">
          <div class="name">${p.name}</div>
          <div class="meta">${money(p.price)} প্রতি পিস</div>
          <div class="qty-row">
            <button class="qty-btn" onclick="changeQty('${item.id}',-1)">−</button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="changeQty('${item.id}',1)">+</button>
            <span class="remove-link" onclick="removeFromCart('${item.id}')">সরাও</span>
          </div>
        </div>
      </div>`;
  }).join("");

  const settings = DB.getSettings();
  let payOptionsHtml = "";
  if (settings.payments.bkash.enabled) payOptionsHtml += `<div class="pay-opt ${selectedPayMethod==='bkash'?'selected':''}" onclick="selectPay('bkash')">📱<span class="pname">bKash</span></div>`;
  if (settings.payments.nagad.enabled) payOptionsHtml += `<div class="pay-opt ${selectedPayMethod==='nagad'?'selected':''}" onclick="selectPay('nagad')">📱<span class="pname">Nagad</span></div>`;
  if (settings.payments.cod.enabled) payOptionsHtml += `<div class="pay-opt ${selectedPayMethod==='cod'?'selected':''}" onclick="selectPay('cod')">💵<span class="pname">COD</span></div>`;

  foot.innerHTML = `
    <div class="sum-row"><span>সাবটোটাল</span><span>${money(subtotal)}</span></div>
    <div class="sum-row total"><span>মোট</span><span>${money(subtotal)}</span></div>
    <div style="font-size:12.5px; color:var(--ink-soft); margin-top:14px;">পেমেন্ট মেথড বাছো</div>
    <div class="pay-select">${payOptionsHtml || '<span style="font-size:12px;color:var(--ink-soft);">কোনো পেমেন্ট মেথড চালু নেই — অ্যাডমিন প্যানেল থেকে চালু করো</span>'}</div>
    <button class="btn btn-accent" style="width:100%; justify-content:center;" onclick="checkout()">অর্ডার কনফার্ম করো</button>
  `;
}

function selectPay(method) {
  selectedPayMethod = method;
  renderCartDrawer();
}

function changeQty(productId, delta) {
  const cart = DB.getCart();
  const products = DB.getProducts();
  const item = cart.find(c => c.id === productId);
  const product = products.find(p => p.id === productId);
  if (!item || !product) return;
  item.qty += delta;
  if (item.qty > product.stock) {
    item.qty = product.stock;
    showToast("স্টকে এর বেশি নেই");
  }
  if (item.qty <= 0) {
    DB.saveCart(cart.filter(c => c.id !== productId));
  } else {
    DB.saveCart(cart);
  }
  renderCartDrawer();
  updateCartCount();
}

function removeFromCart(productId) {
  const cart = DB.getCart().filter(c => c.id !== productId);
  DB.saveCart(cart);
  renderCartDrawer();
  updateCartCount();
}

function checkout() {
  const cart = DB.getCart();
  if (cart.length === 0) return;
  const products = DB.getProducts();

  // reduce stock
  cart.forEach(item => {
    const p = products.find(pp => pp.id === item.id);
    if (p) p.stock = Math.max(0, p.stock - item.qty);
  });
  DB.saveProducts(products);

  // record order
  const orders = DB.getOrders();
  const subtotal = cart.reduce((sum, item) => {
    const p = products.find(pp => pp.id === item.id);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  orders.unshift({
    id: DB.newId("order"),
    items: cart,
    total: subtotal,
    payMethod: selectedPayMethod,
    date: new Date().toISOString(),
    status: "pending",
  });
  DB.saveOrders(orders);

  // clear cart
  DB.saveCart([]);
  closeCart();
  updateCartCount();
  renderStorefront();
  showToast("অর্ডার কনফার্ম হয়েছে! (" + selectedPayMethod.toUpperCase() + " — ডেমো মোড)");
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  renderStorefront();
  updateCartCount();
});
