// CeylonMemo Categories
const categoriesData = [
  { icon: "🥜", title: "1. Dry Foods", desc: "Roasted Sri Lankan cashews, dehydrated tropical fruits & healthy trail snacks." },
  { icon: "🫙", title: "2. Preserved Foods", desc: "Authentic Sri Lankan Achcharu, mango chutney & traditional bottled delicacies." },
  { icon: "🌶️", title: "3. Spices", desc: "Pure Ceylon Cinnamon, Matale black pepper, cardamom, cloves & spice packs." },
  { icon: "🍵", title: "4. Ceylon Tea", desc: "Nuwara Eliya Golden Tips, Silver Tips, single-estate loose leaf & artisanal teas." },
  { icon: "👗", title: "5. Fashion", desc: "Handloom Batik sarees, vibrant Batik shirts, sarongs & hill-country wool clothing." },
  { icon: "📿", title: "6. Jewellery", desc: "Handcrafted eco-jewellery made from natural woods, seeds & traditional materials." },
  { icon: "🥥", title: "7. Accessories", desc: "Polished coconut shell key tags, eco-friendly wallets & everyday souvenirs." },
  { icon: "🎭", title: "8. Memory Items", desc: "Cane baskets (වේවැල් කූඩ), clay pottery, Ambalangoda masks & traditional puppets." },
  { icon: "🌿", title: "9. Ayurveda & Beauty", desc: "Herbal balms, sandalwood skincare, natural soaps & authentic Hela Wedakama care." },
  { icon: "🎁", title: "10. Curated Gift Boxes", desc: "Multi-item Ceylon Memory Boxes packed securely for your flight home." }
];

const PLAN_RULES = {
  "Mini Shop": { maxItems: 3, commission: "10%", approval: "3 working days", monthly: "LKR 999" },
  "Gold Shop": { maxItems: 10, commission: "12%", approval: "1 working day", monthly: "LKR 2,999" },
  "Diamond Shop": { maxItems: Infinity, commission: "15%", approval: "12 hours", monthly: "LKR 4,999" }
};

// Single Admin Credentials (Public registration blocks Admin)
const SINGLE_ADMIN = {
  name: "CeylonMemo Admin",
  email: "admin@ceylonmemo.lk",
  password: "admin123",
  role: "admin"
};

let memoryStore = {
  users: {},
  products: [
    {
      id: 1,
      name: "Roasted Sri Lankan Cashews (500g)",
      category: "Dry Foods",
      seller: "Kurunegala Harvest",
      sellerEmail: "sample-seller@ceylonmemo.lk",
      price: 14,
      soldCount: 48,
      rating: 4.9,
      image: "assets/prod-cashews.jpg",
      emoji: "🥜",
      status: "Approved",
      desc: "Crisp, lightly salted whole cashews packed in a sealed travel pouch."
    },
    {
      id: 2,
      name: "Nuwara Eliya Silver Tips Tea",
      category: "Ceylon Tea",
      seller: "Highland Leaf Estates",
      sellerEmail: "sample-seller@ceylonmemo.lk",
      price: 24,
      soldCount: 62,
      rating: 5.0,
      image: "assets/prod-silver-tips.jpg",
      emoji: "🍵",
      status: "Approved",
      desc: "Rare unopened hand-picked tea buds from misty high-altitude gardens."
    },
    {
      id: 3,
      name: "True Ceylon Cinnamon Quills (250g)",
      category: "Spices",
      seller: "Matale Spice Co.",
      sellerEmail: "sample-seller@ceylonmemo.lk",
      price: 12,
      soldCount: 35,
      rating: 4.8,
      image: "assets/prod-cinnamon.jpg",
      emoji: "🌿",
      status: "Approved",
      desc: "Aromatic Alba & C5 grade Ceylon cinnamon with rich natural sweetness."
    },
    {
      id: 4,
      name: "Carved Wooden Mask & Cane Basket",
      category: "Memory Items",
      seller: "Ambalangoda Heritage",
      sellerEmail: "sample-seller@ceylonmemo.lk",
      price: 35,
      soldCount: 27,
      rating: 4.7,
      image: "assets/prod-mask.jpg",
      emoji: "🎭",
      status: "Approved",
      desc: "Traditional Sri Lankan folk art piece wrapped securely with bubble guard."
    },
    {
      id: 5,
      name: "Ceylon Tea, Spice & Memory Box",
      category: "Curated Gift Boxes",
      seller: "CeylonMemo Curated",
      sellerEmail: "admin@ceylonmemo.lk",
      price: 48,
      soldCount: 54,
      rating: 4.9,
      image: "assets/prod-gift-box.jpg",
      emoji: "🎁",
      status: "Approved",
      desc: "Complete gift box with Silver Tips, Cinnamon, Key Tag & greeting card."
    }
  ],
  orders: [
    {
      id: "CM-840219",
      buyerName: "Emma Watson",
      country: "United Kingdom",
      hotel: "Cinnamon Grand Colombo",
      room: "Room 412",
      checkOut: "2026-12-12",
      itemsSummary: "Nuwara Eliya Silver Tips Tea x1, Carved Wooden Mask & Cane Basket x1",
      total: "62.00",
      status: "Scheduled for Hotel Delivery"
    }
  ]
};

