
/* =========================================
   KISAKYE MARKETPLACE
   COMPLETE MAIN JAVASCRIPT
========================================= */

/* =========================================
   1. PRODUCTS AND STORAGE
========================================= */

const defaultProducts = [
  {
    id: 1,
    name: "Smartphone Android",
    price: 450000,
    category: "Electronics",
    location: "Kampala",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600",
    phone: "256700000001",
    description: "Quality Android smartphone."
  },
  {
    id: 2,
    name: "Modern Laptop",
    price: 1200000,
    category: "Electronics",
    location: "Entebbe",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600",
    phone: "256700000002",
    description: "Laptop suitable for work and study."
  },
  {
    id: 3,
    name: "Fashion Sneakers",
    price: 85000,
    category: "Fashion",
    location: "Mukono",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    phone: "256700000003",
    description: "Comfortable everyday sneakers."
  },
  {
    id: 4,
    name: "Living Room Sofa",
    price: 750000,
    category: "Home",
    location: "Kampala",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600",
    phone: "256700000004",
    description: "Beautiful modern sofa."
  },
  {
    id: 5,
    name: "Ladies Handbag",
    price: 65000,
    category: "Fashion",
    location: "Jinja",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
    phone: "256700000005",
    description: "Stylish handbag."
  },
  {
    id: 6,
    name: "Agricultural Produce",
    price: 120000,
    category: "Agriculture",
    location: "Mbarara",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600",
    phone: "256700000006",
    description: "Fresh agricultural produce."
  },
  {
    id: 7,
    name: "Car for Sale",
    price: 25000000,
    category: "Vehicles",
    location: "Kampala",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600",
    phone: "256700000007",
    description: "Vehicle available for sale."
  },
  {
    id: 8,
    name: "Beauty Products",
    price: 55000,
    category: "Beauty",
    location: "Wakiso",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600",
    phone: "256700000008",
    description: "Beauty and personal care products."
  }
];

function getStoredData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Storage error:", key, error);
    return fallback;
  }
}

let products = getStoredData("kisakyeProducts", defaultProducts);
let cart = getStoredData("kisakyeCart", []);
let wishlist = getStoredData("kisakyeWishlist", []);
let reviews = getStoredData("kisakyeReviews", []);

function formatPrice(price) {
  return "UGX " + Number(price || 0).toLocaleString("en-US");
}

function saveProducts() {
  localStorage.setItem("kisakyeProducts", JSON.stringify(products));
}

/* =========================================
   2. PRODUCT DISPLAY AND SEARCH
========================================= */

function renderProducts() {
  const list = document.getElementById("productList");

  // Do nothing on pages without the product list.
  if (!list) return;

  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const sortFilter = document.getElementById("sortFilter");

  const search = searchInput ? searchInput.value.toLowerCase() : "";
  const category = categoryFilter ? categoryFilter.value : "";
  const sort = sortFilter ? sortFilter.value : "";

  let filtered = products.filter(product => {
    const name = String(product.name || "").toLowerCase();
    const productCategory = String(product.category || "").toLowerCase();
    const location = String(product.location || "").toLowerCase();

    const matchesSearch =
      name.includes(search) ||
      productCategory.includes(search) ||
      location.includes(search);

    const matchesCategory =
      !category || product.category === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "low") {
    filtered.sort((a, b) => Number(a.price) - Number(b.price));
  }

  if (sort === "high") {
    filtered.sort((a, b) => Number(b.price) - Number(a.price));
  }

  list.innerHTML = "";

  if (filtered.length === 0) {
    list.innerHTML =
      '<p class="empty">No products found. Try another search.</p>';
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product";

    const img = document.createElement("img");
    img.src = product.image ||
      "https://placehold.co/600x400?text=Product";
    img.alt = product.name || "Product";

    img.onerror = function() {
      this.src = "https://placehold.co/600x400?text=Product";
    };

    const info = document.createElement("div");
    info.className = "product-info";

    const name = document.createElement("h3");
    name.textContent = product.name || "Unnamed product";

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = formatPrice(product.price);

    const location = document.createElement("p");
    location.className = "location";
    location.textContent =
      "📍 " + (product.location || "Uganda") +
      " • " + (product.category || "General");

    const description = document.createElement("p");
    description.textContent = product.description || "";
    description.style.fontSize = "13px";

    const addButton = document.createElement("button");
    addButton.textContent = "Add to Cart";
    addButton.onclick = () => addToCart(product.id);

    const contactButton = document.createElement("button");
    contactButton.textContent = "Contact Seller";
    contactButton.style.background = "#168447";
    contactButton.onclick = () => contactSeller(product.id);

    const favouriteButton = document.createElement("button");
    favouriteButton.className = "wishlist-button";
    favouriteButton.textContent = wishlist.includes(product.id)
      ? "♥ Remove from Wishlist"
      : "♡ Add to Wishlist";
    favouriteButton.onclick = () => toggleWishlist(product.id);

    info.append(
      name,
      price,
      location,
      description,
      addButton,
      contactButton,
      favouriteButton
    );

    card.append(img, info);
    list.appendChild(card);
  });
}

