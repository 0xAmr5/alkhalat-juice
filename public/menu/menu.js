import { db } from "../shared/config.js";
import {
  collection, doc, onSnapshot, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let DEFAULT_CATEGORIES = [];
let DEFAULT_ITEMS = [];
let DEFAULT_OFFERS = [];

try {
  const menuMod = await import("../shared/menu-data.js");
  DEFAULT_CATEGORIES = menuMod.FULL_CATEGORIES || menuMod.CATEGORIES || menuMod.default?.categories || [];
  DEFAULT_ITEMS = menuMod.FULL_ITEMS || menuMod.ITEMS || menuMod.MENU_ITEMS || menuMod.default?.items || [];
  DEFAULT_OFFERS = menuMod.DEFAULT_OFFERS || menuMod.OFFERS || menuMod.default?.offers || [];
} catch (err) {
  console.warn("Menu defaults fallback:", err);
}

const urlParams = new URLSearchParams(window.location.search);
const hasTableQuery = urlParams.has("table");
const rawTableVal = (urlParams.get("table") || "").trim();
const parsedTableNum = /^[1-9][0-9]*$/.test(rawTableVal) ? parseInt(rawTableVal, 10) : NaN;

let categories = [...DEFAULT_CATEGORIES];
let items = [...DEFAULT_ITEMS];
let offers = [...DEFAULT_OFFERS];
let activeCategory = "all";
let searchQuery = "";
let cart = [];
let sharedLocationUrl = "";
let toastTimer = null;
let appSettings = {
  shopName: "الخلاط X — ديماً فريش",
  deliveryFee: 20,
  tablesCount: 12,
  menuTheme: "theme-1",
  brandColor: "#D97706",
  darkMode: "auto"
};

function getMaxTablesCount() {
  const count = Number(appSettings.tablesCount || appSettings.maxTables || 12);
  return Number.isInteger(count) && count > 0 ? count : 12;
}

function getTableState() {
  if (!hasTableQuery) {
    return { isTable: false, isValid: true, tableNumber: 0 };
  }
  const maxTables = getMaxTablesCount();
  const valid = Number.isInteger(parsedTableNum) && parsedTableNum >= 1 && parsedTableNum <= maxTables;
  return {
    isTable: true,
    isValid: valid,
    tableNumber: valid ? parsedTableNum : 0
  };
}

function buildBrandPlaceholderSvg(label = "") {
  const safeText = String(label || "الخلاط X").slice(0, 18);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#183612"/>
        <stop offset="100%" stop-color="#2B5820"/>
      </linearGradient>
    </defs>
    <rect width="320" height="200" fill="url(#g)"/>
    <circle cx="275" cy="35" r="55" fill="#D97706" fill-opacity="0.22"/>
    <circle cx="40" cy="175" r="65" fill="#FBBF24" fill-opacity="0.14"/>
    <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" fill="#FBBF24" font-family="Cairo, sans-serif" font-weight="900" font-size="22">${safeText}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createItemPlaceholderHtml() {
  return `
    <div class="item-placeholder-box" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
        <path d="M8 2h8l1 5H7l1-5z"></path>
        <path d="M6 7h12l-1.2 13a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7z"></path>
        <path d="M12 2v5"></path>
      </svg>
    </div>
  `;
}

function showToast(msg) {
  const toast = document.getElementById("toast-banner");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2500);
}

function isValidEgyptPhone(phone) {
  return /^01[0125][0-9]{8}$/.test(phone);
}

function setupStrictPhoneInput() {
  const phoneInp = document.getElementById("cust-phone");
  if (!phoneInp) return;
  phoneInp.setAttribute("maxlength", "11");
  phoneInp.setAttribute("inputmode", "numeric");
  phoneInp.setAttribute("pattern", "01[0125][0-9]{8}");

  const enforce = () => {
    const clean = phoneInp.value.replace(/\D/g, "").slice(0, 11);
    if (phoneInp.value !== clean) {
      phoneInp.value = clean;
    }
  };

  phoneInp.addEventListener("input", enforce);
  phoneInp.addEventListener("paste", () => setTimeout(enforce, 0));
}

