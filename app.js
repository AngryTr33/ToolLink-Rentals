let tools = [];
let cart = [];

fetch("./tools.csv")
  .then(response => response.text())
  .then(data => {
    const rows = data.trim().split("\n").slice(1);
    tools = rows.map(row => {
      const [id, name, type, location, rate, image] = row.split(",");
      return {
        id,
        name,
        type,
        location,
        rate,
        image
      };
    });
    displayTools(tools);
  });

function displayTools(toolList) {
  const container = document.getElementById("tool-list");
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
  displayCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  displayCart();
}

function clearCart() {
  cart = [];
  displayCart();
}

function displayCart() {
  const cartList = document.getElementById("cart-list");
  const cartTotal = document.getElementById("cart-total");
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

  cartTotal.textContent = `$${total}/day`;
}

document.getElementById("clearCartBtn").addEventListener("click", clearCart);


document.getElementById("searchInput").addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = tools.filter(
    t => t.name.toLowerCase().includes(query) || t.type.toLowerCase().includes(query)
  );
  displayTools(filtered);
});