function filterCategory(category) {
  const categoryFilter = document.getElementById("categoryFilter");

  if (categoryFilter) {
    categoryFilter.value = category;
  }

  renderProducts();

  const productSection = document.getElementById("products");

  if (productSection) {
    productSection.scrollIntoView({ behavior: "smooth" });
  }
}

/* =========================================
   3. SHOPPING CART
========================================= */

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1
    });
  }

  saveCart();
  alert(product.name + " added to your cart!");
}

function saveCart() {
  localStorage.setItem("kisakyeCart", JSON.stringify(cart));

  const countElement = document.getElementById("cartCount");

  if (countElement) {
    countElement.textContent = cart.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );
  }

  renderCart();
}

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const totalElement = document.getElementById("cartTotal");

  // Cart is displayed only on pages containing these elements.
  if (!cartItems || !totalElement) return;

  cartItems.innerHTML = "";

  let total = 0;

  if (cart.length === 0) {
    cartItems.innerHTML =
      '<p class="empty">Your cart is empty.</p>';
  }

  cart.forEach(item => {
    const subtotal =
      Number(item.price) * Number(item.quantity);

    total += subtotal;

    const row = document.createElement("div");
    row.className = "cart-item";

    const details = document.createElement("div");
    details.textContent =
      item.name + " × " + item.quantity +
      " — " + formatPrice(subtotal);

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.style.color = "red";
    removeButton.style.border = "none";
    removeButton.style.background = "transparent";
    removeButton.style.cursor = "pointer";
    removeButton.onclick = () => removeFromCart(item.id);

    row.append(details, removeButton);
    cartItems.appendChild(row);
  });

  totalElement.textContent = "Total: " + formatPrice(total);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

function showCart() {
  const cartSection = document.getElementById("cart");

  if (cartSection) {
    cartSection.scrollIntoView({ behavior: "smooth" });
  }
}

/* =========================================
   4. CUSTOMER ORDERS AND CHECKOUT
========================================= */


function checkout() {
  if (cart.length === 0) {
    alert("Your shopping cart is empty.");
    return;
  }

  // Collect customer information
  const customerName = prompt("Enter your full name:");
  if (!customerName || !customerName.trim()) {
    alert("Customer name is required.");
    return;
  }

  const customerPhone = prompt("Enter your phone number:");
  if (!customerPhone || !customerPhone.trim()) {
    alert("Customer phone number is required.");
    return;
  }

  const deliveryLocation = prompt("Enter your delivery location:");
  if (!deliveryLocation || !deliveryLocation.trim()) {
    alert("Delivery location is required.");
    return;
  }

  let total = 0;

  const orderItems = cart.map(item => {
    const subtotal =
      Number(item.price) * Number(item.quantity);

    total += subtotal;

    return {
      id: item.id,
      name: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity),
      subtotal: subtotal
    };
  });

  const order = {
    id: "KIS-" + Date.now(),
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    deliveryLocation: deliveryLocation.trim(),
    items: orderItems,
    total: total,
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  const orders = getStoredData("kisakyeOrders", []);
  orders.unshift(order);

  localStorage.setItem(
    "kisakyeOrders",
    JSON.stringify(orders)
  );

  let message =
    "Hello, I want to order from Kisakye Marketplace:\n\n";

  message += "Customer: " + order.customerName + "\n";
  message += "Phone: " + order.customerPhone + "\n";
  message += "Delivery location: " + order.deliveryLocation + "\n\n";

  orderItems.forEach(item => {
    message +=
      item.name + " x " + item.quantity +
      " = " + formatPrice(item.subtotal) + "\n";
  });

  message += "\nTotal: " + formatPrice(total);
  message += "\nOrder number: " + order.id;

  const whatsappURL =
    "https://wa.me/?text=" + encodeURIComponent(message);

  alert(
    "Your order has been saved! Your order number is " + order.id
  );

  window.open(whatsappURL, "_blank");
}

function renderCustomerOrders() {
  const container = document.getElementById("ordersList");
  if (!container) return;

  const orders = getStoredData("kisakyeOrders", []);

  const totalElement =
    document.getElementById("totalCustomerOrders");

  const pendingElement =
    document.getElementById("pendingCustomerOrders");

  const completedElement =
    document.getElementById("completedCustomerOrders");

  if (totalElement) {
    totalElement.textContent = orders.length;
  }

  if (pendingElement) {
    pendingElement.textContent =
      orders.filter(order => order.status === "Pending").length;
  }

  if (completedElement) {
    completedElement.textContent =
      orders.filter(order => order.status === "Completed").length;
  }

  container.innerHTML = "";

  if (orders.length === 0) {
    container.textContent = "You have not placed any orders yet.";
    return;
  }

  orders.forEach(order => {
    const card = document.createElement("div");
    card.className = "feature-card";

    const heading = document.createElement("h3");
    heading.textContent = "Order " + order.id;

    const date = document.createElement("p");
    date.textContent =
      "Date: " + new Date(order.createdAt).toLocaleString();

    const status = document.createElement("p");
    status.textContent = "Status: " + order.status;

    const total = document.createElement("p");
    total.textContent = "Total: " + formatPrice(order.total);

    const items = document.createElement("p");
    items.textContent = order.items.map(item =>
      item.name + " × " + item.quantity
    ).join(", ");

    card.append(heading, date, status, total, items);
    container.appendChild(card);
  });
}

