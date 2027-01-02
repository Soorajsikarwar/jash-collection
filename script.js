const WHATSAPP_NUMBER = "917505666838";
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQpQ3H9icQFheJ1C4X41v5IHk3zcSn4pmu2SIz_yhm_kWJWdmfVCo_mjGsDMIdCwnbYvDxMsfiTjvF6/pub?output=csv";

// Fallback products (used only if Google Sheet link is not set or fails to load)
const defaultProducts = [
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

let products = [...defaultProducts];

const CATEGORY_LABELS = {
  shirts: "Shirts",
  pants: "Pants",
  jackets: "Jackets",
  tshirts: "T-shirts",
  trousers: "Trousers",
  hoodies: "Hoodies"
};

function normalizeCategory(raw) {
  const cleaned = (raw || "").toLowerCase().replace(/[^a-z]/g, "");
  if (cleaned === "shirt" || cleaned === "shirts") return "shirts";
  if (cleaned === "pant" || cleaned === "pants") return "pants";
  if (cleaned === "jacket" || cleaned === "jackets") return "jackets";
  if (cleaned === "tshirt" || cleaned === "tshirts" || cleaned === "tee" || cleaned === "tees") return "tshirts";
  if (cleaned === "trouser" || cleaned === "trousers") return "trousers";
  if (cleaned === "hoodie" || cleaned === "hoodies") return "hoodies";
  return cleaned;
}

function formatPrice(raw) {
  const p = (raw || "").trim();
  if (!p) return "Ask for Price";
  return p.startsWith("₹") ? p : `₹${p}`;
}

function formatImageUrl(raw) {
  const url = (raw || "").trim();
  const driveMatch = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
  }
  return url || "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=600&q=80";
}

// Handles commas inside quotes (e.g. "₹1,199") properly
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        row.push(field.trim());
        field = "";
      } else if (char === "\r" && nextChar === "\n") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
        i++;
      } else if (char === "\n" || char === "\r") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += char;
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows;
}

async function loadProductsFromSheet() {
  if (!SHEET_CSV_URL || SHEET_CSV_URL.includes("PASTE_YOUR_GOOGLE_SHEET")) return;

  try {
    const cacheBuster = (SHEET_CSV_URL.includes("?") ? "&" : "?") + "t=" + Date.now();
    const res = await fetch(SHEET_CSV_URL + cacheBuster);
    if (!res.ok) throw new Error("Failed to fetch sheet");

    const csvText = await res.text();
    const rows = parseCSV(csvText);
    if (rows.length < 2) return;

    const headers = rows[0].map(h => h.toLowerCase().trim());
    const nameIdx = headers.indexOf("name");
    const catIdx = headers.indexOf("category");
    const priceIdx = headers.indexOf("price");
    const badgeIdx = headers.indexOf("badge");
    const imgIdx = headers.indexOf("image");

    const loaded = rows
      .slice(1)
      .filter(r => r[nameIdx] && r[nameIdx].trim() !== "")
      .map(r => {
        const cat = normalizeCategory(r[catIdx]);
        return {
          name: r[nameIdx].trim(),
          category: cat,
          label: CATEGORY_LABELS[cat] || (r[catIdx] || "Collection").trim(),
          price: formatPrice(r[priceIdx]),
          badge: badgeIdx !== -1 ? (r[badgeIdx] || "").trim() : "",
          image: formatImageUrl(r[imgIdx])
        };
      });

    if (loaded.length > 0) {
      products = loaded;
      renderProducts();
    }
  } catch (err) {
    console.error("Could not load Google Sheet inventory, using fallback:", err);
  }
}

const ITEMS_PER_PAGE = 6;
let currentCategory = null; // null = show ONLY categories on initial load
let currentSearch = "";
let visibleCount = ITEMS_PER_PAGE;

const grid = document.getElementById("product-grid");
const catSlides = document.querySelectorAll(".cat-slide");
const categorySlider = document.getElementById("category-slider");
const slidePrev = document.getElementById("slide-prev");
const slideNext = document.getElementById("slide-next");
const activeCatBar = document.getElementById("active-cat-bar");
const activeCatTitle = document.getElementById("active-cat-title");
const closeCatBtn = document.getElementById("close-cat-btn");
const searchInput = document.getElementById("search-input");
const loadMoreBtn = document.getElementById("load-more-btn");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const navbar = document.getElementById("navbar");