function applyAppearanceSettings() {
  const titleEl = document.getElementById("menu-shop-title");
  if (titleEl && appSettings.shopName) {
    titleEl.textContent = appSettings.shopName;
  }

  const brand = appSettings.brandColor || "#D97706";
  document.documentElement.style.setProperty("--brand-primary", brand);

  const sectionsRoot = document.getElementById("menu-sections");
  if (sectionsRoot) {
    sectionsRoot.className = `menu-theme-root ${appSettings.menuTheme || "theme-1"}`;
  }

  const savedOverride = localStorage.getItem("alkhalat_dark_override");
  let isDark = false;
  if (savedOverride === "dark" || savedOverride === "light") {
    isDark = savedOverride === "dark";
  } else if (appSettings.darkMode === "dark") {
    isDark = true;
  } else if (appSettings.darkMode === "light") {
    isDark = false;
  } else {
    isDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  document.body.classList.toggle("dark-mode", isDark);
  const sunIcon = document.getElementById("theme-icon-sun");
  const moonIcon = document.getElementById("theme-icon-moon");
  if (sunIcon) sunIcon.classList.toggle("hidden", !isDark);
  if (moonIcon) moonIcon.classList.toggle("hidden", isDark);
}

document.getElementById("theme-mode-toggle").onclick = () => {
  const nextDark = !document.body.classList.contains("dark-mode");
  localStorage.setItem("alkhalat_dark_override", nextDark ? "dark" : "light");
  applyAppearanceSettings();
};

function setupTableModeUI() {
  const banner = document.getElementById("table-session-banner");
  const tableLbl = document.getElementById("table-number-label");
  const waiterBtn = document.getElementById("call-waiter-btn");
  const deliveryWrap = document.getElementById("delivery-fields-wrap");
  const modalTitle = document.getElementById("modal-order-title");
  const modalSub = document.getElementById("modal-order-subtitle");
  const barMode = document.getElementById("cart-bar-mode");
  const feeRow = document.getElementById("delivery-fee-row");
  const sendBtn = document.getElementById("send-order-btn");

  const tState = getTableState();

  if (tState.isTable && !tState.isValid) {
    banner.classList.remove("hidden");
    banner.style.background = "#FEF2F2";
    banner.style.borderColor = "#DC2626";
    tableLbl.style.color = "#B91C1C";
    tableLbl.textContent = "امسح الـ QR اللي على الترابيزة";
    if (waiterBtn) waiterBtn.classList.add("hidden");
    deliveryWrap.classList.add("hidden");
    modalTitle.textContent = "رقم الترابيزة غير صحيح";
    modalSub.textContent = "امسح الـ QR اللي على الترابيزة لإتمام الطلب";
    barMode.textContent = "امسح الـ QR اللي على الترابيزة";
    feeRow.classList.add("hidden");
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = "امسح الـ QR اللي على الترابيزة";
    }
    return;
  }

  banner.style.background = "";
  banner.style.borderColor = "";
  tableLbl.style.color = "";
  if (sendBtn) {
    sendBtn.disabled = false;
    sendBtn.textContent = "تأكيد وإرسال الطلب";
  }

  if (tState.isTable && tState.isValid) {
    banner.classList.remove("hidden");
    tableLbl.textContent = `أنت الآن على ترابيزة #${tState.tableNumber}`;
    if (waiterBtn) waiterBtn.classList.remove("hidden");
    deliveryWrap.classList.add("hidden");
    modalTitle.textContent = `سلة طلبات ترابيزة #${tState.tableNumber}`;
    modalSub.textContent = "سيصل طلبك مباشرة إلى الكاشير";
    barMode.textContent = `ترابيزة #${tState.tableNumber}`;
    feeRow.classList.add("hidden");
  } else {
    banner.classList.add("hidden");
    deliveryWrap.classList.remove("hidden");
    modalTitle.textContent = "سلة طلبات الدليفري";
    modalSub.textContent = "راجع أصنافك وأكد الطلب للكاشير";
    barMode.textContent = "طلب دليفري";
    feeRow.classList.remove("hidden");
  }
}