/* =========================================
   5. SELL A PRODUCT
========================================= */

const sellForm = document.getElementById("sellForm");

if (sellForm) {
  sellForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name =
      document.getElementById("sellerProduct")?.value.trim();

    const price =
      Number(document.getElementById("sellerPrice")?.value);

    const category =
      document.getElementById("sellerCategory")?.value;

    const location =
      document.getElementById("productLocation")?.value.trim();

    const phone =
      document.getElementById("productPhone")?.value.trim();

    const image =
      document.getElementById("sellerImage")?.value.trim();

    const description =
      document.getElementById("sellerDescription")?.value.trim();

    if (!name || price <= 0 || !category || !location || !phone) {
      alert("Please complete all required fields.");
      return;
    }

    const newProduct = {
      id: Date.now(),
      name: name,
      price: price,
      category: category,
      location: location,
      phone: phone,
      image: image ||
        "https://placehold.co/600x400?text=Your+Product",
      description: description
    };

    products.unshift(newProduct);

    saveProducts();
    renderProducts();

    this.reset();

    alert("Your product has been published successfully!");

    const productSection = document.getElementById("products");

    if (productSection) {
      productSection.scrollIntoView({ behavior: "smooth" });
    }
  });
}

/* =========================================
   6. CONTACT SELLER
========================================= */

function contactSeller(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  let phone = String(product.phone || "").replace(/\D/g, "");

  if (phone.startsWith("0")) {
    phone = "256" + phone.substring(1);
  }

  if (!phone) {
    alert("The seller has not provided a WhatsApp number.");
    return;
  }

  const message =
    "Hello, I found your product '" + product.name +
    "' on Kisakye Digital Marketplace. Is it still available?";

  const whatsappURL =
    "https://wa.me/" + phone +
    "?text=" + encodeURIComponent(message);

  window.open(whatsappURL, "_blank");
}

/* =========================================
   7. WISHLIST
========================================= */

function saveWishlist() {
  localStorage.setItem(
    "kisakyeWishlist",
    JSON.stringify(wishlist)
  );

  renderWishlist();
  renderProducts();
}

function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
  } else {
    wishlist.push(id);
  }

  saveWishlist();
}

function renderWishlist() {
  const container = document.getElementById("wishlistItems");
  if (!container) return;

  container.innerHTML = "";

  const saved = products.filter(product =>
    wishlist.includes(product.id)
  );

  if (saved.length === 0) {
    container.textContent = "Your wishlist is empty.";
    return;
  }

  saved.forEach(product => {
    const card = document.createElement("div");
    card.className = "feature-card";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = formatPrice(product.price);

    const remove = document.createElement("button");
    remove.className = "secondary-btn";
    remove.textContent = "Remove";
    remove.onclick = () => toggleWishlist(product.id);

    const add = document.createElement("button");
    add.className = "secondary-btn";
    add.textContent = "Add to Cart";
    add.onclick = () => addToCart(product.id);

    card.append(title, price, remove, add);
    container.appendChild(card);
  });
}

/* =========================================
   8. WHOLESALE ENQUIRY
========================================= */

const bulkForm = document.getElementById("bulkForm");

if (bulkForm) {
  bulkForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name =
      document.getElementById("bulkName")?.value.trim();

    const phone =
      document.getElementById("bulkPhone")?.value.trim();

    const product =
      document.getElementById("bulkProduct")?.value.trim();

    const quantity =
      document.getElementById("bulkQuantity")?.value;

    const location =
      document.getElementById("bulkLocation")?.value.trim();

    const type =
      document.getElementById("bulkType")?.value;

    const message =
      "KISAKYE WHOLESALE ENQUIRY\n" +
      "Name: " + name + "\n" +
      "Phone: " + phone + "\n" +
      "Product: " + product + "\n" +
      "Quantity: " + quantity + "\n" +
      "Location: " + location + "\n" +
      "Buyer type: " + type;

    window.open(
      "https://wa.me/?text=" + encodeURIComponent(message),
      "_blank"
    );
  });
}

/* =========================================
   9. CUSTOMER REVIEWS
========================================= */

function renderReviews() {
  const container = document.getElementById("reviewList");
  if (!container) return;

  container.innerHTML = "";

  reviews.forEach(review => {
    const item = document.createElement("div");
    item.className = "review";

    const name = document.createElement("strong");
    name.textContent = review.name;

    const stars = document.createElement("div");
    stars.className = "review-stars";
    stars.textContent =
      "★".repeat(review.rating) +
      "☆".repeat(5 - review.rating);

    const message = document.createElement("p");
    message.textContent = review.message;

    item.append(name, stars, message);
    container.appendChild(item);
  });
}

const reviewForm = document.getElementById("reviewForm");

