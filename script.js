const WHATSAPP_NUMBER = "917505666838";

// Updated products matching your 6 categories: Shirts, Pants, Jackets, T-shirts, Trousers, Hoodies
const products = [
  {
    name: "Oversized Cotton Linen Shirt",
    category: "shirts",
    label: "Shirts",
    price: "₹1,199",
    badge: "Trending",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Crisp White Oxford Shirt",
    category: "shirts",
    label: "Shirts",
    price: "₹1,299",
    badge: "",
    image: "https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Relaxed Fit Cargo Pants",
    category: "pants",
    label: "Pants",
    price: "₹1,499",
    badge: "Bestseller",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Classic Suede Bomber Jacket",
    category: "jackets",
    label: "Jackets",
    price: "₹2,499",
    badge: "New Arrival",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Textured Knit Polo T-Shirt",
    category: "tshirts",
    label: "T-shirts",
    price: "₹899",
    badge: "Trending",
    image: "https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Tailored Slim-Fit Trousers",
    category: "trousers",
    label: "Trousers",
    price: "₹1,399",
    badge: "",
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80"
  },
  {
    name: "Heavyweight Streetwear Hoodie",
    category: "hoodies",
    label: "Hoodies",
    price: "₹1,699",
    badge: "Winter Pick",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80"
  }
];

const grid = document.getElementById("product-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const navbar = document.getElementById("navbar");

// Render products with staggered entrance animation
function renderProducts(filter = "all") {
  grid.innerHTML = "";
  const list = filter === "all" ? products : products.filter(p => p.category === filter);

  list.forEach((item, index) => {
    const message = encodeURIComponent(
      `Hi Jash Collection! I saw "${item.name}" (${item.price}) on your website. Is it available?`
    );
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

    const card = document.createElement("div");
    card.className = "product-card";
    card.style.animationDelay = `${index * 0.08}s`;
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

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

// Navbar shadow on scroll
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 20);
});

// Scroll-reveal observer for sections
const revealElements = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealElements.forEach(el => revealObserver.observe(el));

// --- Reviews & Feedback Logic (with WhatsApp Notification) ---
const defaultReviews = [
  {
    name: "Rohit Sharma",
    rating: 5,
    comment: "Great fabric quality and very reasonable prices. Bought a jacket and two shirts—fitting is spot on!"
  },
  {
    name: "Aman Rajput",
    rating: 5,
    comment: "Best men's collection near Midhakur. Trendy hoodies and trousers that you usually only find in big malls."
  },
  {
    name: "Deepak Verma",
    rating: 4,
    comment: "Friendly owners and nice collection of casual T-shirts and pants. Definitely visiting again."
  }
];

const reviewsGrid = document.getElementById("reviews-grid");
const reviewForm = document.getElementById("review-form");
const reviewStatus = document.getElementById("review-status");

function getReviews() {
  const saved = localStorage.getItem("jash_reviews");
  return saved ? JSON.parse(saved) : defaultReviews;
}

function renderReviews() {
  const reviews = getReviews();
  reviewsGrid.innerHTML = "";

  reviews.forEach(rev => {
    const stars = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);
    const card = document.createElement("div");
    card.className = "review-card";
    card.innerHTML = `
      <div class="review-stars">${stars}</div>
      <p class="review-text">"${rev.comment}"</p>
      <p class="review-author">— ${rev.name}</p>
    `;
    reviewsGrid.appendChild(card);
  });
}

reviewForm.addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("reviewer-name").value.trim();
  const rating = parseInt(document.getElementById("reviewer-rating").value, 10);
  const comment = document.getElementById("reviewer-comment").value.trim();

  if (!name || !comment) return;

  // 1. Show on screen immediately
  const reviews = getReviews();
  reviews.unshift({ name, rating, comment });
  localStorage.setItem("jash_reviews", JSON.stringify(reviews));
  renderReviews();

  // 2. Send to shop owner's WhatsApp
  const stars = "⭐".repeat(rating);
  const waMessage = encodeURIComponent(
    `*New Customer Review — Jash Collection*\n\n` +
    `*Name:* ${name}\n` +
    `*Rating:* ${stars} (${rating}/5)\n` +
    `*Feedback:* ${comment}`
  );
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`, "_blank");

  reviewForm.reset();
  reviewStatus.textContent = "Thank you! Opening WhatsApp to send your review...";
  setTimeout(() => (reviewStatus.textContent = ""), 5000);
});

// Initial renders
renderProducts();
renderReviews();