function saveState() {
  try {
    localStorage.setItem("ceylonmemo_state_v2", JSON.stringify(memoryStore));
  } catch (e) {}
  if (typeof renderTopBestSellers === "function") {
    renderTopBestSellers();
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem("ceylonmemo_state_v2");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.users) memoryStore.users = parsed.users;
      if (parsed.products && parsed.products.length) memoryStore.products = parsed.products;
      if (parsed.orders && parsed.orders.length) memoryStore.orders = parsed.orders;
    }
  } catch (e) {}
}

// Compute and sort Best Sellers / Top Items based on orders, soldCount & rating
function getBestSellingItems(limit = 3) {
  const products = Array.isArray(memoryStore.products) ? memoryStore.products : [];
  const orders = Array.isArray(memoryStore.orders) ? memoryStore.orders : [];

  const liveOrderCounts = {};
  orders.forEach((order) => {
    if (order.status && String(order.status).toLowerCase().includes("cancel")) return;
    if (Array.isArray(order.items)) {
      order.items.forEach((item) => {
        const key = String(item.name || item.id || "").toLowerCase();
        if (key) {
          liveOrderCounts[key] = (liveOrderCounts[key] || 0) + Number(item.qty || 1);
        }
      });
    } else if (order.itemsSummary) {
      const summary = String(order.itemsSummary).toLowerCase();
      products.forEach((p) => {
        if (p.name && summary.includes(String(p.name).toLowerCase())) {
          const pKey = String(p.name).toLowerCase();
          liveOrderCounts[pKey] = (liveOrderCounts[pKey] || 0) + 1;
        }
      });
    }
  });

  return products
    .filter((p) => !p.status || p.status === "Approved")
    .map((p) => {
      const key = String(p.name || "").toLowerCase();
      const liveOrders = liveOrderCounts[key] || 0;
      const baseSold = Number(p.soldCount || p.sales || 0);
      const rating = Number(p.rating || 4.6);
      const score = (baseSold + liveOrders * 3) * 10 + rating * 5;
      return {
        ...p,
        _totalSold: baseSold + liveOrders,
        _rankScore: score
      };
    })
    .sort((a, b) => b._rankScore - a._rankScore)
    .slice(0, limit);
}