if (reviewForm) {
  reviewForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name =
      document.getElementById("reviewName")?.value.trim();

    const rating =
      Number(document.getElementById("reviewRating")?.value);

    const message =
      document.getElementById("reviewMessage")?.value.trim();

    if (!name || !rating || !message) {
      alert("Please complete all review fields.");
      return;
    }

    reviews.unshift({ name, rating, message });

    localStorage.setItem(
      "kisakyeReviews",
      JSON.stringify(reviews)
    );

    renderReviews();
    this.reset();

    alert("Thank you for your review!");
  });
}

/* =========================================
   10. FAQ
========================================= */

function toggleFAQ(button) {
  if (button && button.parentElement) {
    button.parentElement.classList.toggle("open");
  }
}

/* =========================================
   11. CUSTOMER SUPPORT
========================================= */

function sendSupportMessage() {
  const name =
    document.getElementById("supportName")?.value.trim();

  const phone =
    document.getElementById("supportPhone")?.value.trim();

  const message =
    document.getElementById("supportMessage")?.value.trim();

  if (!name || !phone || !message) {
    alert("Please complete all support fields.");
    return;
  }

  const text =
    "KISAKYE CUSTOMER SUPPORT\n" +
    "Name: " + name + "\n" +
    "Phone: " + phone + "\n" +
    "Message: " + message;

  window.open(
    "https://wa.me/?text=" + encodeURIComponent(text),
    "_blank"
  );
}

/* =========================================
   12. SELLER REGISTRATION
========================================= */

const sellerForm =
  document.getElementById("sellerRegistrationForm");

if (sellerForm) {
  sellerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const fullName =
      document.getElementById("sellerName")?.value.trim();

    const businessName =
      document.getElementById("businessName")?.value.trim();

    const phone =
      document.getElementById("sellerPhone")?.value.trim();

    const location =
      document.getElementById("sellerLocation")?.value.trim();

    const message =
      document.getElementById("sellerRegistrationMessage");

    if (!fullName || !businessName || !phone || !location) {
      alert("Please fill in all four seller details.");
      return;
    }

    const oldSeller = getStoredData(
      "kisakyeSellerProfile",
      null
    );

    const seller = {
      id: oldSeller?.id || Date.now(),
      fullName: fullName,
      businessName: businessName,
      phone: phone,
      location: location,
      registeredAt: oldSeller?.registeredAt ||
        new Date().toISOString(),
      subscription: oldSeller?.subscription || "None",
      subscriptionStatus:
        oldSeller?.subscriptionStatus || "Not subscribed",
      subscriptionExpiry:
        oldSeller?.subscriptionExpiry || null,
      adminStatus: oldSeller?.adminStatus || "Pending"
    };

    localStorage.setItem(
      "kisakyeSellerProfile",
      JSON.stringify(seller)
    );

    if (message) {
      message.textContent =
        "Registration successful! Your seller profile has been saved.";
      message.style.color = "green";
    }

    this.reset();
    renderSellerDashboard();

    alert("Seller registration successful!");
  });
}

/* =========================================
   13. SELLER DASHBOARD
========================================= */

function renderSellerDashboard() {
  const seller = getStoredData(
    "kisakyeSellerProfile",
    null
  );

  const message = document.getElementById("dashboardMessage");

  if (!seller) {
    if (message) {
      message.textContent =
        "Please register as a seller to access your dashboard.";
    }
    return;
  }

  const fields = {
    dashboardSellerName: "Seller: " + seller.fullName,
    dashboardBusinessName: "Business: " + seller.businessName,
    dashboardSellerPhone: "Phone: " + seller.phone,
    dashboardSellerLocation: "Location: " + seller.location,
    dashboardSubscription:
      seller.subscription || "Not subscribed",
    dashboardExpiry: seller.subscriptionExpiry
      ? "Expires: " +
        new Date(seller.subscriptionExpiry).toLocaleDateString()
      : "No active subscription",
    dashboardProductCount:
      "Your products are managed in the product section."
  };

  Object.entries(fields).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });

  if (message) {
    message.textContent =
      "Your seller profile is ready. Choose a subscription to publish products.";
    message.style.color = "green";
  }
}

/* =========================================
   14. SELLER SUBSCRIPTION PLANS
========================================= */

function selectSellerPlan(plan, amount) {
  const seller = getStoredData(
    "kisakyeSellerProfile",
    null
  );

  const display =
    document.getElementById("selectedSellerPlan");

  if (!seller) {
    if (display) {
      display.textContent =
        "Please register as a seller before choosing a subscription.";
    }

    alert("Please register as a seller first.");
    return;
  }

  let days = 1;

  if (plan === "Weekly") days = 7;
  if (plan === "Monthly") days = 30;

  const selectedPlan = {
    plan: plan,
    amount: Number(amount),
    days: days,
    status: "Payment pending",
    selectedAt: new Date().toISOString()
  };

  localStorage.setItem(
    "kisakyePendingSubscription",
    JSON.stringify(selectedPlan)
  );

  if (display) {
    display.innerHTML = `
      <div class="feature-card">
        <h3>Selected Subscription</h3>
        <h2>${plan} Plan</h2>
        <h2>${formatPrice(amount)}</h2>
        <p>Validity: ${days} day(s)</p>
        <p>Payment status: Pending</p>
        <button class="primary-btn"
          onclick="document.getElementById('seller-payment')?.scrollIntoView({behavior:'smooth'})">
          Continue to Payment
        </button>
      </div>
    `;
  }

  const planName =
    document.getElementById("paymentPlanName");

  const planAmount =
    document.getElementById("paymentPlanAmount");

  const planDuration =
    document.getElementById("paymentPlanDuration");

  if (planName) planName.textContent = plan + " Plan";
  if (planAmount) planAmount.textContent = formatPrice(amount);
  if (planDuration) {
    planDuration.textContent = "Valid for " + days + " day(s)";
  }
}

