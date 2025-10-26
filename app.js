let tools = [];
let cart = [];

// Load tool data from CSV
fetch("tools.csv")
  .then(response => response.text())
  .then(data => {
    const rows = data.trim().split("\n").slice(1);
    tools = rows.map(row => {
      const [id, name, type, location, rate, image] = row.split(",");
      return { id, name, type, location, rate, image };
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
  updateCartView();
}

function updateCartView() {
  const cartList = document.getElementById("cart-list");
  cartList.innerHTML = "";
  cart.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.name} - $${item.rate}/day`;
    cartList.appendChild(li);
  });
}

document.getElementById("searchInput").addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = tools.filter(t => t.name.toLowerCase().includes(query) || t.type.toLowerCase().includes(query));
  displayTools(filtered);
});