function getFilteredProducts() {
  return products.filter(item => {
    const matchesCategory = !currentCategory || item.category === currentCategory;
    const query = currentSearch.toLowerCase();
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.label.toLowerCase().includes(query) ||
      (item.badge && item.badge.toLowerCase().includes(query));
    return matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  if (!currentCategory && !currentSearch) {
    grid.innerHTML = "";
    activeCatBar.style.display = "none";
    loadMoreBtn.style.display = "none";
    return;
  }

  grid.innerHTML = "";
  const filtered = getFilteredProducts();
  const toShow = filtered.slice(0, visibleCount);

  activeCatBar.style.display = "flex";
  activeCatTitle.textContent = currentSearch
    ? `Search results for "${currentSearch}"`
    : CATEGORY_LABELS[currentCategory] || currentCategory.toUpperCase();

  if (toShow.length === 0) {
    grid.innerHTML = `<p class="empty-state">No clothes found in this category yet. Check back soon!</p>`;
    loadMoreBtn.style.display = "none";
    return;
  }

  toShow.forEach((item, index) => {
    const message = encodeURIComponent(
      `Hi Jash Collection! I saw "${item.name}" (${item.price}) on your website. Is it available?`
    );
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

    const card = document.createElement("div");
    card.className = "product-card";
    card.style.animationDelay = `${(index % ITEMS_PER_PAGE) * 0.06}s`;
    card.innerHTML = `
      <div class="product-img-wrap">
        <img src="${item.image}" alt="${item.name}" loading="lazy" referrerpolicy="no-referrer" /> <!-- UPDATED LINE -->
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

  if (filtered.length > visibleCount) {
    loadMoreBtn.style.display = "inline-block";
    loadMoreBtn.textContent = `Load More (${filtered.length - visibleCount} remaining)`;
  } else {
    loadMoreBtn.style.display = "none";
  }
}

// --- Auto-Slide with Pause & Highlight on Interaction ---
let autoSlideTimer = null;
let isUserInteracting = false;

function startAutoSlide() {
  stopAutoSlide();
  autoSlideTimer = setInterval(() => {
    if (isUserInteracting || currentCategory) return;

    const slideWidth = catSlides[0].offsetWidth + 20;
    const maxScroll = categorySlider.scrollWidth - categorySlider.clientWidth;
    if (categorySlider.scrollLeft >= maxScroll - 10) {
      categorySlider.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      categorySlider.scrollBy({ left: slideWidth, behavior: "smooth" });
    }
  }, 2600);
}

function stopAutoSlide() {
  if (autoSlideTimer) {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }
}

categorySlider.addEventListener("mouseenter", () => {
  isUserInteracting = true;
});

categorySlider.addEventListener("mouseleave", () => {
  isUserInteracting = false;
});

categorySlider.addEventListener("touchstart", () => {
  isUserInteracting = true;
}, { passive: true });

categorySlider.addEventListener("touchend", () => {
  setTimeout(() => {
    if (!currentCategory) isUserInteracting = false;
  }, 3000);
});

catSlides.forEach(slide => {
  slide.addEventListener("click", () => {
    catSlides.forEach(s => s.classList.remove("active"));
    slide.classList.add("active");
    categorySlider.classList.add("has-active");

    currentCategory = slide.dataset.category;
    currentSearch = "";
    searchInput.value = "";
    visibleCount = ITEMS_PER_PAGE;
    renderProducts();
    activeCatBar.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
});

closeCatBtn.addEventListener("click", () => {
  currentCategory = null;
  currentSearch = "";
  searchInput.value = "";
  catSlides.forEach(s => s.classList.remove("active"));
  categorySlider.classList.remove("has-active");
  isUserInteracting = false;
  renderProducts();
});

slidePrev.addEventListener("click", () => {
  const slideWidth = catSlides[0].offsetWidth + 20;
  categorySlider.scrollBy({ left: -slideWidth, behavior: "smooth" });
});

slideNext.addEventListener("click", () => {
  const slideWidth = catSlides[0].offsetWidth + 20;
  categorySlider.scrollBy({ left: slideWidth, behavior: "smooth" });
});

searchInput.addEventListener("input", e => {
  currentSearch = e.target.value.trim();
  if (currentSearch) {
    currentCategory = null;
    catSlides.forEach(s => s.classList.remove("active"));
    categorySlider.classList.remove("has-active");
  }
  visibleCount = ITEMS_PER_PAGE;
  renderProducts();
});

loadMoreBtn.addEventListener("click", () => {
  visibleCount += ITEMS_PER_PAGE;
  renderProducts();
});

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 20);
});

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

  const reviews = getReviews();
  reviews.unshift({ name, rating, comment });
  localStorage.setItem("jash_reviews", JSON.stringify(reviews));
  renderReviews();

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

// Initial setup
renderReviews();
startAutoSlide();
loadProductsFromSheet();