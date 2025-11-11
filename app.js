// Global Variables

let tools = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Shared Utilities

function loadTools(callback) {
  fetch("./tools.csv")
    .then(response => response.text())
    .then(data => {
      const rows = data.trim().split("\n").slice(1);
      const parsed = rows.map(row => {
        const [id, name, type, location, rate, image, owner] = row.split(",").map(x => x.trim());
        return {
          id,
          name,
          type,
          location,
          rate,
          image,
          owner
        };
      });
      tools = parsed;
      if (callback) callback(parsed);
    });
}

function validateUser(expectedRole) {
  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");
  if (!username || (expectedRole && role !== expectedRole)) {
    window.location.href = "login.html";
    return null;
  }
  const welcomeMsg = document.getElementById("welcomeMessage");
  if (welcomeMsg) welcomeMsg.textContent = `Welcome, ${username}`;
  return username;
}

function setupLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("username");
      localStorage.removeItem("role");
      localStorage.removeItem("cart");
      window.location.href = "login.html";
    });
  }
}

// Index Page (Tool Listings / Search / Cart)

function displayTools(toolList) {
  const container = document.getElementById("tool-list");
  if (!container) return;
  container.innerHTML = "";

  toolList.forEach(tool => {
    const col = document.createElement("div");
    col.className = "col-md-3 mb-4";
    col.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${tool.image}" class="card-img-top tool-card" alt="${tool.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${tool.name}</h5>
          <p class="card-text">${tool.type}<br><strong>$${tool.rate}/day</strong></p>
          <button class="btn btn-primary mt-auto add-btn">Add to Cart</button>
        </div>
      </div>
    `;
    col.querySelector(".add-btn").onclick = () => addToCart(tool);
    container.appendChild(col);
  });
}

function addToCart(tool) {
  cart.push(tool);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

function clearCart() {
  cart = [];
  localStorage.removeItem("cart");
  displayCart();
}

function displayCart() {
  const cartList = document.getElementById("cart-list");
  const cartTotal = document.getElementById("cart-total");
  if (!cartList || !cartTotal) return;

  cartList.innerHTML = "";
  if (cart.length === 0) {
    cartList.innerHTML = `<li class="list-group-item text-center text-muted">Your cart is empty.</li>`;
    cartTotal.textContent = "$0/day";
    return;
  }

  let total = 0;
  cart.forEach((tool, index) => {
    const rate = parseFloat(tool.rate);
    total += rate;
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `
      <div>
        <strong>${tool.name}</strong> - $${tool.rate}/day
      </div>
      <button class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${index})">×</button>
    `;
    cartList.appendChild(li);
  });

  cartTotal.textContent = `$${total.toFixed(2)}/day`;
}

// Cart Page

function initCartPage() {
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (!checkoutBtn) return;

  displayCart();

  const startDateInput = document.getElementById("startDate");
  const endDateInput = document.getElementById("endDate");

  function calculateLiveTotal() {
    const start = new Date(startDateInput.value);
    const end = new Date(endDateInput.value);
    const cartTotal = document.getElementById("cart-total");

    if (!start || !end || isNaN(start) || isNaN(end) || end <= start) {
      cartTotal.textContent = "$0/day";
      return;
    }

    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    let total = 0;
    cart.forEach(item => total += parseFloat(item.rate) * days);
    cartTotal.textContent = `$${total.toFixed(2)} total (${days} day${days > 1 ? "s" : ""})`;
  }

  startDateInput.addEventListener("change", calculateLiveTotal);
  endDateInput.addEventListener("change", calculateLiveTotal);

  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Your cart is empty. Please add items before checking out.");
      return;
    }
    const start = new Date(startDateInput.value);
    const end = new Date(endDateInput.value);

    if (!start || !end || isNaN(start) || isNaN(end) || end <= start) {
      alert("Please select valid start and end dates.");
      return;
    }

    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const summaryList = document.getElementById("summary-list");
    summaryList.innerHTML = "";

    let total = 0;
    cart.forEach(item => {
      const li = document.createElement("li");
      li.className = "list-group-item d-flex justify-content-between";
      li.innerHTML = `<span>${item.name}</span><span>$${item.rate}/day</span>`;
      summaryList.appendChild(li);
      total += parseFloat(item.rate) * days;
    });

    document.getElementById("rentalDays").textContent = days;
    document.getElementById("finalTotal").textContent = `$${total.toFixed(2)}`;

    const modal = new bootstrap.Modal(document.getElementById("checkoutModal"));
    modal.show();
  });

  const confirmCheckoutBtn = document.getElementById("confirmCheckoutBtn");
  if (confirmCheckoutBtn) {
    confirmCheckoutBtn.addEventListener("click", () => {
      localStorage.removeItem("cart");
      cart = [];
      displayCart();
      const modal = bootstrap.Modal.getInstance(document.getElementById("checkoutModal"));
      modal.hide();
      alert("Checkout confirmed! Thank you for renting with ToolLink Rentals.");
      window.location.href = "index.html";
    });
  }
}

// Owner Page

function initOwnerDashboard() {
  const container = document.getElementById("owner-tools");
  if (!container) return;

  const username = validateUser("owner");
  setupLogout();

  loadTools(tools => {
    const ownedTools = tools.filter(t => t.owner === username);
    displayOwnedTools(ownedTools);
  });

  function displayOwnedTools(tools) {
    container.innerHTML = "";
    if (tools.length === 0) {
      container.innerHTML = `<div class="text-center text-muted py-5">You currently have no tools listed.</div>`;
      document.getElementById("totalEarnings").textContent = "$0";
      return;
    }

    let total = 0;
    tools.forEach(tool => {
      total += parseFloat(tool.rate) * 3;
      const col = document.createElement("div");
      col.className = "col-md-3 mb-4";
      col.innerHTML = `
        <div class="card h-100 shadow-sm">
          <img src="${tool.image}" class="card-img-top" alt="${tool.name}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${tool.name}</h5>
            <p class="card-text">${tool.type}<br><strong>$${tool.rate}/day</strong></p>
            <span class="badge bg-success mt-auto">Available</span>
          </div>
        </div>`;
      container.appendChild(col);
    });

    document.getElementById("totalEarnings").textContent = `$${total.toFixed(2)}`;
  }
}

function initLoginPage() {
  const loginBtn = document.getElementById("loginBtn");
  if (!loginBtn) return;
  loginBtn.addEventListener("click", () => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value;
    const alertBox = document.getElementById("alert");
    if (username && password) {
      localStorage.setItem("username", username);
      localStorage.setItem("role", role);
      window.location.href = role === "owner" ? "owner.html" : "index.html";
    } else {
      alertBox.classList.remove("d-none");
    }
  });
}

// Events

document.addEventListener("DOMContentLoaded", () => {
  setupLogout();

  if (document.getElementById("tool-list")) {
    validateUser("renter");
    loadTools(displayTools);
  }

  if (document.getElementById("checkoutBtn")) {
    initCartPage();
  }

  if (document.getElementById("owner-tools")) {
    initOwnerDashboard();
  }

  if (document.getElementById("loginBtn")) {
    initLoginPage();
  }

  const clearBtn = document.getElementById("clearCartBtn");
  if (clearBtn) clearBtn.addEventListener("click", clearCart);

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase();
      const filtered = tools.filter(
        t => t.name.toLowerCase().includes(query) || t.type.toLowerCase().includes(query)
      );
      displayTools(filtered);
    });
  }
});