/* =========================================
   15. MANUAL SUBSCRIPTION PAYMENT
========================================= */

const sellerPaymentForm =
  document.getElementById("sellerPaymentForm");

if (sellerPaymentForm) {
  sellerPaymentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const selectedPlan = getStoredData(
      "kisakyePendingSubscription",
      null
    );

    const method =
      document.getElementById("paymentMethod")?.value;

    const phone =
      document.getElementById("paymentPhone")?.value.trim();

    const reference =
      document.getElementById("paymentReference")?.value.trim();

    const message =
      document.getElementById("paymentMessage");

    if (!selectedPlan) {
      if (message) {
        message.textContent =
          "Please select a subscription plan first.";
      }
      return;
    }

    if (!method || !phone || !reference) {
      if (message) {
        message.textContent =
          "Please complete all payment details.";
      }
      return;
    }

    const receivingNumber =
      method === "MTN Mobile Money"
        ? "0773011208"
        : "0745538612";

    const paymentSubmission = {
      plan: selectedPlan.plan,
      amount: selectedPlan.amount,
      days: selectedPlan.days,
      paymentMethod: method,
      receivingNumber: receivingNumber,
      customerPhone: phone,
      transactionID: reference,
      status: "Awaiting manual verification",
      submittedAt: new Date().toISOString()
    };

    localStorage.setItem(
      "kisakyePaymentSubmission",
      JSON.stringify(paymentSubmission)
    );

    const notificationText =
      "NEW KISAKYE MARKETPLACE SUBSCRIPTION PAYMENT" +
      "\nPlan: " + selectedPlan.plan +
      "\nAmount: " + formatPrice(selectedPlan.amount) +
      "\nNetwork: " + method +
      "\nReceiving Number: " + receivingNumber +
      "\nCustomer Phone: " + phone +
      "\nTransaction ID: " + reference +
      "\nStatus: Awaiting manual verification.";

    const encodedMessage =
      encodeURIComponent(notificationText);

    const mtnLink =
      "https://wa.me/256773011208?text=" + encodedMessage;

    const airtelLink =
      "https://wa.me/256745538612?text=" + encodedMessage;

    if (message) {
      message.style.color = "#b45309";

      message.innerHTML =
        "Payment details submitted. Awaiting manual verification." +
        "<br><br>" +
        "Send your notification using either WhatsApp link:" +
        "<br><br>" +
        '<a href="' + mtnLink + '" target="_blank">' +
        "Notify MTN WhatsApp (0773011208)</a>" +
        "<br><br>" +
        '<a href="' + airtelLink + '" target="_blank">' +
        "Notify Airtel WhatsApp (0745538612)</a>" +
        "<br><br>" +
        "Open the link and press Send in WhatsApp.";
    }

    this.reset();

    alert(
      "Payment details submitted. Your payment is waiting for admin verification."
    );
  });
}

/* =========================================
   16. ADMIN DATA HELPERS
========================================= */

function getAdminSeller() {
  return getStoredData("kisakyeSellerProfile", null);
}

function getAdminPayment() {
  return getStoredData("kisakyePaymentSubmission", null);
}

/* =========================================
   17. ADMIN LOGIN AND LOGOUT
========================================= */

function adminLogin() {
  const password = document.getElementById("adminPassword").value;
  const message = document.getElementById("adminLoginMessage");

  if (password === "1234") {
    document.getElementById("adminControls").style.display = "block";

    message.textContent = "Welcome, Administrator!";
    message.style.color = "green";

    // Load all admin dashboard sections
    updateAdminStats();
    renderAdminProducts();
    renderAdminSellers();
    renderAdminPayments();
    renderAdminSubscriptions();

  } else {
    message.textContent = "Incorrect password. Try again.";
    message.style.color = "red";
  }
}

/* =========================================
   18. ADMIN STATISTICS
========================================= */

function updateAdminStats() {
  const seller = getAdminSeller();
  const payment = getAdminPayment();

  const stats = {
    adminTotalProducts: products.length,
    adminTotalSellers: seller ? 1 : 0,
    adminTotalPayments: payment ? 1 : 0,
    adminPendingPayments:
      payment &&
      payment.status === "Awaiting manual verification" ? 1 : 0,
    adminApprovedPayments:
      payment && payment.status === "Approved" ? 1 : 0,
    adminRevenue:
      payment && payment.status === "Approved"
        ? formatPrice(payment.amount)
        : formatPrice(0)
  };

  Object.entries(stats).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  });
}