function renderTopBestSellers() {
  const grid = document.getElementById("bestSellersTopGrid");
  if (!grid) return;

  const topItems = getBestSellingItems(3);
  if (!topItems.length) {
    grid.innerHTML = `
      <div class="cm-photo-card cm-anim-card">
        <h3>🍵 Nuwara Eliya Silver Tips Tea</h3>
        <p>Top-rated tourist favorite — approve items in Admin to rank live best sellers at the top.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = topItems
    .map((item, index) => {
      const imgSrc = item.image || item.photoUrl || "";
      return `
        <div class="cm-photo-card cm-anim-card" style="animation-delay: ${index * 0.09}s;">
          <div class="cm-media-frame">
            ${
              imgSrc
                ? `<img src="${imgSrc}" alt="${item.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />`
                : ""
            }
            <div style="display:${imgSrc ? "none" : "flex"}; width:100%; height:100%; align-items:center; justify-content:center; font-size:2.4rem;">
              ${item.emoji || "🎁"}
            </div>
            <span class="cm-media-caption">🏆 #${index + 1} Best Seller • ${item._totalSold} Sold</span>
          </div>
          <h3>${item.emoji ? item.emoji + " " : ""}${item.name}</h3>
          <p>${item.desc || item.category}</p>
          <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem;">
            <span style="color: #047857; font-weight: 800;">$${Number(item.price || 0).toFixed(2)}</span>
            <button type="button" class="btn btn-outline" style="padding: 5px 11px; font-size: 0.78rem;" onclick="openAuthModal('login', 'buyer')">Shop Now</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function switchToWorkspace(renderCallback, bgColor) {
  closeAuthModal();
  const landing = document.getElementById("landingView");
  const workspace = document.getElementById("roleWorkspace");
  if (landing) landing.classList.add("hidden");
  if (workspace) {
    workspace.classList.remove("hidden");
    document.body.style.background = bgColor || "#ffffff";
    renderCallback(workspace);
  }
  window.scrollTo(0, 0);
}

function returnToLanding() {
  const landing = document.getElementById("landingView");
  const workspace = document.getElementById("roleWorkspace");
  if (workspace) {
    workspace.classList.add("hidden");
    workspace.innerHTML = "";
  }
  if (landing) {
    landing.classList.remove("hidden");
  }
  document.body.style.background = "#ffffff";
  renderTopBestSellers();
  window.scrollTo(0, 0);
}

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  renderTopBestSellers();

  const categoryGrid = document.getElementById("categoryGrid");
  if (categoryGrid) {
    categoryGrid.innerHTML = categoriesData
      .map(
        (cat, i) => `
        <div class="cat-card cm-anim-card" style="animation-delay: ${Math.min(i * 0.04, 0.36)}s;">
          <div class="cat-icon">${cat.icon}</div>
          <h3>${cat.title}</h3>
          <p>${cat.desc}</p>
        </div>
      `
      )
      .join("");
  }

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("show");
    });
  }

  const today = new Date().toISOString().split("T")[0];
  const checkInInput = document.getElementById("checkInDate");
  const checkOutInput = document.getElementById("checkOutDate");
  if (checkInInput && checkOutInput) {
    checkInInput.min = today;
    checkInInput.addEventListener("change", () => {
      checkOutInput.min = checkInInput.value || today;
    });
  }

  selectRole("buyer");
});

function toggleBilling() {
  const isAnnual = document.getElementById("billingSwitch")?.checked;
  const priceMini = document.getElementById("price-mini");
  const noteMini = document.getElementById("note-mini");
  const priceGold = document.getElementById("price-gold");
  const noteGold = document.getElementById("note-gold");
  const priceDiamond = document.getElementById("price-diamond");
  const noteDiamond = document.getElementById("note-diamond");

  if (!priceMini || !priceGold || !priceDiamond) return;

  if (isAnnual) {
    priceMini.innerHTML = `LKR 10,789 <span>/ year</span>`;
    if (noteMini) noteMini.textContent = "Includes 10% annual discount (Save LKR 1,199)";
    priceGold.innerHTML = `LKR 28,790 <span>/ year</span>`;
    if (noteGold) noteGold.textContent = "Includes 20% annual discount (Save LKR 7,198)";
    priceDiamond.innerHTML = `LKR 35,993 <span>/ year</span>`;
    if (noteDiamond) noteDiamond.textContent = "Includes 40% annual discount (Save LKR 23,995)";
  } else {
    priceMini.innerHTML = `LKR 999 <span>/ month</span>`;
    if (noteMini) noteMini.textContent = "10% off on annual subscription";
    priceGold.innerHTML = `LKR 2,999 <span>/ month</span>`;
    if (noteGold) noteGold.textContent = "20% off on annual subscription";
    priceDiamond.innerHTML = `LKR 4,999 <span>/ month</span>`;
    if (noteDiamond) noteDiamond.textContent = "40% off on annual subscription";
  }
}

