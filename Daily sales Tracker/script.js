// Storage keys
const STORAGE = { products: "dsb_products", cart: "dsb_cart", sales: "dsb_sales" };

// Initialize data
let products = JSON.parse(localStorage.getItem(STORAGE.products)) || [
  { id: "p1", name: "Rice (1 paint)", price: 1500 },
  { id: "p2", name: "Bag of sachet water", price: 200 },
  { id: "p3", name: "Tin tomato", price: 350 }
];

let cart = JSON.parse(localStorage.getItem(STORAGE.cart)) || [];
let sales = JSON.parse(localStorage.getItem(STORAGE.sales)) || [];

// Save to localStorage
function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Show toast notification
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// Format money
function formatMoney(amount) {
  return "₦" + Number(amount).toLocaleString("en-NG");
}

// Get today's date
function todayDate() {
  return new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

// Escape HTML
function escapeHtml(str) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return String(str).replace(/[&<>"']/g, char => map[char]);
}

// TAB SWITCHING
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "cart") renderCart();
    if (btn.dataset.tab === "sales") renderSales();
  });
});

// SHOP PAGE
function renderProducts() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = "";
  
  products.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <span class="product-name">${escapeHtml(product.name)}</span>
      <span class="product-price">${formatMoney(product.price)}</span>
      <button class="btn btn-primary" onclick="addToCart('${product.id}')">Add to cart</button>
      <button class="product-remove" onclick="removeProduct('${product.id}')">Remove</button>
    `;
    grid.appendChild(card);
  });
  
  document.getElementById("shop-empty").hidden = products.length > 0;
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  
  save(STORAGE.cart, cart);
  updateBadge();
  showToast("✓ Added to cart");
}

function removeProduct(id) {
  products = products.filter(p => p.id !== id);
  save(STORAGE.products, products);
  renderProducts();
  showToast("✓ Removed");
}

document.getElementById("add-product-form").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("product-name").value.trim();
  const price = Number(document.getElementById("product-price").value);
  
  if (!name || price <= 0) {
    showToast("❌ Invalid input");
    return;
  }
  
  products.push({ id: "p" + Date.now(), name, price });
  save(STORAGE.products, products);
  renderProducts();
  
  document.getElementById("add-product-form").reset();
  showToast("✓ Item added");
});

// CART PAGE
function updateBadge() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cart-badge").textContent = count;
}

function cartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function renderCart() {
  const list = document.getElementById("cart-list");
  const lines = document.getElementById("receipt-lines");
  list.innerHTML = "";
  lines.innerHTML = "";
  
  document.getElementById("cart-empty").hidden = cart.length > 0;
  document.getElementById("receipt-date").textContent = todayDate();
  
  cart.forEach(item => {
    // Cart list
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <div>
        <div class="cart-row-name">${escapeHtml(item.name)}</div>
        <div class="cart-row-price">${formatMoney(item.price)} each</div>
      </div>
      <div class="qty-control">
        <button onclick="changeQty('${item.id}', -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeQty('${item.id}', 1)">+</button>
      </div>
      <div class="cart-row-total">${formatMoney(item.price * item.qty)}</div>
      <button class="remove-row" onclick="removeFromCart('${item.id}')">✕</button>
    `;
    list.appendChild(row);
    
    // Receipt
    const line = document.createElement("div");
    line.className = "receipt-line";
    line.innerHTML = `<span>${escapeHtml(item.name)} x${item.qty}</span><span>${formatMoney(item.price * item.qty)}</span>`;
    lines.appendChild(line);
  });
  
  document.getElementById("cart-total").textContent = formatMoney(cartTotal());
  updateBadge();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  save(STORAGE.cart, cart);
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  save(STORAGE.cart, cart);
  renderCart();
}

document.getElementById("clear-cart-btn").addEventListener("click", () => {
  if (cart.length === 0) return;
  cart = [];
  save(STORAGE.cart, cart);
  renderCart();
});

document.getElementById("checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("❌ Cart is empty");
    return;
  }
  
  sales.unshift({
    id: "s" + Date.now(),
    time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
    total: cartTotal()
  });
  
  save(STORAGE.sales, sales);
  cart = [];
  save(STORAGE.cart, cart);
  renderCart();
  
  showToast("💰 Sale recorded!");
  document.querySelector('[data-tab="sales"]').click();
});

// SALES PAGE
function renderSales() {
  const list = document.getElementById("sales-list");
  list.innerHTML = "";
  
  document.getElementById("sales-empty").hidden = sales.length > 0;
  document.getElementById("sales-date").textContent = todayDate();
  
  let total = 0;
  
  sales.forEach(sale => {
    total += sale.total;
    const items = sale.items.map(i => `${i.name} x${i.qty}`).join(", ");
    
    const row = document.createElement("div");
    row.className = "sale-row";
    row.innerHTML = `
      <div>
        <div class="sale-row-items">${escapeHtml(items)}</div>
        <div class="sale-row-time">${sale.time}</div>
      </div>
      <div class="sale-row-amount">${formatMoney(sale.total)}</div>
    `;
    list.appendChild(row);
  });
  
  document.getElementById("sales-total").textContent = formatMoney(total);
}

document.getElementById("end-day-btn").addEventListener("click", () => {
  if (sales.length === 0) return;
  if (confirm("End day and clear sales? This can't be undone.")) {
    sales = [];
    save(STORAGE.sales, sales);
    renderSales();
    showToast("✓ Day closed!");
  }
});

// Initial render
renderProducts();
updateBadge();
if (cart.length > 0) renderCart();