/* =========================================
   19. ADMIN PRODUCT MANAGEMENT
========================================= */

function renderAdminProducts() {
  const container =
    document.getElementById("adminProductList");

  if (!container) return;

  container.innerHTML = "";

  if (!products.length) {
    container.textContent = "No products available.";
    return;
  }

  const search =
    document.getElementById("adminProductSearch")
      ?.value.toLowerCase() || "";

  const filtered = products.filter(product =>
    String(product.name || "").toLowerCase().includes(search)
  );

  if (filtered.length === 0) {
    container.textContent = "No matching products found.";
    return;
  }

  filtered.forEach(product => {
    const item = document.createElement("div");
    item.className = "cart-item";

    const details = document.createElement("p");
    details.textContent =
      (product.name || "Unnamed product") +
      " - " + formatPrice(product.price);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "secondary-btn";
    button.textContent = "Delete Product";

    button.onclick = function() {
      if (!confirm("Are you sure you want to delete this product?")) {
        return;
      }

      products = products.filter(p => p.id !== product.id);

      saveProducts();
      renderProducts();
      refreshAdminDashboard();

      alert("Product deleted.");
    };

    item.append(details, button);
    container.appendChild(item);
  });
}

const adminProductSearch =
  document.getElementById("adminProductSearch");

if (adminProductSearch) {
  adminProductSearch.addEventListener(
    "input",
    renderAdminProducts
  );
}

/* =========================================
   20. ADMIN SELLER MANAGEMENT
========================================= */

function renderAdminSellers() {
  const container =
    document.getElementById("adminSellerList");

  if (!container) return;

  container.innerHTML = "";

  const seller = getAdminSeller();

  if (!seller) {
    container.textContent = "No registered sellers found.";
    return;
  }

  const card = document.createElement("div");
  card.className = "feature-card";

  const details = document.createElement("p");
  details.textContent =
    "Name: " + (seller.fullName || "Not provided") +
    " | Business: " + (seller.businessName || "Not provided") +
    " | Phone: " + (seller.phone || "Not provided") +
    " | Location: " + (seller.location || "Not provided");

  const status = document.createElement("h3");
  status.textContent =
    "Seller status: " + (seller.adminStatus || "Pending");

  const approve = document.createElement("button");
  approve.type = "button";
  approve.className = "primary-btn";
  approve.textContent = "Approve Seller";
  approve.onclick = () => updateSellerAdminStatus("Approved");

  const suspend = document.createElement("button");
  suspend.type = "button";
  suspend.className = "secondary-btn";
  suspend.textContent = "Suspend Seller";
  suspend.onclick = () => updateSellerAdminStatus("Suspended");

  const reactivate = document.createElement("button");
  reactivate.type = "button";
  reactivate.className = "primary-btn";
  reactivate.textContent = "Reactivate Seller";
  reactivate.onclick = () => updateSellerAdminStatus("Approved");

  card.append(details, status, approve, suspend, reactivate);
  container.appendChild(card);
}

function updateSellerAdminStatus(newStatus) {
  const seller = getAdminSeller();

  if (!seller) {
    alert("No registered seller found.");
    return;
  }

  if (!confirm("Change this seller's status to " + newStatus + "?")) {
    return;
  }

  seller.adminStatus = newStatus;

  localStorage.setItem(
    "kisakyeSellerProfile",
    JSON.stringify(seller)
  );

  renderAdminSellers();
  updateAdminStats();

  alert("Seller status changed to " + newStatus + ".");
}

/* =========================================
   21. ADMIN PAYMENT MANAGEMENT
========================================= */

function renderAdminPayments() {
  const container =
    document.getElementById("adminPaymentList");

  if (!container) return;

  container.innerHTML = "";

  const payment = getAdminPayment();

  if (!payment) {
    container.textContent = "No payment submissions yet.";
    return;
  }

  const card = document.createElement("div");
  card.className = "feature-card";

  const details = document.createElement("p");

  details.textContent =
    "Plan: " + payment.plan +
    " | Amount: " + formatPrice(payment.amount) +
    " | Network: " + payment.paymentMethod +
    " | Receiving Number: " + payment.receivingNumber +
    " | Customer Phone: " + payment.customerPhone +
    " | Transaction ID: " + payment.transactionID +
    " | Status: " + payment.status;

  card.appendChild(details);

  if (payment.status === "Awaiting manual verification") {
    const approve = document.createElement("button");
    approve.type = "button";
    approve.className = "primary-btn";
    approve.textContent = "Approve Payment";
    approve.onclick = approveSellerPayment;

    const reject = document.createElement("button");
    reject.type = "button";
    reject.className = "secondary-btn";
    reject.textContent = "Reject Payment";
    reject.onclick = rejectSellerPayment;

    card.append(approve, reject);
  }

  container.appendChild(card);
}

/* =========================================
   22. APPROVE SELLER PAYMENT
========================================= */

