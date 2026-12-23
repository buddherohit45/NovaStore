"use strict";

// ========================================
// 1. PRODUCT DATABASE
// ========================================

const products = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    category: "electronics",
    price: 2499,
    rating: 4.8,
    description: "Experience immersive sound and comfortable listening.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
  },
  {
    id: 2,
    name: "Smart Watch Pro",
    category: "electronics",
    price: 3999,
    rating: 4.9,
    description: "Track your activities with smart technology.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
  },
  {
    id: 3,
    name: "Modern Backpack",
    category: "accessories",
    price: 1499,
    rating: 4.6,
    description: "A stylish and practical everyday backpack.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
  },
  {
    id: 4,
    name: "Premium Sunglasses",
    category: "accessories",
    price: 999,
    rating: 4.5,
    description: "Modern design for everyday style.",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600"
  },
  {
    id: 5,
    name: "Minimal Desk Lamp",
    category: "lifestyle",
    price: 1299,
    rating: 4.7,
    description: "Beautiful lighting for your workspace.",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600"
  },
  {
    id: 6,
    name: "Bluetooth Speaker",
    category: "electronics",
    price: 1799,
    rating: 4.8,
    description: "Enjoy powerful audio wherever you go.",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600"
  },
  {
    id: 7,
    name: "Lifestyle Water Bottle",
    category: "lifestyle",
    price: 599,
    rating: 4.4,
    description: "A convenient companion for your daily routine.",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600"
  },
  {
    id: 8,
    name: "Wireless Earbuds",
    category: "electronics",
    price: 2199,
    rating: 4.9,
    description: "Enjoy convenient wireless listening.",
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600"
  }
];

const money = value =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);

// ========================================
// 2. PRODUCT RENDERING
// ========================================

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const noProducts = document.getElementById("noProducts");

function renderProducts() {
  const search = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const sort = sortFilter.value;

  let filtered = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search);

    const matchesCategory =
      category === "all" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <img src="${product.image}"
           alt="${product.name}"
           loading="lazy">

      <div class="product-info">
        <span class="category">${product.category}</span>

        <h3>${product.name}</h3>

        <p>${product.description}</p>

        <div class="rating">
          ★★★★★ <span>(${product.rating})</span>
        </div>

        <div class="product-price">
          <strong>${money(product.price)}</strong>
        </div>

        <button class="add-button"
                data-add="${product.id}">
          Add to Cart +
        </button>
      </div>
    </article>
  `).join("");

  noProducts.hidden = filtered.length !== 0;
}

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
sortFilter.addEventListener("change", renderProducts);

// ========================================
// 3. SHOPPING CART
// ========================================

let cart = [];

try {
  const savedCart = JSON.parse(localStorage.getItem("novaCart") || "[]");

  if (Array.isArray(savedCart)) {
    cart = savedCart.filter(item =>
      products.some(product => product.id === item.id) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0 &&
      item.quantity <= 99
    );
  }
} catch {
  cart = [];
}

function saveCart() {
  localStorage.setItem("novaCart", JSON.stringify(cart));
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    if (existing.quantity >= 99) {
      showToast("Maximum quantity reached.");
      return;
    }
    existing.quantity++;
  } else {
    cart.push({
      id: id,
      quantity: 1
    });
  }

  saveCart();
  updateCart();
  showToast(product.name + " added to cart!");
}

function updateQuantity(id, change) {
  const item = cart.find(product => product.id === id);
  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== id);
  } else if (item.quantity > 99) {
    item.quantity = 99;
  }

  saveCart();
  updateCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCart();
  showToast("Product removed from cart.");
}

function updateCart() {
  const cartCount = document.getElementById("cartCount");
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const totalPrice = cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  cartCount.textContent = totalQuantity;
  cartTotal.textContent = money(totalPrice);

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div style="text-align:center;padding:50px 10px;">
        <h3>Your cart is empty 🛒</h3>
        <p style="color:#667085;margin-top:10px;">
          Explore our collection and add your products.
        </p>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);

    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.name}">

        <div>
          <h4>${product.name}</h4>
          <p>${money(product.price * item.quantity)}</p>

          <div class="quantity">
            <button data-action="minus"
                    data-id="${item.id}">−</button>

            <span>${item.quantity}</span>

            <button data-action="plus"
                    data-id="${item.id}">+</button>

            <button class="remove-item"
                    data-action="remove"
                    data-id="${item.id}">
              Remove
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// ========================================
// 4. EVENT DELEGATION
// ========================================

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  addToCart(Number(button.dataset.add));
});

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "plus") updateQuantity(id, 1);
  if (action === "minus") updateQuantity(id, -1);
  if (action === "remove") removeFromCart(id);
});

// ========================================
// 5. CART DRAWER
// ========================================

const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function openCart() {
  cartDrawer.classList.add("active");
  overlay.classList.add("active");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.getElementById("closeCart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("active");
  overlay.classList.remove("active");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.getElementById("cartButton").focus();
}

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && cartDrawer.classList.contains("active")) {
    closeCart();
  }
});

// ========================================
// 6. MOBILE NAVIGATION
// ========================================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("active");

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "✕" : "☰";
});

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  });
});

// ========================================
// 7. TOAST NOTIFICATIONS
// ========================================

let toastTimer;

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// ========================================
// 8. NEWSLETTER FORM
// ========================================

document.getElementById("newsletterForm")
  .addEventListener("submit", event => {
    event.preventDefault();

    const email = event.target.querySelector("input").value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Please enter a valid email address.");
      return;
    }

    showToast("Connect an email marketing service to receive subscriptions.");
    event.target.reset();
  });

// ========================================
// 9. CONTACT FORM
// ========================================

document.getElementById("contactForm")
  .addEventListener("submit", event => {
    event.preventDefault();

    const form = event.target;

    if (!form.reportValidity()) return;

    showToast("Connect a backend to send your message.");
    form.reset();
  });

// ========================================
// 10. CHECKOUT
// ========================================

document.getElementById("checkoutButton")
  .addEventListener("click", () => {

    if (cart.length === 0) {
      showToast("Your shopping cart is empty.");
      return;
    }

    showToast("Checkout requires a backend and payment gateway integration.");
  });

// ========================================
// 11. FOOTER YEAR
// ========================================

document.getElementById("year").textContent =
  new Date().getFullYear();

// ========================================
// 12. INITIALIZE WEBSITE
// ========================================

renderProducts();
updateCart();