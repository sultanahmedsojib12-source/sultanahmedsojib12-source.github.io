/* ===========================================================
   FLUX FIT — Admin Panel
=========================================================== */

let adminTab = "products";
let editingProductId = null;

const ADMIN_STYLES = `
<style id="admin-styles">
  .ad-wrap{max-width:1180px; margin:0 auto; padding:28px 24px 80px;}
  .ad-head{display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; flex-wrap:wrap; gap:12px;}
  .ad-head h1{font-size:24px;}
  .ad-head .back-link{font-size:13px; color:var(--ink-soft); display:flex; align-items:center; gap:6px;}
  .ad-tabs{display:flex; gap:4px; border-bottom:1px solid var(--line); margin-bottom:28px; overflow-x:auto;}
  .ad-tab{padding:11px 18px; font-size:13.5px; font-weight:600; color:var(--ink-soft); border-bottom:2px solid transparent; white-space:nowrap;}
  .ad-tab.active{color:var(--ink); border-color:var(--accent);}
  .ad-card{background:var(--bg); border:1px solid var(--line); border-radius:4px; padding:22px;}
  .ad-grid-2{display:grid; grid-template-columns:1fr 1fr; gap:20px;}
  .ad-grid-3{display:grid; grid-template-columns:repeat(3,1fr); gap:14px;}
  .field{margin-bottom:16px;}
  .field label{display:block; font-size:12.5px; font-weight:600; color:var(--ink-soft); margin-bottom:6px;}
  .field input, .field select, .field textarea{
    width:100%; padding:10px 12px; border:1px solid var(--line); border-radius:3px; font-size:14px;
    font-family:inherit; background:var(--bg);
  }
  .field textarea{resize:vertical; min-height:70px;}
  .field input:focus, .field select:focus, .field textarea:focus{outline:2px solid var(--accent); outline-offset:-1px; border-color:transparent;}
  .field-row{display:flex; gap:12px;}
  .field-row .field{flex:1;}
  .ad-table{width:100%; border-collapse:collapse; font-size:13.5px;}
  .ad-table th{text-align:left; padding:10px 12px; font-size:11.5px; text-transform:uppercase; letter-spacing:0.04em; color:var(--ink-soft); border-bottom:1px solid var(--line);}
  .ad-table td{padding:12px; border-bottom:1px solid var(--line); vertical-align:middle;}
  .ad-table tr:last-child td{border-bottom:none;}
  .pname-cell{display:flex; align-items:center; gap:10px;}
  .pname-thumb{width:38px; height:38px; background:var(--bg-alt); flex-shrink:0; display:flex; align-items:center; justify-content:center; font-size:9px; color:var(--ink-soft); border-radius:3px; overflow:hidden;}
  .pname-thumb img{width:100%; height:100%; object-fit:cover;}
  .stock-badge{font-weight:700; padding:3px 9px; border-radius:10px; font-size:12px;}
  .stock-badge.ok{background:#E8F5E0; color:#2E7D32;}
  .stock-badge.low{background:#FFF3E0; color:#C77B1F;}
  .stock-badge.out{background:#FDECEA; color:var(--danger);}
  .row-actions{display:flex; gap:8px;}
  .mini-btn{font-size:12px; font-weight:600; padding:6px 11px; border:1px solid var(--line); border-radius:3px; background:var(--bg);}
  .mini-btn:hover{border-color:var(--ink);}
  .mini-btn.danger{color:var(--danger); border-color:#F0CFC9;}
  .mini-btn.danger:hover{border-color:var(--danger);}
  .stock-controls{display:flex; align-items:center; gap:6px;}
  .stock-controls input{width:55px; padding:6px 8px; border:1px solid var(--line); border-radius:3px; text-align:center; font-size:13px;}
  .btn-sm{padding:9px 16px; font-size:13px;}
  .empty-row td{text-align:center; padding:40px 12px; color:var(--ink-soft);}
  .swatch-row{display:flex; gap:10px; align-items:center;}
  .swatch{width:38px; height:38px; border-radius:6px; border:1px solid var(--line); cursor:pointer; padding:0;}
  .theme-preview{
    margin-top:18px; padding:20px; border:1px solid var(--line); border-radius:6px;
  }
  .cat-chip-row{display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px;}
  .cat-chip{
    display:flex; align-items:center; gap:8px; background:var(--bg-alt); border:1px solid var(--line);
    border-radius:20px; padding:6px 8px 6px 14px; font-size:13px;
  }
  .cat-chip button{background:none; color:var(--ink-soft); font-size:14px; width:18px; height:18px; border-radius:50%;}
  .cat-chip button:hover{background:var(--line);}
  .toggle-row{display:flex; align-items:center; justify-content:space-between; padding:14px 0; border-bottom:1px solid var(--line);}
  .toggle-row:last-child{border-bottom:none;}
  .toggle-row .ti{font-size:14px; font-weight:600;}
  .toggle-row .ts{font-size:12px; color:var(--ink-soft); margin-top:2px;}
  .switch{position:relative; width:42px; height:24px; flex-shrink:0;}
  .switch input{opacity:0; width:0; height:0;}
  .slider{position:absolute; inset:0; background:var(--line); border-radius:24px; cursor:pointer; transition:.2s;}
  .slider::before{content:''; position:absolute; width:18px; height:18px; left:3px; top:3px; background:white; border-radius:50%; transition:.2s;}
  input:checked + .slider{background:var(--ink);}
  input:checked + .slider::before{transform:translateX(18px);}
  .save-bar{
    position:sticky; bottom:0; background:var(--bg); border-top:1px solid var(--line); padding:14px 0; margin-top:24px;
    display:flex; justify-content:flex-end; gap:10px;
  }
  .modal-overlay{position:fixed; inset:0; background:rgba(26,26,26,0.45); z-index:150; display:flex; align-items:center; justify-content:center; padding:20px;}
  .modal{background:var(--bg); width:560px; max-width:100%; max-height:88vh; overflow-y:auto; border-radius:6px; padding:26px;}
  .modal h3{font-size:18px; margin-bottom:18px;}
  .stat-cards{display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:28px;}
  .stat-card{border:1px solid var(--line); border-radius:6px; padding:18px;}
  .stat-card .num{font-family:'Space Grotesk'; font-size:28px; font-weight:700;}
  .stat-card .lbl{font-size:12px; color:var(--ink-soft); margin-top:4px;}
  @media(max-width:760px){
    .ad-grid-2, .ad-grid-3, .stat-cards{grid-template-columns:1fr;}
    .ad-table{display:block; overflow-x:auto;}
  }
</style>
`;