function approveSellerPayment() {
  const payment = getAdminPayment();

  if (
    !payment ||
    payment.status !== "Awaiting manual verification"
  ) {
    alert("No pending payment is available.");
    return;
  }

  const seller = getAdminSeller();

  if (!seller) {
    alert("No registered seller profile was found.");
    return;
  }

  const confirmed = confirm(
    "Have you personally confirmed receiving " +
    formatPrice(payment.amount) +
    " in your mobile money account?"
  );

  if (!confirmed) return;

  const days = Number(payment.days) || 1;
  const expiry = new Date();

  expiry.setDate(expiry.getDate() + days);

  seller.subscription = payment.plan;
  seller.subscriptionStatus = "Active";
  seller.subscriptionExpiry = expiry.toISOString();

  payment.status = "Approved";
  payment.approvedAt = new Date().toISOString();

  localStorage.setItem(
    "kisakyeSellerProfile",
    JSON.stringify(seller)
  );

  localStorage.setItem(
    "kisakyePaymentSubmission",
    JSON.stringify(payment)
  );

  refreshAdminDashboard();
  renderSellerDashboard();

  alert("Payment approved! Seller subscription activated.");
}

function rejectSellerPayment() {
  const payment = getAdminPayment();

  if (
    !payment ||
    payment.status !== "Awaiting manual verification"
  ) {
    alert("No pending payment is available.");
    return;
  }

  if (!confirm("Are you sure you want to reject this payment?")) {
    return;
  }

  payment.status = "Rejected";
  payment.rejectedAt = new Date().toISOString();

  localStorage.setItem(
    "kisakyePaymentSubmission",
    JSON.stringify(payment)
  );

  refreshAdminDashboard();

  alert("Payment rejected.");
}

/* =========================================
   23. ADMIN SUBSCRIPTION MANAGEMENT
========================================= */

function renderAdminSubscriptions() {
  const container =
    document.getElementById("adminSubscriptionList");

  if (!container) return;

  container.innerHTML = "";

  const seller = getAdminSeller();

  if (!seller) {
    container.textContent =
      "No subscription information available.";
    return;
  }

  const details = document.createElement("p");

  details.textContent =
    "Seller: " + (seller.fullName || "Not provided") +
    " | Plan: " + (seller.subscription || "None") +
    " | Status: " +
    (seller.subscriptionStatus || "Not subscribed") +
    " | Expiry: " +
    (seller.subscriptionExpiry
      ? new Date(seller.subscriptionExpiry).toLocaleDateString()
      : "Not available");

  container.appendChild(details);
}

/* =========================================
   24. REFRESH ADMIN DASHBOARD
========================================= */

function refreshAdminDashboard() {
  updateAdminStats();
  renderAdminProducts();
  renderAdminSellers();
  renderAdminPayments();
  renderAdminSubscriptions();
  renderAdminCustomers();
  renderAdminOrders();
  renderAdminSalesReports();
}
document.addEventListener("DOMContentLoaded", function() {
  const searchInput = document.getElementById("adminOrderSearch");

  if (searchInput) {
    searchInput.addEventListener("input", function() {
      renderAdminOrders();
    });
  }
});

/* =========================================
   25. LOAD WEBSITE FEATURES
========================================= */

document.addEventListener("DOMContentLoaded", function() {
  renderProducts();
  saveCart();
  renderWishlist();
  renderReviews();
  renderSellerDashboard();
  renderCustomerOrders();
  updateAdminStats();

  const adminControls = document.getElementById("adminControls");

  if (adminControls && adminControls.style.display !== "none") {
    refreshAdminDashboard();
  }
});

/* =====================================
   CUSTOMER MANAGEMENT - ADMIN
===================================== */

function renderAdminCustomers() {
  const container = document.getElementById("adminCustomerList");
  const totalElement = document.getElementById("adminTotalCustomers");

  if (!container) return;

  const orders = getStoredData("kisakyeOrders", []);

  // Get unique customers using their phone numbers
  const customers = [];

  orders.forEach(order => {
    const phone = order.customerPhone || "";

    if (phone && !customers.some(customer => customer.phone === phone)) {
      customers.push({
        name: order.customerName || "Not provided",
        phone: phone,
        location: order.deliveryLocation || "Not provided",
        orders: orders.filter(item => item.customerPhone === phone).length
      });
    }
  });

  if (totalElement) {
    totalElement.textContent = customers.length;
  }

  container.innerHTML = "";

  if (customers.length === 0) {
    container.textContent = "No customers found yet. New customer orders will appear here.";
    return;
  }

  customers.forEach(customer => {
    const card = document.createElement("div");
    card.className = "feature-card";

    const name = document.createElement("h3");
    name.textContent = "👤 " + customer.name;

    const phone = document.createElement("p");
    phone.textContent = "Phone: " + customer.phone;

    const location = document.createElement("p");
    location.textContent = "Location: " + customer.location;

    const ordersCount = document.createElement("p");
    ordersCount.textContent = "Total Orders: " + customer.orders;

    card.append(name, phone, location, ordersCount);
    container.appendChild(card);
  });
}

/* =====================================
   ADMIN ORDER MANAGEMENT
===================================== */