function openAuthModal(tab = "register", role = "buyer") {
  const modal = document.getElementById("authModal");
  if (!modal) return;
  modal.classList.add("open");
  switchAuthTab(tab);

  if (tab === "register") {
    selectRole(role);
  } else {
    selectLoginRole(role);
  }
}

function openAdminLoginModal() {
  openAuthModal("login", "buyer");
  const sub = document.getElementById("loginSubtitle");
  if (sub) {
    sub.innerHTML = `Owner-only Admin Sign-In (<code>${SINGLE_ADMIN.email}</code> / <code>${SINGLE_ADMIN.password}</code>)`;
  }
}

function closeAuthModal() {
  const modal = document.getElementById("authModal");
  if (modal) modal.classList.remove("open");
  clearFeedback();
}

function switchAuthTab(tab) {
  const tabRegister = document.getElementById("tabRegister");
  const tabLogin = document.getElementById("tabLogin");
  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");

  clearFeedback();

  if (tab === "register") {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
  } else {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
  }
}

function selectRole(role) {
  const roleBuyer = document.getElementById("roleBuyer");
  const roleSeller = document.getElementById("roleSeller");
  const labelBuyer = document.getElementById("labelBuyer");
  const labelSeller = document.getElementById("labelSeller");
  const buyerFields = document.getElementById("buyerFields");
  const sellerFields = document.getElementById("sellerFields");

  const buyerCountry = document.getElementById("buyerCountry");
  const checkInDate = document.getElementById("checkInDate");
  const checkOutDate = document.getElementById("checkOutDate");
  const shopName = document.getElementById("shopName");
  const sellerDistrict = document.getElementById("sellerDistrict");

  clearFeedback();

  if (role === "seller") {
    roleSeller.checked = true;
    roleBuyer.checked = false;
    labelSeller.classList.add("active");
    labelBuyer.classList.remove("active");
    sellerFields.classList.remove("hidden");
    buyerFields.classList.add("hidden");

    shopName.required = true;
    sellerDistrict.required = true;
    buyerCountry.required = false;
    checkInDate.required = false;
    checkOutDate.required = false;
  } else {
    roleBuyer.checked = true;
    roleSeller.checked = false;
    labelBuyer.classList.add("active");
    labelSeller.classList.remove("active");
    buyerFields.classList.remove("hidden");
    sellerFields.classList.add("hidden");

    buyerCountry.required = true;
    checkInDate.required = true;
    checkOutDate.required = true;
    shopName.required = false;
    sellerDistrict.required = false;
  }
}

function selectLoginRole(role) {
  const loginRoleBuyer = document.getElementById("loginRoleBuyer");
  const loginRoleSeller = document.getElementById("loginRoleSeller");
  const loginLabelBuyer = document.getElementById("loginLabelBuyer");
  const loginLabelSeller = document.getElementById("loginLabelSeller");

  if (role === "seller") {
    loginRoleSeller.checked = true;
    loginRoleBuyer.checked = false;
    loginLabelSeller.classList.add("active");
    loginLabelBuyer.classList.remove("active");
  } else {
    loginRoleBuyer.checked = true;
    loginRoleSeller.checked = false;
    loginLabelBuyer.classList.add("active");
    loginLabelSeller.classList.remove("active");
  }
}