function renderAdmin() {
  const root = $("#page-admin");
  if (!root.dataset.styled) {
    document.head.insertAdjacentHTML("beforeend", ADMIN_STYLES);
    root.dataset.styled = "1";
  }
  root.innerHTML = `
    <div class="ad-wrap">
      <div class="ad-head">
        <div>
          <a href="#" class="back-link" onclick="showPage('home')">← স্টোরে ফিরে যাও</a>
          <h1 style="margin-top:6px;">অ্যাডমিন প্যানেল</h1>
        </div>
      </div>
      <div class="ad-tabs">
        <div class="ad-tab ${adminTab==='products'?'active':''}" onclick="setAdminTab('products')">প্রোডাক্ট</div>
        <div class="ad-tab ${adminTab==='stock'?'active':''}" onclick="setAdminTab('stock')">স্টক</div>
        <div class="ad-tab ${adminTab==='categories'?'active':''}" onclick="setAdminTab('categories')">ক্যাটাগরি</div>
        <div class="ad-tab ${adminTab==='theme'?'active':''}" onclick="setAdminTab('theme')">থিম</div>
        <div class="ad-tab ${adminTab==='payments'?'active':''}" onclick="setAdminTab('payments')">পেমেন্ট</div>
        <div class="ad-tab ${adminTab==='shop'?'active':''}" onclick="setAdminTab('shop')">শপ তথ্য</div>
        <div class="ad-tab ${adminTab==='orders'?'active':''}" onclick="setAdminTab('orders')">অর্ডার</div>
      </div>
      <div id="ad-content"></div>
    </div>
    <div id="ad-modal-zone"></div>
  `;
  renderAdminTabContent();
}

function setAdminTab(tab) {
  adminTab = tab;
  renderAdminTabContent();
}

function renderAdminTabContent() {
  const el = $("#ad-content");
  if (adminTab === "products") return renderProductsTab(el);
  if (adminTab === "stock") return renderStockTab(el);
  if (adminTab === "categories") return renderCategoriesTab(el);
  if (adminTab === "theme") return renderThemeTab(el);
  if (adminTab === "payments") return renderPaymentsTab(el);
  if (adminTab === "shop") return renderShopTab(el);
  if (adminTab === "orders") return renderOrdersTab(el);
}

