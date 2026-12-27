const WHATSAPP_NUMBER = "917505666838";

const products = [
  {
    name: "Oversized Cotton Linen Shirt",
    category: "casuals",
    label: "Casuals",
    price: "₹1,199",
    badge: "Trending",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Tailored Charcoal Blazer",
    category: "formals",
    label: "Formals",
    price: "₹3,499",
    badge: "New Arrival",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Festive Embroidered Kurta Set",
    category: "ethnic",
    label: "Ethnic & Festive",
    price: "₹2,299",
    badge: "Bestseller",
    image: "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Relaxed Fit Vintage Denim",
    category: "denim",
    label: "Denim & Bottoms",
    price: "₹1,499",
    badge: "",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Textured Knit Polo T-Shirt",
    category: "casuals",
    label: "Casuals",
    price: "₹899",
    badge: "Trending",
    image: "https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Crisp White Oxford Formal Shirt",
    category: "formals",
    label: "Formals",
    price: "₹1,299",
    badge: "",
    image: "https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=600&q=80"
  }
];

const grid = document.getElementById("product-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

// Render products by category
function renderProducts(filter = "all") {
  grid.innerHTML = "";
  const list = filter === "all" ? products : products.filter(p => p.category === filter);

  list.forEach(item => {
    const message = encodeURIComponent(
      `Hi Jash Collection! I saw "${item.name}" (${item.price}) on your website. Is it available?`
    );
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-img-wrap">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        ${item.badge ? `<span class="badge">${item.badge}</span>` : ""}
      </div>
      <div class="product-info">
        <div>
          <span class="product-cat">${item.label}</span>
          <h3 class="product-title">${item.name}</h3>
          <p class="product-price">${item.price}</p>
        </div>
        <a href="${waUrl}" target="_blank" rel="noopener" class="btn-wa">
          Inquire on WhatsApp
        </a>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Category filter click events
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProducts(btn.dataset.category);
  });
});

// Mobile menu toggle
menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

// Close mobile menu when a link is clicked
navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

// Initial load
renderProducts();