function handleRegister(event) {
  event.preventDefault();
  const feedback = document.getElementById("regFeedback");
  feedback.className = "feedback-msg";

  const isSeller = document.getElementById("roleSeller").checked;
  const role = isSeller ? "seller" : "buyer";

  if (role !== "buyer" && role !== "seller") {
    feedback.classList.add("error");
    feedback.textContent = "Admin registration is disabled.";
    return;
  }

  const agreed = document.getElementById("offPlatformAgree").checked;
  if (!agreed) {
    feedback.classList.add("error");
    feedback.textContent = "You must agree that CeylonMemo is not responsible for off-platform transactions.";
    return;
  }

  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const phone = document.getElementById("regPhone").value.trim();
  const password = document.getElementById("regPassword").value;

  if (email === SINGLE_ADMIN.email) {
    feedback.classList.add("error");
    feedback.textContent = "This email is reserved for the single Admin account.";
    return;
  }

  let userData = { name, email, phone, role, password };

  if (role === "buyer") {
    const country = document.getElementById("buyerCountry").value.trim();
    const hotel = document.getElementById("buyerHotel").value.trim();
    const checkIn = document.getElementById("checkInDate").value;
    const checkOut = document.getElementById("checkOutDate").value;

    if (checkIn && checkOut && new Date(checkOut) < new Date(checkIn)) {
      feedback.classList.add("error");
      feedback.textContent = "Check-out date cannot be earlier than Check-in date.";
      return;
    }

    userData = { ...userData, country, hotel, checkIn, checkOut };
    memoryStore.users[email] = userData;
    saveState();
        if (typeof saveUserToSupabase === "function") saveUserToSupabase(userData);
    switchToWorkspace((el) => renderBuyerWorkspace(el, userData), "#f0fdf4");
  } else {
    const shopName = document.getElementById("shopName").value.trim();
    const district = document.getElementById("sellerDistrict").value;

    userData = {
      ...userData,
      shopName,
      district,
      plan: null,
      subscriptionStatus: "Pending Selection",
      verificationStatus: "Unverified"
    };
    memoryStore.users[email] = userData;
    saveState();
        if (typeof saveUserToSupabase === "function") saveUserToSupabase(userData);
    switchToWorkspace((el) => renderSellerWorkspace(el, userData), "#fefce8");
  }
}

function handleLogin(event) {
  event.preventDefault();
  const feedback = document.getElementById("loginFeedback");
  feedback.className = "feedback-msg";

  const selectedRole = document.getElementById("loginRoleSeller").checked ? "seller" : "buyer";
  const emailInput = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  if (emailInput === SINGLE_ADMIN.email || emailInput === "admin") {
    if (password === SINGLE_ADMIN.password) {
      switchToWorkspace((el) => renderAdminWorkspace(el, SINGLE_ADMIN), "#eff6ff");
      return;
    } else {
      feedback.classList.add("error");
      feedback.textContent = "Incorrect Admin password.";
      return;
    }
  }

  const savedUser = memoryStore.users[emailInput];
  if (!savedUser) {
    feedback.classList.add("error");
    feedback.textContent = "No account found with this email. Please Register first.";
    return;
  }

  if (savedUser.password !== password) {
    feedback.classList.add("error");
    feedback.textContent = "Incorrect password. Please try again.";
    return;
  }

  if (savedUser.role !== selectedRole) {
    feedback.classList.add("error");
    feedback.textContent = `This email is registered as a ${savedUser.role.toUpperCase()}. Switch the role checkbox above.`;
    return;
  }

  if (savedUser.role === "buyer") {
    switchToWorkspace((el) => renderBuyerWorkspace(el, savedUser), "#f0fdf4");
  } else {
    switchToWorkspace((el) => renderSellerWorkspace(el, savedUser), "#fefce8");
  }
}

function clearFeedback() {
  const regFb = document.getElementById("regFeedback");
  const logFb = document.getElementById("loginFeedback");
  if (regFb) { regFb.className = "feedback-msg"; regFb.textContent = ""; }
  if (logFb) { logFb.className = "feedback-msg"; logFb.textContent = ""; }
}

window.addEventListener("click", (e) => {
  const modal = document.getElementById("authModal");
  if (e.target === modal) closeAuthModal();
});
if (typeof isSupabaseReady === "function" && isSupabaseReady()) {
  window.addEventListener("DOMContentLoaded", async () => {
    const synced = await syncFromSupabase();
    if (synced && typeof renderAll === "function") {
      renderAll();
    }
  });
}