function renderCategories() {
  const strip = document.getElementById("category-pills");
  strip.replaceChildren();

  const makePill = (id, label) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-pill ${activeCategory === id ? "active" : ""}`;
    btn.textContent = label;
    btn.onclick = () => {
      activeCategory = id;
      renderCategories();
      renderMenu();
    };
    return btn;
  };

  strip.appendChild(makePill("all", "الكل"));
  categories.forEach((cat) => {
    const hasItems = items.some((i) => i.available !== false && i.categoryId === cat.id);
    if (hasItems) {
      strip.appendChild(makePill(cat.id, cat.name));
    }
  });
}

function renderOffers() {
  const section = document.getElementById("offers-section");
  const grid = document.getElementById("offers-strip");
  const activeOffers = offers.filter((o) => o.active !== false);

  if (!activeOffers.length) {
    section.classList.add("hidden");
    return;
  }

  section.classList.remove("hidden");
  grid.replaceChildren();

  activeOffers.forEach((off) => {
    const card = document.createElement("div");
    card.className = "offer-white-card";
    card.innerHTML = `
      <span class="offer-tag-pill">عرض خاص</span>
      <div>
        <strong style="display:block;font-size:1rem;font-weight:900;margin-bottom:4px;">${off.title}</strong>
        <p style="font-size:0.83rem;color:var(--ink-muted);line-height:1.5;">${off.description || ""}</p>
      </div>
      <div class="offer-foot">
        <div>
          <strong style="font-size:1.05rem;font-weight:900;color:var(--brand-primary);">${off.price} ج.م</strong>
          ${Number(off.oldPrice) > 0 ? `<del style="font-size:0.8rem;color:var(--ink-muted);margin-right:6px;">${off.oldPrice} ج</del>` : ""}
        </div>
        <button type="button" class="btn-order-offer">+ أضف للسلة</button>
      </div>
    `;
    card.querySelector("button").onclick = () => {
      addToCart({ id: off.id, name: off.title, price: Number(off.price) });
      showToast(`تمت إضافة "${off.title}" للسلة`);
    };
    grid.appendChild(card);
  });
}

function isCustomImage(url) {
  const clean = String(url || "").trim();
  if (!clean) return false;
  if (clean.includes("logo.jpg") || clean.includes("logo.png")) return false;
  return true;
}

function renderMenu() {
  const root = document.getElementById("menu-sections");
  const emptyBox = document.getElementById("empty-search-box");
  root.replaceChildren();

  const filtered = items.filter((it) => {
    if (it.available === false) return false;
    if (activeCategory !== "all" && it.categoryId !== activeCategory) return false;
    if (searchQuery) {
      const catName = categories.find((c) => c.id === it.categoryId)?.name || "";
      const hay = `${it.name} ${it.description || ""} ${catName}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  });

  if (!filtered.length) {
    emptyBox.classList.remove("hidden");
    return;
  }
  emptyBox.classList.add("hidden");

  const catsToShow = activeCategory === "all"
    ? categories
    : categories.filter((c) => c.id === activeCategory);

  catsToShow.forEach((cat) => {
    const catItems = filtered.filter((i) => i.categoryId === cat.id);
    if (!catItems.length) return;

    const banner = document.createElement("div");
    banner.className = "cat-section-banner";
    const rawCatImg = cat.imageUrl || cat.bannerUrl || cat.image || "";
    const bannerImg = isCustomImage(rawCatImg) ? rawCatImg : buildBrandPlaceholderSvg(cat.name);
    banner.innerHTML = `
      <img src="${bannerImg}" alt="${cat.name}" loading="lazy" />
      <div>
        <strong style="font-size:1.15rem;font-weight:900;display:block;">${cat.name}</strong>
        ${cat.subtitle ? `<small style="font-size:0.8rem;opacity:0.9;">${cat.subtitle}</small>` : ""}
      </div>
      <span class="count-chip">${catItems.length} صنف</span>
    `;
    root.appendChild(banner);

    const grid = document.createElement("div");
    grid.className = "items-grid-3";

    catItems.forEach((it) => {
      const hasLarge = Number(it.priceLarge) > 0;
      const labelS = it.sizeSmallLabel || "M";
      const labelL = it.sizeLargeLabel || "L";
      const hasImg = isCustomImage(it.imageUrl);

      const card = document.createElement("article");
      card.className = "item-box-card";
      card.innerHTML = `
        <div class="item-card-top">
          <div style="min-width:0;flex:1;">
            ${it.featured ? `<span class="featured-star">★ الأكثر طلباً</span>` : ""}
            <strong style="display:block;font-size:1.02rem;font-weight:900;line-height:1.4;word-break:break-word;">${it.name}</strong>
            ${it.description ? `<p style="font-size:0.82rem;color:var(--ink-muted);margin-top:4px;line-height:1.5;">${it.description}</p>` : ""}
          </div>
          ${hasImg
            ? `<img src="${it.imageUrl}" alt="${it.name}" class="item-thumb" loading="lazy" onerror="this.outerHTML='${createItemPlaceholderHtml().replace(/\n/g, "").replace(/"/g, "&quot;")}'" />`
            : createItemPlaceholderHtml()}
        </div>

        <div class="size-btns-row ${hasLarge ? "" : "single"}">
          <button type="button" class="size-pill-btn" data-size="s">
            <span>${hasLarge ? `${labelS} — ` : ""}${it.price} ج.م</span>
            <span class="size-circle">+</span>
          </button>
          ${hasLarge ? `
            <button type="button" class="size-pill-btn" data-size="l">
              <span>${labelL} — ${it.priceLarge} ج.م</span>
              <span class="size-circle">+</span>
            </button>
          ` : ""}
        </div>
      `;

      const btnS = card.querySelector('[data-size="s"]');
      btnS.onclick = () => {
        const itemLabel = hasLarge ? `${it.name} (${labelS})` : it.name;
        addToCart({ id: `${it.id}-s`, name: itemLabel, price: Number(it.price) });
        btnS.classList.add("just-added");
        setTimeout(() => btnS.classList.remove("just-added"), 350);
        showToast(`تمت إضافة ${itemLabel}`);
      };

      const btnL = card.querySelector('[data-size="l"]');
      if (btnL) {
        btnL.onclick = () => {
          const itemLabel = `${it.name} (${labelL})`;
          addToCart({ id: `${it.id}-l`, name: itemLabel, price: Number(it.priceLarge) });
          btnL.classList.add("just-added");
          setTimeout(() => btnL.classList.remove("just-added"), 350);
          showToast(`تمت إضافة ${itemLabel}`);
        };
      }

      grid.appendChild(card);
    });

    root.appendChild(grid);
  });
}

function addToCart(entry) {
  const existing = cart.find((c) => c.name === entry.name && c.price === entry.price);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: entry.id, name: entry.name, price: entry.price, qty: 1 });
  }
  updateCartUI();
}

function updateCartUI() {
  const tState = getTableState();
  const totalCount = cart.reduce((s, i) => s + i.qty, 0);
  const subTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryFee = tState.isTable ? 0 : Number(appSettings.deliveryFee || 0);
  const grandTotal = subTotal + (totalCount > 0 ? deliveryFee : 0);

  const floatBar = document.getElementById("floating-cart-bar");
  floatBar.classList.toggle("hidden", totalCount === 0);
  document.getElementById("cart-count-badge").textContent = totalCount;
  document.getElementById("cart-bar-total").textContent = `${grandTotal} ج.م`;

  const listEl = document.getElementById("cart-items-list");
  listEl.replaceChildren();

  cart.forEach((item, idx) => {
    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:var(--bg-subtle);border:1.5px solid var(--border-soft);border-radius:14px;padding:10px 12px;gap:10px;";
    row.innerHTML = `
      <div style="min-width:0;flex:1;">
        <strong style="display:block;font-size:0.95rem;word-break:break-word;">${item.name}</strong>
        <small style="color:var(--ink-muted);font-weight:800;">${item.price} ج × ${item.qty} = ${item.price * item.qty} ج.م</small>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
        <button type="button" data-inc="1" style="width:34px;height:34px;border-radius:10px;border:1.5px solid var(--border-soft);background:var(--bg-card);color:var(--ink-main);font-weight:900;cursor:pointer;">+</button>
        <strong style="min-width:20px;text-align:center;">${item.qty}</strong>
        <button type="button" data-dec="1" style="width:34px;height:34px;border-radius:10px;border:1.5px solid var(--border-soft);background:var(--bg-card);color:var(--ink-main);font-weight:900;cursor:pointer;">-</button>
      </div>
    `;
    row.querySelector("[data-inc]").onclick = () => {
      item.qty += 1;
      updateCartUI();
    };
    row.querySelector("[data-dec]").onclick = () => {
      item.qty -= 1;
      if (item.qty <= 0) cart.splice(idx, 1);
      updateCartUI();
      if (!cart.length) document.getElementById("cart-modal").classList.add("hidden");
    };
    listEl.appendChild(row);
  });

  document.getElementById("cart-subtotal-label").textContent = `${subTotal} ج.م`;
  document.getElementById("delivery-fee-label").textContent = `${deliveryFee} ج.م`;
  document.getElementById("cart-final-total").textContent = `${grandTotal} ج.م`;
}

const searchInput = document.getElementById("menu-search");
const clearSearchBtn = document.getElementById("clear-search-btn");

searchInput.oninput = (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  clearSearchBtn.classList.toggle("hidden", !searchQuery);
  renderMenu();
};

clearSearchBtn.onclick = () => {
  searchInput.value = "";
  searchQuery = "";
  clearSearchBtn.classList.add("hidden");
  renderMenu();
};

document.getElementById("reset-filter-btn").onclick = () => {
  searchInput.value = "";
  searchQuery = "";
  activeCategory = "all";
  clearSearchBtn.classList.add("hidden");
  renderCategories();
  renderMenu();
};

document.getElementById("open-cart-btn").onclick = () => {
  const tState = getTableState();
  if (tState.isTable && !tState.isValid) {
    showToast("امسح الـ QR اللي على الترابيزة");
    return;
  }
  updateCartUI();
  document.getElementById("cart-modal").classList.remove("hidden");
};

document.getElementById("close-cart-btn").onclick = () => {
  document.getElementById("cart-modal").classList.add("hidden");
};

const shareLocationBtn = document.getElementById("share-location-btn");
shareLocationBtn.onclick = () => {
  const statusEl = document.getElementById("geo-status-text");
  if (!navigator.geolocation) {
    statusEl.textContent = "متصفحك لا يدعم تحديد الموقع تلقائياً";
    return;
  }
  shareLocationBtn.disabled = true;
  statusEl.textContent = "جاري تحديد موقعك بدقة...";

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      sharedLocationUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
      shareLocationBtn.disabled = false;
      shareLocationBtn.classList.add("shared");
      statusEl.textContent = "تم إرفاق موقعك على الخريطة بنجاح ✓";
    },
    () => {
      shareLocationBtn.disabled = false;
      statusEl.textContent = "تعذر تحديد الموقع، تأكد من تفعيل GPS";
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
};

document.getElementById("call-waiter-btn").onclick = async () => {
  const tState = getTableState();
  if (!tState.isTable || !tState.isValid) {
    showToast("امسح الـ QR اللي على الترابيزة");
    return;
  }
  const btn = document.getElementById("call-waiter-btn");
  btn.disabled = true;
  try {
    await addDoc(collection(db, "waiter_calls"), {
      tableNumber: tState.tableNumber,
      createdAt: serverTimestamp()
    });
    showToast(`تم إرسال نداء للكاشير لترابيزة #${tState.tableNumber}`);
  } catch {
    showToast("حدث خطأ أثناء إرسال النداء");
  } finally {
    setTimeout(() => {
      btn.disabled = false;
    }, 15000);
  }
};

