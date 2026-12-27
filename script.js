const WHATSAPP_NUMBER = "917505666838";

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
    : toShow[0]?.label || currentCategory.toUpperCase();

  if (toShow.length === 0) {
    grid.innerHTML = `<p class="empty-state">No clothes found. Try another category or keyword.</p>`;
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

// Click a category slide: stop sliding, highlight it, and open its clothes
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

// Close / hide collection and resume auto-sliding
closeCatBtn.addEventListener("click", () => {
  currentCategory = null;
  currentSearch = "";
  searchInput.value = "";
  catSlides.forEach(s => s.classList.remove("active"));
  categorySlider.classList.remove("has-active");
  isUserInteracting = false;
  renderProducts();
});

// Slider left/right arrow controls
slidePrev.addEventListener("click", () => {
  const slideWidth = catSlides[0].offsetWidth + 20;
  categorySlider.scrollBy({ left: -slideWidth, behavior: "smooth" });
});

slideNext.addEventListener("click", () => {
  const slideWidth = catSlides[0].offsetWidth + 20;
  categorySlider.scrollBy({ left: slideWidth, behavior: "smooth" });
});

// Live search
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

// Load More
loadMoreBtn.addEventListener("click", () => {
  visibleCount += ITEMS_PER_PAGE;
  renderProducts();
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