function renderAdminOrders() {
  const container = document.getElementById("adminOrderList");

  if (!container) return;

  const allOrders = getStoredData("kisakyeOrders", []);

const searchInput = document.getElementById("adminOrderSearch");
const searchTerm = searchInput
  ? searchInput.value.toLowerCase().trim()
  : "";

const orders = allOrders.filter(order =>
  (order.id || "").toLowerCase().includes(searchTerm) ||
  (order.customerName || "").toLowerCase().includes(searchTerm) ||
  (order.customerPhone || "").toLowerCase().includes(searchTerm)
);

  const total = document.getElementById("adminOrdersTotal");
  const pending = document.getElementById("adminOrdersPending");
  const completed = document.getElementById("adminOrdersCompleted");

  if (total) total.textContent = orders.length;

  if (pending) {
    pending.textContent =
      orders.filter(order => order.status === "Pending").length;
  }

  if (completed) {
    completed.textContent =
      orders.filter(order => order.status === "Completed").length;
  }

  container.innerHTML = "";

  if (orders.length === 0) {
    container.textContent = "No customer orders available yet.";
    return;
  }

  orders.forEach(order => {
    const card = document.createElement("div");
    card.className = "feature-card";

    const heading = document.createElement("h3");
    heading.textContent = "Order: " + order.id;

    const customer = document.createElement("p");
    customer.textContent =
      "Customer: " + (order.customerName || "Not provided");

    const phone = document.createElement("p");
    phone.textContent =
      "Phone: " + (order.customerPhone || "Not provided");

    const location = document.createElement("p");
    location.textContent =
      "Delivery: " + (order.deliveryLocation || "Not provided");

    const amount = document.createElement("p");
    amount.textContent = "Total: " + formatPrice(order.total);

    const status = document.createElement("p");
    status.textContent = "Status: " + order.status;

    const items = document.createElement("p");
    items.textContent = "Products: " +
      order.items.map(item => item.name + " x " + item.quantity).join(", ");

    card.append(heading, customer, phone, location, amount, status, items);

    const processing = document.createElement("button");
    processing.textContent = "Processing";
    processing.onclick = () => updateOrderStatus(order.id, "Processing");

    const complete = document.createElement("button");
    complete.textContent = "Complete Order";
    complete.onclick = () => updateOrderStatus(order.id, "Completed");

    const cancel = document.createElement("button");
    cancel.textContent = "Cancel Order";
    cancel.className = "secondary-btn";
    cancel.onclick = () => updateOrderStatus(order.id, "Cancelled");

    card.append(processing, complete, cancel);
    container.appendChild(card);
  });
}

function updateOrderStatus(orderId, newStatus) {
  const orders = getStoredData("kisakyeOrders", []);

  const order = orders.find(item => item.id === orderId);

  if (!order) {
    alert("Order not found.");
    return;
  }

  if (!confirm("Change order status to " + newStatus + "?")) {
    return;
  }

  order.status = newStatus;

  localStorage.setItem("kisakyeOrders", JSON.stringify(orders));

  renderAdminOrders();
  renderCustomerOrders();

  alert("Order status updated successfully!");
}

/* =====================================
   ADMIN SALES REPORTS
===================================== */

function renderAdminSalesReports() {
  const orders = getStoredData("kisakyeOrders", []);

  const completedOrders = orders.filter(
    order => order.status === "Completed"
  );

  const now = new Date();

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const totalRevenue = completedOrders.reduce(
    (sum, order) => sum + Number(order.total || 0), 0
  );

  const todayRevenue = completedOrders
    .filter(order => new Date(order.createdAt) >= today)
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  const weeklyRevenue = completedOrders
    .filter(order => new Date(order.createdAt) >= weekStart)
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  const monthlyRevenue = completedOrders
    .filter(order => new Date(order.createdAt) >= monthStart)
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  document.getElementById("salesTotalRevenue").textContent =
    formatPrice(totalRevenue);

  document.getElementById("salesToday").textContent =
    formatPrice(todayRevenue);

  document.getElementById("salesWeekly").textContent =
    formatPrice(weeklyRevenue);

  document.getElementById("salesMonthly").textContent =
    formatPrice(monthlyRevenue);

  document.getElementById("salesCompletedOrders").textContent =
    completedOrders.length;

  const history = document.getElementById("salesHistory");

  if (!history) return;

  history.innerHTML = "";

  if (completedOrders.length === 0) {
    history.textContent = "No completed sales yet.";
    return;
  }

  completedOrders.forEach(order => {
    const card = document.createElement("div");
    card.className = "feature-card";

    const details = document.createElement("p");
    details.textContent =
      "Order: " + order.id +
      " | Date: " + new Date(order.createdAt).toLocaleDateString() +
      " | Amount: " + formatPrice(order.total);

    card.appendChild(details);
    history.appendChild(card);
  });
}
// KISAKYE MARKETPLACE BACKEND CONNECTION

const KISAKYE_SERVER = "http://localhost:5000";

async function checkKisakyeServer() {
    try {
        const response = await fetch(KISAKYE_SERVER);

        const message = await response.text();

        console.log("Backend connection:", message);

        return true;
    } catch (error) {
        console.error("Backend connection failed:", error);
        return false;
    }
}

checkKisakyeServer();