/* ================= DASHBOARD STATS (shown on products tab top) ================= */
function statCardsHtml() {
  const products = DB.getProducts();
  const orders = DB.getOrders();
  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const lowStock = products.filter(p => p.stock > 0 && p.stock <= (p.lowStockAt || 5)).length;
  const outStock = products.filter(p => p.stock <= 0).length;
  return `
    <div class="stat-cards">
      <div class="stat-card"><div class="num">${products.length}</div><div class="lbl">মোট প্রোডাক্ট</div></div>
      <div class="stat-card"><div class="num">${totalStock}</div><div class="lbl">মোট স্টক ইউনিট</div></div>
      <div class="stat-card"><div class="num">${lowStock}</div><div class="lbl">স্টক কম</div></div>
      <div class="stat-card"><div class="num">${orders.length}</div><div class="lbl">মোট অর্ডার</div></div>
    </div>
  `;
}

/* ================= PRODUCTS TAB ================= */
function renderProductsTab(el) {
  const products = DB.getProducts();
  const cats = DB.getCategories();

  el.innerHTML = `
    ${statCardsHtml()}
    <div class="ad-card">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
        <h3 style="font-size:16px;">সব প্রোডাক্ট</h3>
        <button class="btn btn-primary btn-sm" onclick="openProductModal()">+ নতুন প্রোডাক্ট</button>
      </div>
      <table class="ad-table">
        <thead><tr><th>প্রোডাক্ট</th><th>ক্যাটাগরি</th><th>দাম</th><th>স্টক</th><th>অ্যাকশন</th></tr></thead>
        <tbody>
          ${products.length === 0 ? `<tr class="empty-row"><td colspan="5">কোনো প্রোডাক্ট নেই। "+ নতুন প্রোডাক্ট" চেপে শুরু করো।</td></tr>` :
          products.map(p => {
            const catName = cats.find(c => c.id === p.category)?.name || p.category;
            const stockClass = p.stock <= 0 ? "out" : (p.stock <= (p.lowStockAt||5) ? "low" : "ok");
            const stockLabel = p.stock <= 0 ? "স্টক আউট" : (p.stock <= (p.lowStockAt||5) ? "কম" : "ঠিক আছে");
            const thumb = p.image ? `<img src="${p.image}">` : "no img";
            return `
              <tr>
                <td><div class="pname-cell"><div class="pname-thumb">${thumb}</div><span>${p.name}</span></div></td>
                <td>${catName}</td>
                <td>${money(p.price)}</td>
                <td><span class="stock-badge ${stockClass}">${p.stock} · ${stockLabel}</span></td>
                <td>
                  <div class="row-actions">
                    <button class="mini-btn" onclick="openProductModal('${p.id}')">এডিট</button>
                    <button class="mini-btn danger" onclick="deleteProduct('${p.id}')">ডিলিট</button>
                  </div>
                </td>
              </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function openProductModal(productId) {
  editingProductId = productId || null;
  const products = DB.getProducts();
  const cats = DB.getCategories();
  const p = productId ? products.find(x => x.id === productId) : null;

  const catOptions = cats.map(c => `<option value="${c.id}" ${p && p.category===c.id ? 'selected':''}>${c.name}</option>`).join("");

  document.querySelector("#ad-modal-zone").innerHTML = `
    <div class="modal-overlay" onclick="if(event.target===this) closeModal()">
      <div class="modal">
        <h3>${p ? "প্রোডাক্ট এডিট করো" : "নতুন প্রোডাক্ট যোগ করো"}</h3>
        <div class="field">
          <label>প্রোডাক্টের নাম</label>
          <input id="pf-name" type="text" value="${p ? p.name : ''}" placeholder="যেমন: Flux Performance Tee">
        </div>
        <div class="field-row">
          <div class="field">
            <label>ক্যাটাগরি</label>
            <select id="pf-cat">${catOptions || '<option value="">কোনো ক্যাটাগরি নেই</option>'}</select>
          </div>
          <div class="field">
            <label>দাম (৳)</label>
            <input id="pf-price" type="number" min="0" value="${p ? p.price : ''}" placeholder="990">
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label>শুরুর স্টক (পিস)</label>
            <input id="pf-stock" type="number" min="0" value="${p ? p.stock : ''}" placeholder="20">
          </div>
          <div class="field">
            <label>লো-স্টক এলার্ট (পিস এর নিচে নামলে)</label>
            <input id="pf-lowstock" type="number" min="0" value="${p ? (p.lowStockAt||5) : 5}">
          </div>
        </div>
        <div class="field">
          <label>প্রোডাক্ট ছবির লিংক (অপশনাল — URL দাও)</label>
          <input id="pf-image" type="text" value="${p ? (p.image||'') : ''}" placeholder="https://...">
        </div>
        <div class="field">
          <label>বিবরণ (অপশনাল)</label>
          <textarea id="pf-desc" placeholder="প্রোডাক্ট সম্পর্কে ছোট বিবরণ">${p ? (p.description||'') : ''}</textarea>
        </div>
        <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:8px;">
          <button class="btn btn-outline btn-sm" onclick="closeModal()">বাতিল</button>
          <button class="btn btn-primary btn-sm" onclick="saveProduct()">${p ? "সেভ করো" : "যোগ করো"}</button>
        </div>
      </div>
    </div>
  `;
}

function closeModal() {
  document.querySelector("#ad-modal-zone").innerHTML = "";
  editingProductId = null;
}

function saveProduct() {
  const name = $("#pf-name").value.trim();
  const category = $("#pf-cat").value;
  const price = parseFloat($("#pf-price").value);
  const stock = parseInt($("#pf-stock").value, 10);
  const lowStockAt = parseInt($("#pf-lowstock").value, 10) || 5;
  const image = $("#pf-image").value.trim();
  const description = $("#pf-desc").value.trim();

  if (!name) { showToast("প্রোডাক্টের নাম দাও"); return; }
  if (!category) { showToast("আগে একটা ক্যাটাগরি বানাও"); return; }
  if (isNaN(price) || price < 0) { showToast("সঠিক দাম দাও"); return; }
  if (isNaN(stock) || stock < 0) { showToast("সঠিক স্টক সংখ্যা দাও"); return; }

  const products = DB.getProducts();

  if (editingProductId) {
    const p = products.find(x => x.id === editingProductId);
    Object.assign(p, { name, category, price, stock, lowStockAt, image, description });
  } else {
    products.push({
      id: DB.newId("prod"),
      name, category, price, stock, lowStockAt, image, description,
      createdAt: new Date().toISOString(),
    });
  }
  DB.saveProducts(products);
  closeModal();
  renderProductsTab($("#ad-content"));
  showToast("প্রোডাক্ট সেভ হয়েছে");
}

function deleteProduct(id) {
  if (!confirm("এই প্রোডাক্টটা ডিলিট করতে চাও?")) return;
  const products = DB.getProducts().filter(p => p.id !== id);
  DB.saveProducts(products);
  renderProductsTab($("#ad-content"));
  showToast("প্রোডাক্ট ডিলিট হয়েছে");
}

/* ================= STOCK TAB ================= */
function renderStockTab(el) {
  const products = DB.getProducts();
  const cats = DB.getCategories();

  el.innerHTML = `
    <div class="ad-card">
      <h3 style="font-size:16px; margin-bottom:6px;">স্টক ইন / স্টক আউট</h3>
      <p style="font-size:13px; color:var(--ink-soft); margin-bottom:18px;">প্রতিটা প্রোডাক্টের স্টক সংখ্যা বাড়াও বা কমাও।</p>
      <table class="ad-table">
        <thead><tr><th>প্রোডাক্ট</th><th>ক্যাটাগরি</th><th>বর্তমান স্টক</th><th>অ্যাডজাস্ট করো</th></tr></thead>
        <tbody>
          ${products.length === 0 ? `<tr class="empty-row"><td colspan="4">কোনো প্রোডাক্ট নেই।</td></tr>` :
          products.map(p => {
            const catName = cats.find(c => c.id === p.category)?.name || p.category;
            const stockClass = p.stock <= 0 ? "out" : (p.stock <= (p.lowStockAt||5) ? "low" : "ok");
            return `
              <tr>
                <td>${p.name}</td>
                <td>${catName}</td>
                <td><span class="stock-badge ${stockClass}">${p.stock}</span></td>
                <td>
                  <div class="stock-controls">
                    <button class="mini-btn" onclick="adjustStock('${p.id}', -1)">−1</button>
                    <input type="number" id="adj-${p.id}" value="1" min="1">
                    <button class="mini-btn" onclick="adjustStockCustom('${p.id}', 1)">স্টক ইন</button>
                    <button class="mini-btn danger" onclick="adjustStockCustom('${p.id}', -1)">স্টক আউট</button>
                  </div>
                </td>
              </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function adjustStock(id, delta) {
  const products = DB.getProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;
  p.stock = Math.max(0, p.stock + delta);
  DB.saveProducts(products);
  renderStockTab($("#ad-content"));
}

function adjustStockCustom(id, sign) {
  const input = $("#adj-" + id);
  const amount = parseInt(input.value, 10);
  if (isNaN(amount) || amount <= 0) { showToast("সঠিক সংখ্যা দাও"); return; }
  const products = DB.getProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;
  p.stock = Math.max(0, p.stock + sign * amount);
  DB.saveProducts(products);
  renderStockTab($("#ad-content"));
  showToast(sign > 0 ? `${amount} পিস স্টক ইন হয়েছে` : `${amount} পিস স্টক আউট হয়েছে`);
}

/* ================= CATEGORIES TAB ================= */
function renderCategoriesTab(el) {
  const cats = DB.getCategories();
  el.innerHTML = `
    <div class="ad-card">
      <h3 style="font-size:16px; margin-bottom:6px;">প্রোডাক্ট ক্যাটাগরি</h3>
      <p style="font-size:13px; color:var(--ink-soft); margin-bottom:18px;">যেসব ক্যাটাগরি এখানে যোগ করবে সেগুলো ফ্রন্ট পেজে দেখাবে।</p>
      <div class="cat-chip-row">
        ${cats.map(c => `<div class="cat-chip">${c.name} <button onclick="removeCategory('${c.id}')">×</button></div>`).join("") || '<span style="font-size:13px;color:var(--ink-soft);">কোনো ক্যাটাগরি নেই</span>'}
      </div>
      <div class="field-row" style="align-items:flex-end;">
        <div class="field" style="margin-bottom:0;">
          <label>নতুন ক্যাটাগরির নাম</label>
          <input id="new-cat-name" type="text" placeholder="যেমন: Bottle, Hoodie">
        </div>
        <button class="btn btn-primary btn-sm" style="margin-left:10px;" onclick="addCategory()">যোগ করো</button>
      </div>
    </div>
  `;
}

function addCategory() {
  const input = $("#new-cat-name");
  const name = input.value.trim();
  if (!name) { showToast("ক্যাটাগরির নাম দাও"); return; }
  const cats = DB.getCategories();
  const id = name.toLowerCase().replace(/[^a-z0-9\u0980-\u09FF]+/g, "-").replace(/(^-|-$)/g, "") || DB.newId("cat");
  if (cats.find(c => c.id === id)) { showToast("এই নামে ক্যাটাগরি আগে থেকেই আছে"); return; }
  cats.push({ id, name });
  DB.saveCategories(cats);
  renderCategoriesTab($("#ad-content"));
  showToast("ক্যাটাগরি যোগ হয়েছে");
}

function removeCategory(id) {
  const products = DB.getProducts();
  const inUse = products.some(p => p.category === id);
  if (inUse && !confirm("এই ক্যাটাগরিতে প্রোডাক্ট আছে। তাও ডিলিট করতে চাও?")) return;
  const cats = DB.getCategories().filter(c => c.id !== id);
  DB.saveCategories(cats);
  renderCategoriesTab($("#ad-content"));
  showToast("ক্যাটাগরি সরানো হয়েছে");
}

/* ================= THEME TAB ================= */
function renderThemeTab(el) {
  const s = DB.getSettings();
  el.innerHTML = `
    <div class="ad-card">
      <h3 style="font-size:16px; margin-bottom:6px;">থিম কাস্টমাইজ করো</h3>
      <p style="font-size:13px; color:var(--ink-soft); margin-bottom:20px;">কালার বদলে পুরো সাইটের লুক চেঞ্জ করো।</p>
      <div class="ad-grid-3">
        <div class="field">
          <label>ব্যাকগ্রাউন্ড কালার</label>
          <div class="swatch-row">
            <input type="color" class="swatch" id="theme-bg" value="${s.theme.bg}">
            <input type="text" id="theme-bg-text" value="${s.theme.bg}" style="flex:1; padding:8px; border:1px solid var(--line); border-radius:3px;">
          </div>
        </div>
        <div class="field">
          <label>টেক্সট/ইঙ্ক কালার</label>
          <div class="swatch-row">
            <input type="color" class="swatch" id="theme-ink" value="${s.theme.ink}">
            <input type="text" id="theme-ink-text" value="${s.theme.ink}" style="flex:1; padding:8px; border:1px solid var(--line); border-radius:3px;">
          </div>
        </div>
        <div class="field">
          <label>অ্যাকসেন্ট কালার</label>
          <div class="swatch-row">
            <input type="color" class="swatch" id="theme-accent" value="${s.theme.accent}">
            <input type="text" id="theme-accent-text" value="${s.theme.accent}" style="flex:1; padding:8px; border:1px solid var(--line); border-radius:3px;">
          </div>
        </div>
      </div>
      <div style="display:flex; gap:10px; margin-top:10px;">
        <button class="btn btn-outline btn-sm" onclick="resetTheme()">ডিফল্টে ফিরে যাও</button>
        <button class="btn btn-primary btn-sm" onclick="saveTheme()">থিম সেভ করো</button>
      </div>
    </div>
  `;

  // sync color pickers <-> text inputs
  ["bg", "ink", "accent"].forEach(key => {
    const picker = $("#theme-" + key);
    const text = $("#theme-" + key + "-text");
    picker.addEventListener("input", () => text.value = picker.value);
    text.addEventListener("input", () => { if (/^#[0-9A-Fa-f]{6}$/.test(text.value)) picker.value = text.value; });
  });
}

function saveTheme() {
  const s = DB.getSettings();
  s.theme = {
    bg: $("#theme-bg-text").value,
    ink: $("#theme-ink-text").value,
    accent: $("#theme-accent-text").value,
  };
  DB.saveSettings(s);
  applyTheme();
  showToast("থিম সেভ হয়েছে");
}

function resetTheme() {
  const s = DB.getSettings();
  s.theme = { bg: "#FAFAF8", ink: "#1A1A1A", accent: "#C8FF4D" };
  DB.saveSettings(s);
  applyTheme();
  renderThemeTab($("#ad-content"));
  showToast("ডিফল্ট থিমে ফিরে গেছে");
}

/* ================= PAYMENTS TAB ================= */
function renderPaymentsTab(el) {
  const s = DB.getSettings();
  el.innerHTML = `
    <div class="ad-card">
      <h3 style="font-size:16px; margin-bottom:6px;">পেমেন্ট মেথড</h3>
      <p style="font-size:13px; color:var(--ink-soft); margin-bottom:10px;">কাস্টমাররা চেকআউটে কোন কোন পেমেন্ট অপশন দেখবে সেটা ঠিক করো।</p>

      <div class="toggle-row">
        <div>
          <div class="ti">bKash</div>
          <div class="ts">bKash দিয়ে পেমেন্ট নিতে চাইলে অন করো</div>
        </div>
        <label class="switch"><input type="checkbox" id="pay-bkash" ${s.payments.bkash.enabled?'checked':''}><span class="slider"></span></label>
      </div>
      <div class="field" style="margin:10px 0 16px 0;">
        <label>bKash মার্চেন্ট/পার্সোনাল নম্বর</label>
        <input id="bkash-number" type="text" value="${s.payments.bkash.number||''}" placeholder="01XXXXXXXXX">
      </div>

      <div class="toggle-row">
        <div>
          <div class="ti">Nagad</div>
          <div class="ts">Nagad দিয়ে পেমেন্ট নিতে চাইলে অন করো</div>
        </div>
        <label class="switch"><input type="checkbox" id="pay-nagad" ${s.payments.nagad.enabled?'checked':''}><span class="slider"></span></label>
      </div>
      <div class="field" style="margin:10px 0 16px 0;">
        <label>Nagad মার্চেন্ট/পার্সোনাল নম্বর</label>
        <input id="nagad-number" type="text" value="${s.payments.nagad.number||''}" placeholder="01XXXXXXXXX">
      </div>

      <div class="toggle-row">
        <div>
          <div class="ti">Cash on Delivery</div>
          <div class="ts">ডেলিভারির সময় ক্যাশ পেমেন্ট</div>
        </div>
        <label class="switch"><input type="checkbox" id="pay-cod" ${s.payments.cod.enabled?'checked':''}><span class="slider"></span></label>
      </div>

      <div style="background:var(--bg-alt); border-radius:6px; padding:14px; margin-top:18px; font-size:12.5px; color:var(--ink-soft);">
        ⚠️ এখন এটা UI-লেভেলে bKash/Nagad অপশন দেখায় (ডেমো মোড)। রিয়েল পেমেন্ট প্রসেস করতে হলে ডোমেইন-হোস্টিং বসানোর পর bKash/Nagad মার্চেন্ট অ্যাকাউন্ট আর পেমেন্ট গেটওয়ে (যেমন SSLCommerz) ব্যাকএন্ডে যুক্ত করতে হবে।
      </div>

      <div style="margin-top:18px;">
        <button class="btn btn-primary btn-sm" onclick="savePayments()">পেমেন্ট সেটিংস সেভ করো</button>
      </div>
    </div>
  `;
}

function savePayments() {
  const s = DB.getSettings();
  s.payments = {
    bkash: { enabled: $("#pay-bkash").checked, number: $("#bkash-number").value.trim() },
    nagad: { enabled: $("#pay-nagad").checked, number: $("#nagad-number").value.trim() },
    cod: { enabled: $("#pay-cod").checked },
  };
  DB.saveSettings(s);
  showToast("পেমেন্ট সেটিংস সেভ হয়েছে");
}

/* ================= SHOP INFO TAB ================= */
function renderShopTab(el) {
  const s = DB.getSettings();
  el.innerHTML = `
    <div class="ad-card">
      <h3 style="font-size:16px; margin-bottom:18px;">শপের তথ্য</h3>
      <div class="ad-grid-2">
        <div class="field">
          <label>শপের নাম</label>
          <input id="shop-name" type="text" value="${s.shopName}">
        </div>
        <div class="field">
          <label>ট্যাগলাইন</label>
          <input id="shop-tagline" type="text" value="${s.tagline}">
        </div>
        <div class="field">
          <label>ফোন নম্বর</label>
          <input id="shop-phone" type="text" value="${s.phone}" placeholder="01XXXXXXXXX">
        </div>
        <div class="field">
          <label>ইমেইল</label>
          <input id="shop-email" type="text" value="${s.email}" placeholder="shop@example.com">
        </div>
      </div>
      <div class="field">
        <label>ঠিকানা</label>
        <textarea id="shop-address" placeholder="শপের ঠিকানা">${s.address}</textarea>
      </div>
      <div class="field">
        <label>ঘোষণা বার টেক্সট (পেজের উপরে যা দেখাবে)</label>
        <input id="shop-announce" type="text" value="${s.deliveryNote}">
      </div>
      <button class="btn btn-primary btn-sm" onclick="saveShopInfo()">সেভ করো</button>
    </div>
  `;
}

function saveShopInfo() {
  const s = DB.getSettings();
  s.shopName = $("#shop-name").value.trim() || "Flux Fit";
  s.tagline = $("#shop-tagline").value.trim();
  s.phone = $("#shop-phone").value.trim();
  s.email = $("#shop-email").value.trim();
  s.address = $("#shop-address").value.trim();
  s.deliveryNote = $("#shop-announce").value.trim();
  DB.saveSettings(s);
  applyTheme();
  showToast("শপের তথ্য সেভ হয়েছে");
}

/* ================= ORDERS TAB ================= */
function renderOrdersTab(el) {
  const orders = DB.getOrders();
  const products = DB.getProducts();

  el.innerHTML = `
    <div class="ad-card">
      <h3 style="font-size:16px; margin-bottom:18px;">অর্ডার হিস্ট্রি (ডেমো)</h3>
      <table class="ad-table">
        <thead><tr><th>অর্ডার আইডি</th><th>আইটেম</th><th>মোট</th><th>পেমেন্ট</th><th>তারিখ</th></tr></thead>
        <tbody>
          ${orders.length === 0 ? `<tr class="empty-row"><td colspan="5">এখনো কোনো অর্ডার আসেনি।</td></tr>` :
          orders.map(o => {
            const itemNames = o.items.map(i => {
              const p = products.find(pp => pp.id === i.id);
              return (p ? p.name : "প্রোডাক্ট মুছে ফেলা হয়েছে") + " ×" + i.qty;
            }).join(", ");
            const d = new Date(o.date);
            return `
              <tr>
                <td>${o.id.slice(-8)}</td>
                <td>${itemNames}</td>
                <td>${money(o.total)}</td>
                <td>${o.payMethod.toUpperCase()}</td>
                <td>${d.toLocaleDateString("en-GB")} ${d.toLocaleTimeString("en-GB",{hour:'2-digit',minute:'2-digit'})}</td>
              </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}