document.getElementById("send-order-btn").onclick = async () => {
  const tState = getTableState();
  if (tState.isTable && !tState.isValid) {
    showToast("امسح الـ QR اللي على الترابيزة");
    return;
  }

  if (!cart.length) {
    showToast("السلة فارغة!");
    return;
  }

  const sendBtn = document.getElementById("send-order-btn");
  const subTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const note = document.getElementById("order-note").value.trim();

  if (tState.isTable && tState.isValid) {
    sendBtn.disabled = true;
    sendBtn.textContent = "جاري إرسال الطلب...";
    try {
      await addDoc(collection(db, "orders"), {
        orderType: "table",
        tableNumber: tState.tableNumber,
        items: cart,
        deliveryFee: 0,
        totalPrice: subTotal,
        status: "new",
        note,
        createdAt: serverTimestamp()
      });
      cart = [];
      updateCartUI();
      document.getElementById("cart-modal").classList.add("hidden");
      showToast(`تم إرسال طلب ترابيزة #${tState.tableNumber} للكاشير بنجاح!`);
    } catch (err) {
      alert("حدث خطأ أثناء الإرسال: " + err.message);
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = "تأكيد وإرسال الطلب";
    }
    return;
  }

  const customerName = document.getElementById("cust-name").value.trim();
  const customerPhone = document.getElementById("cust-phone").value.replace(/\D/g, "");
  const customerAddress = document.getElementById("cust-address").value.trim();

  if (!customerName) {
    alert("من فضلك أدخل الاسم بالكامل.");
    document.getElementById("cust-name").focus();
    return;
  }

  if (!isValidEgyptPhone(customerPhone)) {
    alert("من فضلك أدخل رقم موبايل مصري صحيح مكون من 11 رقم (يبدأ بـ 010 أو 011 أو 012 أو 015).");
    document.getElementById("cust-phone").focus();
    return;
  }

  if (!customerAddress) {
    alert("من فضلك أدخل العنوان بالتفصيل في ديروط.");
    document.getElementById("cust-address").focus();
    return;
  }

  const deliveryFee = Number(appSettings.deliveryFee || 0);
  sendBtn.disabled = true;
  sendBtn.textContent = "جاري إرسال الطلب...";

  try {
    await addDoc(collection(db, "orders"), {
      orderType: "delivery",
      tableNumber: 0,
      customerName,
      customerPhone,
      customerAddress,
      locationUrl: sharedLocationUrl,
      items: cart,
      deliveryFee,
      totalPrice: subTotal + deliveryFee,
      status: "new",
      note,
      createdAt: serverTimestamp()
    });

    cart = [];
    sharedLocationUrl = "";
    document.getElementById("geo-status-text").textContent = "";
    shareLocationBtn.classList.remove("shared");
    updateCartUI();
    document.getElementById("cart-modal").classList.add("hidden");
    showToast("تم استلام طلبك بنجاح! جاري التجهيز");
  } catch (err) {
    alert("حدث خطأ أثناء إرسال الطلب: " + err.message);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "تأكيد وإرسال الطلب";
  }
};

setupStrictPhoneInput();
setupTableModeUI();
applyAppearanceSettings();
renderCategories();
renderOffers();
renderMenu();
updateCartUI();

onSnapshot(collection(db, "categories"), (snap) => {
  if (!snap.empty) {
    const map = new Map(DEFAULT_CATEGORIES.map((c) => [c.id, c]));
    snap.docs.forEach((d) => map.set(d.id, { ...map.get(d.id), ...d.data(), id: d.id }));
    categories = Array.from(map.values()).sort((a, b) => (a.order || 999) - (b.order || 999));
    renderCategories();
    renderMenu();
  }
});

onSnapshot(collection(db, "items"), (snap) => {
  if (!snap.empty) {
    const map = new Map(DEFAULT_ITEMS.map((i) => [i.id, i]));
    snap.docs.forEach((d) => map.set(d.id, { ...map.get(d.id), ...d.data(), id: d.id }));
    items = Array.from(map.values()).sort((a, b) => (a.order || 999) - (b.order || 999));
    renderCategories();
    renderMenu();
  }
});

onSnapshot(collection(db, "offers"), (snap) => {
  if (!snap.empty) {
    offers = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderOffers();
  }
});

onSnapshot(doc(db, "settings", "general"), (snap) => {
  if (snap.exists()) {
    appSettings = { ...appSettings, ...snap.data() };
    setupTableModeUI();
    applyAppearanceSettings();
    updateCartUI();
  }
});