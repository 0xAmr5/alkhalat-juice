import { auth, db } from "../shared/config.js";
import { uploadImageToCloudinary, deleteImageFromCloudinary, formatOrderTime } from "../shared/helpers.js";
import { onAuthStateChanged, signOut, updateEmail, updatePassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection, doc, onSnapshot, addDoc, setDoc, updateDoc, deleteDoc, getDocs,
  serverTimestamp, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

document.documentElement.style.visibility = "hidden";

const ACCOUNTS_RESET_PASSWORD = "2026";

let DEFAULT_CATEGORIES = [];
let DEFAULT_ITEMS = [];
let DEFAULT_OFFERS = [];
let MENU_THEMES = [
  { id: "theme-1", name: "الكلاسيكي المتوازن", desc: "3 أعمدة مع شريط جانبي بارز" },
  { id: "theme-2", name: "العصري الواسع", desc: "بطاقات عريضة بصور واضحة" },
  { id: "theme-3", name: "المضغوط السريع", desc: "عرض مكثف لتصفح سريع" },
  { id: "theme-4", name: "الإطار السفلي", desc: "خط سفلي بلون الهوية" },
  { id: "theme-5", name: "الفخامة الذهبية", desc: "تباين عالي وحواف واضحة" },
  { id: "theme-6", name: "المودرن النظيف", desc: "مساحات مريحة للعين" },
  { id: "theme-7", name: "البطاقات المسطحة", desc: "تصميم خفيف بدون ظلال" },
  { id: "theme-8", name: "الحواف الدائرية", desc: "زوايا ناعمة وعصرية" },
  { id: "theme-9", name: "الإطار الكامل", desc: "تحديد كامل لكل صنف" },
  { id: "theme-10", name: "العرض المزدوج", desc: "عمودان متناسقان لكل الشاشات" }
];

try {
  const menuMod = await import("../shared/menu-data.js");
  DEFAULT_CATEGORIES = menuMod.FULL_CATEGORIES || menuMod.CATEGORIES || menuMod.default?.categories || [];
  DEFAULT_ITEMS = menuMod.FULL_ITEMS || menuMod.ITEMS || menuMod.MENU_ITEMS || menuMod.default?.items || [];
  DEFAULT_OFFERS = menuMod.DEFAULT_OFFERS || menuMod.OFFERS || menuMod.default?.offers || [];
  if (Array.isArray(menuMod.MENU_THEMES) && menuMod.MENU_THEMES.length) {
    MENU_THEMES = menuMod.MENU_THEMES;
  }
} catch (err) {
  console.warn("Using fallback menu defaults:", err);
}

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.replace("/login");
  } else {
    document.documentElement.style.visibility = "visible";
    const emailInp = document.getElementById("cred-new-email");
    if (emailInp && !emailInp.value) emailInp.value = user.email || "";
  }
});

document.getElementById("logout-btn").onclick = async () => {
  await signOut(auth);
  window.location.replace("/login");
};

const sidebar = document.getElementById("pos-sidebar");
document.getElementById("open-sidebar-btn").onclick = () => sidebar.classList.add("open");
document.getElementById("close-sidebar-btn").onclick = () => sidebar.classList.remove("open");

document.getElementById("today-date-label").textContent = new Date().toLocaleDateString("ar-EG", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric"
});

const TAB_TITLES = {
  orders: "الطلبات الواردة",
  tables: "الترابيزات والباركود",
  menu: "إدارة المنيو والأسعار",
  offers: "العروض والباقات",
  reports: "التقارير والمبيعات",
  appearance: "تصميم المنيو والإعدادات"
};

let allOrders = [];
let waiterCalls = [];
let categories = [...DEFAULT_CATEGORIES];
let items = [...DEFAULT_ITEMS];
let offers = [...DEFAULT_OFFERS];
let orderFilter = "active";
let ordersSearchQuery = "";
let soundEnabled = true;
let knownOrderIds = new Set();
let firstOrdersLoad = true;
let currentSettings = {
  shopName: "الخلاط X — ديماً فريش",
  deliveryFee: 20,
  tablesCount: 12,
  menuTheme: "theme-1",
  brandColor: "#D97706",
  darkMode: "auto"
};

function isValidEgyptPhone(phone) {
  return /^01[0125][0-9]{8}$/.test(phone);
}

function playDingSound() {
  if (!soundEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1175, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
  }
}

const soundBtn = document.getElementById("sound-toggle-btn");
soundBtn.onclick = () => {
  soundEnabled = !soundEnabled;
  soundBtn.classList.toggle("active", soundEnabled);
  document.getElementById("sound-status-label").textContent = soundEnabled ? "التنبيه الصوتي: مفعل" : "التنبيه الصوتي: مكتوم";
};

document.querySelectorAll(".nav-item").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.tab;
    document.getElementById("page-heading").textContent = TAB_TITLES[target] || "";
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
    document.getElementById(`tab-${target}`).classList.remove("hidden");
    sidebar.classList.remove("open");
  };
});

document.querySelectorAll("[data-order-filter]").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll("[data-order-filter]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    orderFilter = btn.dataset.orderFilter;
    renderOrders();
  };
});

document.getElementById("orders-search-inp").oninput = (e) => {
  ordersSearchQuery = e.target.value.trim().toLowerCase();
  renderOrders();
};

function updateTopStats() {
  const nowStr = new Date().toDateString();
  const activeOrders = allOrders.filter((o) => o.status !== "completed" && o.status !== "cancelled");
  const openTablesSet = new Set(
    activeOrders.filter((o) => o.orderType === "table" || Number(o.tableNumber) > 0).map((o) => Number(o.tableNumber))
  );
  const completedToday = allOrders.filter((o) => {
    if (o.status !== "completed") return false;
    const d = o.createdAt && typeof o.createdAt.toDate === "function" ? o.createdAt.toDate() : new Date();
    return d.toDateString() === nowStr;
  });
  const todayRevenue = completedToday.reduce((s, o) => s + Number(o.totalPrice || 0), 0);

  document.getElementById("stat-active-orders").textContent = activeOrders.length;
  document.getElementById("stat-open-tables").textContent = openTablesSet.size;
  document.getElementById("stat-today-sales").textContent = `${todayRevenue} ج.م`;
  document.getElementById("stat-today-completed").textContent = completedToday.length;
}

function renderWaiterCalls() {
  const box = document.getElementById("waiter-calls-box");
  if (!waiterCalls.length) {
    box.classList.add("hidden");
    box.replaceChildren();
    return;
  }
  box.classList.remove("hidden");
  box.replaceChildren();

  waiterCalls.forEach((call) => {
    const div = document.createElement("div");
    div.className = "waiter-alert-card";
    div.innerHTML = `
      <div>
        <strong>نداء ويتر — ترابيزة #${call.tableNumber}</strong>
        <small style="display:block;color:#7F1D1D;">الوقت: ${formatOrderTime(call.createdAt)}</small>
      </div>
      <button type="button" class="btn-amber">تمت الاستجابة</button>
    `;
    div.querySelector("button").onclick = async () => {
      await deleteDoc(doc(db, "waiter_calls", call.id));
    };
    box.appendChild(div);
  });
}

function getOrderMapLink(ord) {
  return (ord.locationUrl || ord.mapLink || "").trim();
}

function renderOrders() {
  const grid = document.getElementById("orders-grid");
  const badge = document.getElementById("new-orders-badge");

  const activeCount = allOrders.filter((o) => o.status !== "completed" && o.status !== "cancelled").length;
  badge.textContent = activeCount;
  badge.classList.toggle("hidden", activeCount === 0);

  const filtered = allOrders.filter((o) => {
    const isTable = o.orderType === "table" || Number(o.tableNumber) > 0;
    const isActive = o.status !== "completed" && o.status !== "cancelled";

    if (orderFilter === "active" && !isActive) return false;
    if (orderFilter === "delivery" && (isTable || !isActive)) return false;
    if (orderFilter === "table" && (!isTable || !isActive)) return false;
    if (orderFilter === "completed" && o.status !== "completed") return false;

    if (ordersSearchQuery) {
      const haystack = `${o.customerName || ""} ${o.customerPhone || ""} ${o.customerAddress || ""} ${o.tableNumber || ""}`.toLowerCase();
      if (!haystack.includes(ordersSearchQuery)) return false;
    }
    return true;
  });

  grid.replaceChildren();
  if (!filtered.length) {
    grid.innerHTML = `<div class="toolbar-card" style="grid-column:1/-1;justify-content:center;"><strong>لا توجد طلبات مطابقة حالياً</strong></div>`;
    return;
  }

  filtered.forEach((ord) => {
    const isTable = ord.orderType === "table" || Number(ord.tableNumber) > 0;
    const isCompleted = ord.status === "completed";
    const mapUrl = getOrderMapLink(ord);

    const card = document.createElement("article");
    card.className = `order-card ${isTable ? "table-type" : ""} ${isCompleted ? "completed-type" : ""}`;

    const itemsHtml = (ord.items || []).map((it) => `
      <div class="order-item-row">
        <span>${it.qty} × <strong>${it.name}</strong></span>
        <span>${it.price * it.qty} ج</span>
      </div>
    `).join("");

    const customerSection = isTable
      ? `<div class="cust-box"><strong>طلب صالة — ترابيزة رقم #${ord.tableNumber}</strong></div>`
      : `<div class="cust-box">
          <div><strong>العميل:</strong> ${ord.customerName || "—"}</div>
          <div><strong>الموبايل:</strong> <a href="tel:${ord.customerPhone || ""}" style="color:inherit;font-weight:900;">${ord.customerPhone || "—"}</a></div>
          <div><strong>العنوان:</strong> ${ord.customerAddress || "—"}</div>
          ${mapUrl ? `<a href="${mapUrl}" target="_blank" rel="noopener noreferrer" class="map-loc-btn">افتح موقع العميل على خرائط جوجل ↗</a>` : ""}
        </div>`;

    card.innerHTML = `
      <div>
        <div class="order-top">
          <div>
            <span class="order-type-tag ${isTable ? "table" : ""}">${isTable ? `ترابيزة #${ord.tableNumber}` : "دليفري"}</span>
            <small style="margin-right:8px;color:var(--ink-muted);font-weight:800;">${formatOrderTime(ord.createdAt)}</small>
          </div>
          <span class="status-badge">${ord.status === "completed" ? "مكتمل ومدفوع" : ord.status === "preparing" ? "قيد التحضير" : "طلب جديد"}</span>
        </div>

        <div style="margin-top:10px;">${customerSection}</div>

        <div class="order-items-box" style="margin-top:10px;">${itemsHtml}</div>

        ${ord.note ? `<div class="order-note-box">ملاحظة: ${ord.note}</div>` : ""}
      </div>

      <div class="order-foot">
        <div>
          <small style="color:var(--ink-muted);display:block;">الإجمالي ${!isTable && ord.deliveryFee ? `(شامل ${ord.deliveryFee} ج توصيل)` : ""}</small>
          <strong style="font-size:1.15rem;color:var(--forest-deep);">${ord.totalPrice || 0} ج.م</strong>
        </div>
        <div class="order-btns">
          <button type="button" class="btn-outline" data-print="1">طباعة بون</button>
          ${!isCompleted ? `<button type="button" class="btn-amber" data-done="1">تم التسليم</button>` : ""}
          <button type="button" class="btn-danger-sm" data-del="1">حذف</button>
        </div>
      </div>
    `;

    card.querySelector("[data-print]").onclick = () => printReceipt(ord);

    const doneBtn = card.querySelector("[data-done]");
    if (doneBtn) {
      doneBtn.onclick = async () => {
        await updateDoc(doc(db, "orders", ord.id), { status: "completed" });
      };
    }

    card.querySelector("[data-del]").onclick = async () => {
      if (confirm("هل أنت متأكد من حذف هذا الطلب؟")) {
        await deleteDoc(doc(db, "orders", ord.id));
      }
    };

    grid.appendChild(card);
  });
}

function printReceipt(ord) {
  const printArea = document.getElementById("print-area");
  const isTable = ord.orderType === "table" || Number(ord.tableNumber) > 0;
  const logoUrl = new URL("../assets/logo.jpg", window.location.href).href;
  const orderDate = ord.createdAt && typeof ord.createdAt.toDate === "function" ? ord.createdAt.toDate() : new Date();
  const orderCode = (ord.id || `${Date.now()}`).slice(-6).toUpperCase();
  const subTotal = (ord.items || []).reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0);
  const deliveryFee = isTable ? 0 : Number(ord.deliveryFee || 0);
  const grandTotal = Number(ord.totalPrice || (subTotal + deliveryFee));

  const rows = (ord.items || []).map((i) => `
    <tr>
      <td style="padding:6px 2px;border-bottom:1px dotted #999;font-weight:800;">${i.name}</td>
      <td style="text-align:center;padding:6px 2px;border-bottom:1px dotted #999;font-weight:800;">${i.qty}</td>
      <td style="text-align:center;padding:6px 2px;border-bottom:1px dotted #999;">${i.price}</td>
      <td style="text-align:left;padding:6px 2px;border-bottom:1px dotted #999;font-weight:900;">${i.price * i.qty} ج</td>
    </tr>
  `).join("");

  printArea.innerHTML = `
    <div style="width:74mm;margin:0 auto;font-family:'Cairo',sans-serif;direction:rtl;padding:10px;border:2px solid #000;border-radius:12px;color:#000;background:#fff;">
      <div style="text-align:center;border-bottom:2px dashed #000;padding-bottom:8px;margin-bottom:8px;">
        <img src="${logoUrl}" alt="logo" style="width:50px;height:50px;border-radius:12px;object-fit:cover;border:1.5px solid #000;margin-bottom:4px;" />
        <div style="font-size:17px;font-weight:900;line-height:1.2;">${currentSettings.shopName}</div>
        <div style="font-size:11px;font-weight:700;margin-top:2px;">ديروط — ميدان أبو جبل — شارع الثلاثين</div>
        <div style="display:inline-block;margin-top:6px;padding:3px 12px;border:1.5px solid #000;border-radius:99px;font-size:12px;font-weight:900;background:#f3f4f6;">
          ${isTable ? `طلب صالة — ترابيزة #${ord.tableNumber}` : "طلب دليفري"}
        </div>
      </div>

      <div style="font-size:11px;line-height:1.6;border-bottom:1.5px dashed #000;padding-bottom:6px;margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;"><span>رقم البون:</span><strong>#${orderCode}</strong></div>
        <div style="display:flex;justify-content:space-between;"><span>التاريخ والوقت:</span><strong>${orderDate.toLocaleString("ar-EG", { dateStyle: "short", timeStyle: "short" })}</strong></div>
      </div>

      ${!isTable ? `
        <div style="background:#f8f9fa;border:1px solid #000;border-radius:8px;padding:6px 8px;margin-bottom:8px;font-size:11.5px;line-height:1.55;">
          <div><strong>العميل:</strong> ${ord.customerName || "—"}</div>
          <div><strong>الموبايل:</strong> ${ord.customerPhone || "—"}</div>
          <div><strong>العنوان:</strong> ${ord.customerAddress || "—"}</div>
        </div>
      ` : ""}

      <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:8px;">
        <thead>
          <tr style="border-top:1.5px solid #000;border-bottom:1.5px solid #000;">
            <th style="text-align:right;padding:5px 2px;">الصنف</th>
            <th style="text-align:center;padding:5px 2px;">العدد</th>
            <th style="text-align:center;padding:5px 2px;">السعر</th>
            <th style="text-align:left;padding:5px 2px;">الإجمالي</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      ${ord.note ? `<div style="border:1px dashed #000;border-radius:6px;padding:5px 7px;font-size:11.5px;font-weight:800;margin-bottom:8px;">ملاحظات: ${ord.note}</div>` : ""}

      <div style="border-top:2px solid #000;padding-top:6px;font-size:12.5px;line-height:1.6;">
        <div style="display:flex;justify-content:space-between;"><span>إجمالي الأصناف:</span><strong>${subTotal} ج.م</strong></div>
        ${!isTable ? `<div style="display:flex;justify-content:space-between;"><span>خدمة التوصيل:</span><strong>${deliveryFee} ج.م</strong></div>` : ""}
        <div style="display:flex;justify-content:space-between;border-top:1.5px dashed #000;margin-top:4px;padding-top:5px;font-size:16px;font-weight:900;">
          <span>الإجمالي المطلوب:</span>
          <span>${grandTotal} ج.م</span>
        </div>
      </div>

      <div style="text-align:center;margin-top:10px;padding-top:8px;border-top:2px dashed #000;font-size:11.5px;font-weight:900;">
        شكراً لزيارتكم — ديماً فريش
      </div>
    </div>
  `;
  window.print();
}

let posOrderMode = "delivery";
let posCart = [];

function openPosOrderModal(mode = "delivery", defaultTable = 1) {
  posOrderMode = mode;
  posCart = [];
  document.getElementById("pos-menu-search").value = "";
  document.getElementById("pos-cust-name").value = "";
  document.getElementById("pos-cust-phone").value = "";
  document.getElementById("pos-cust-address").value = "";
  document.getElementById("pos-delivery-fee").value = currentSettings.deliveryFee ?? 20;
  document.getElementById("pos-order-note").value = "";
  document.getElementById("pos-table-num").value = defaultTable;

  switchPosMode(mode);
  renderPosMenuPicker("");
  renderPosCart();
  document.getElementById("pos-order-modal").classList.remove("hidden");
}

function switchPosMode(mode) {
  posOrderMode = mode;
  const isDelivery = mode === "delivery";
  document.getElementById("pos-type-delivery").className = isDelivery ? "btn-amber" : "btn-outline";
  document.getElementById("pos-type-table").className = !isDelivery ? "btn-forest" : "btn-outline";
  document.getElementById("pos-delivery-fields").classList.toggle("hidden", !isDelivery);
  document.getElementById("pos-table-fields").classList.toggle("hidden", isDelivery);
  renderPosCart();
}

document.getElementById("open-pos-order-btn").onclick = () => openPosOrderModal("delivery", 1);
document.getElementById("open-new-table-bill-btn").onclick = () => openPosOrderModal("table", 1);
document.getElementById("close-pos-order-modal").onclick = () => document.getElementById("pos-order-modal").classList.add("hidden");
document.getElementById("pos-type-delivery").onclick = () => switchPosMode("delivery");
document.getElementById("pos-type-table").onclick = () => switchPosMode("table");

document.getElementById("pos-cust-phone").oninput = (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11);
};

document.getElementById("pos-delivery-fee").oninput = renderPosCart;

document.getElementById("pos-menu-search").oninput = (e) => {
  renderPosMenuPicker(e.target.value.trim().toLowerCase());
};

function renderPosMenuPicker(q) {
  const box = document.getElementById("pos-menu-picker");
  box.replaceChildren();
  const list = items.filter((i) => {
    if (i.available === false) return false;
    if (!q) return true;
    const catName = categories.find((c) => c.id === i.categoryId)?.name || "";
    return `${i.name} ${catName}`.toLowerCase().includes(q);
  });

  list.forEach((it) => {
    const catName = categories.find((c) => c.id === it.categoryId)?.name || "";
    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border-line);border-radius:11px;gap:6px;background:var(--bg-card);";
    const hasL = Number(it.priceLarge) > 0;
    row.innerHTML = `
      <div>
        <strong style="font-size:0.86rem;display:block;">${it.name}</strong>
        <small style="color:var(--ink-muted);font-size:0.74rem;">${catName}</small>
      </div>
      <div style="display:flex;gap:5px;flex-shrink:0;">
        <button type="button" class="btn-amber" data-s="1">${it.sizeSmallLabel || "M"} (${it.price} ج)</button>
        ${hasL ? `<button type="button" class="btn-forest" data-l="1">${it.sizeLargeLabel || "L"} (${it.priceLarge} ج)</button>` : ""}
      </div>
    `;
    row.querySelector("[data-s]").onclick = () => addPosCartItem(it, false);
    if (hasL) row.querySelector("[data-l]").onclick = () => addPosCartItem(it, true);
    box.appendChild(row);
  });
}

function addPosCartItem(it, isLarge) {
  const price = isLarge ? Number(it.priceLarge) : Number(it.price);
  const label = isLarge
    ? `${it.name} (${it.sizeLargeLabel || "L"})`
    : (Number(it.priceLarge) > 0 ? `${it.name} (${it.sizeSmallLabel || "M"})` : it.name);

  const existing = posCart.find((c) => c.name === label && c.price === price);
  if (existing) existing.qty += 1;
  else posCart.push({ id: it.id, name: label, price, qty: 1 });

  renderPosCart();
}

function renderPosCart() {
  const box = document.getElementById("pos-cart-list");
  box.replaceChildren();

  let subTotal = 0;
  posCart.forEach((item, idx) => {
    subTotal += item.price * item.qty;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;background:#fff;padding:5px 8px;border-radius:8px;border:1px solid var(--border-line);font-size:0.82rem;";
    row.innerHTML = `
      <span><strong>${item.qty}×</strong> ${item.name}</span>
      <div style="display:flex;align-items:center;gap:6px;">
        <strong>${item.price * item.qty} ج</strong>
        <button type="button" class="btn-danger-sm" style="padding:2px 7px;">×</button>
      </div>
    `;
    row.querySelector("button").onclick = () => {
      posCart.splice(idx, 1);
      renderPosCart();
    };
    box.appendChild(row);
  });

  if (!posCart.length) {
    box.innerHTML = `<small style="color:var(--ink-muted);">اختر الأصناف من القائمة الجانبية</small>`;
  }

  const fee = posOrderMode === "delivery" ? Number(document.getElementById("pos-delivery-fee").value || 0) : 0;
  document.getElementById("pos-grand-total").textContent = `${subTotal + fee} ج.م`;
}

document.getElementById("pos-order-form").onsubmit = async (e) => {
  e.preventDefault();
  if (!posCart.length) {
    alert("اختر صنفاً واحداً على الأقل أولاً.");
    return;
  }

  const subTotal = posCart.reduce((s, i) => s + i.price * i.qty, 0);
  const note = document.getElementById("pos-order-note").value.trim();

  if (posOrderMode === "delivery") {
    const customerName = document.getElementById("pos-cust-name").value.trim();
    const customerPhone = document.getElementById("pos-cust-phone").value.replace(/\D/g, "");
    const customerAddress = document.getElementById("pos-cust-address").value.trim();
    const deliveryFee = Number(document.getElementById("pos-delivery-fee").value || 0);

    if (!customerName) {
      alert("أدخل اسم العميل.");
      return;
    }
    if (!isValidEgyptPhone(customerPhone)) {
      alert("أدخل رقم موبايل مصري صحيح مكون من 11 رقم (يبدأ بـ 010 أو 011 أو 012 أو 015).");
      return;
    }
    if (!customerAddress) {
      alert("أدخل عنوان التوصيل.");
      return;
    }

    const orderPayload = {
      orderType: "delivery",
      tableNumber: 0,
      customerName,
      customerPhone,
      customerAddress,
      items: posCart,
      deliveryFee,
      totalPrice: subTotal + deliveryFee,
      status: "preparing",
      note,
      createdAt: serverTimestamp()
    };

    const ref = await addDoc(collection(db, "orders"), orderPayload);
    document.getElementById("pos-order-modal").classList.add("hidden");
    printReceipt({ ...orderPayload, id: ref.id });
  } else {
    const tNum = Math.max(1, parseInt(document.getElementById("pos-table-num").value || "1", 10));
    const orderPayload = {
      orderType: "table",
      tableNumber: tNum,
      items: posCart,
      deliveryFee: 0,
      totalPrice: subTotal,
      status: "preparing",
      note,
      createdAt: serverTimestamp()
    };

    const ref = await addDoc(collection(db, "orders"), orderPayload);
    document.getElementById("pos-order-modal").classList.add("hidden");
    printReceipt({ ...orderPayload, id: ref.id });
  }
};

function renderOpenTables() {
  const grid = document.getElementById("open-tables-grid");
  const openTableOrders = allOrders.filter(
    (o) => (o.orderType === "table" || Number(o.tableNumber) > 0) && o.status !== "completed" && o.status !== "cancelled"
  );

  const grouped = new Map();
  openTableOrders.forEach((ord) => {
    const tNum = Number(ord.tableNumber);
    if (!grouped.has(tNum)) grouped.set(tNum, []);
    grouped.get(tNum).push(ord);
  });

  grid.replaceChildren();
  if (!grouped.size) {
    grid.innerHTML = `<div class="toolbar-card" style="grid-column:1/-1;justify-content:center;"><strong>لا توجد ترابيزات مفتوحة حالياً</strong></div>`;
    return;
  }

  Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]).forEach(([tNum, ordersList]) => {
    const mergedItems = [];
    let grandTotal = 0;

    ordersList.forEach((o) => {
      grandTotal += Number(o.totalPrice || 0);
      (o.items || []).forEach((it) => {
        const found = mergedItems.find((x) => x.name === it.name && x.price === it.price);
        if (found) found.qty += it.qty;
        else mergedItems.push({ ...it });
      });
    });

    const card = document.createElement("div");
    card.className = "table-bill-card";
    card.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:1.15rem;color:var(--forest-deep);">ترابيزة #${tNum}</strong>
          <span class="order-type-tag table">${ordersList.length} طلب مفتوح</span>
        </div>
        <div class="order-items-box">
          ${mergedItems.map((i) => `<div class="order-item-row"><span>${i.qty} × ${i.name}</span><strong>${i.qty * i.price} ج</strong></div>`).join("")}
        </div>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span>إجمالي حساب الترابيزة:</span>
          <strong style="font-size:1.2rem;color:var(--amber-deep);">${grandTotal} ج.م</strong>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" class="btn-outline" data-addon="1">+ إضافة صنف</button>
          <button type="button" class="btn-forest" data-settle="1">تقفيل وطباعة</button>
        </div>
      </div>
    `;

    card.querySelector("[data-addon]").onclick = () => openPosOrderModal("table", tNum);

    card.querySelector("[data-settle]").onclick = async () => {
      if (!confirm(`تقفيل حساب ترابيزة #${tNum} بإجمالي ${grandTotal} ج.م وطباعة الفاتورة؟`)) return;
      for (const o of ordersList) {
        await updateDoc(doc(db, "orders", o.id), { status: "completed" });
      }
      printReceipt({
        id: ordersList[0]?.id,
        orderType: "table",
        tableNumber: tNum,
        items: mergedItems,
        totalPrice: grandTotal
      });
    };

    grid.appendChild(card);
  });
}

function parseTableNumbers(input) {
  const nums = new Set();
  input.split(",").forEach((part) => {
    const p = part.trim();
    if (p.includes("-")) {
      const [start, end] = p.split("-").map((n) => parseInt(n.trim(), 10));
      if (!isNaN(start) && !isNaN(end) && end >= start && end - start <= 60) {
        for (let i = start; i <= end; i++) nums.add(i);
      }
    } else {
      const n = parseInt(p, 10);
      if (!isNaN(n) && n > 0) nums.add(n);
    }
  });
  return Array.from(nums).sort((a, b) => a - b);
}

function generateQrCards() {
  const raw = document.getElementById("qr-tables-input").value;
  const nums = parseTableNumbers(raw);
  const grid = document.getElementById("qr-cards-grid");
  grid.replaceChildren();

  if (nums.length) {
    const maxNum = Math.max(...nums);
    if (maxNum > Number(currentSettings.tablesCount || 0)) {
      currentSettings.tablesCount = maxNum;
      setDoc(doc(db, "settings", "general"), { tablesCount: maxNum }, { merge: true }).catch(() => {});
    }
  }

  const baseMenuUrl = `${window.location.origin}/menu`;

  nums.forEach((n) => {
    const targetUrl = `${baseMenuUrl}?table=${n}`;
    const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(targetUrl)}`;
    const card = document.createElement("div");
    card.className = "qr-card";
    card.innerHTML = `
      <strong>ترابيزة #${n}</strong>
      <img src="${qrImg}" alt="QR ترابيزة ${n}" />
      <small>امسح الكود للطلب</small>
    `;
    grid.appendChild(card);
  });
}

document.getElementById("generate-qr-btn").onclick = generateQrCards;
document.getElementById("print-qr-btn").onclick = () => {
  const printArea = document.getElementById("print-area");
  printArea.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:14px;padding:12px;font-family:'Cairo',sans-serif;">${document.getElementById("qr-cards-grid").innerHTML}</div>`;
  window.print();
};

function populateCategorySelects() {
  const filterSel = document.getElementById("admin-cat-filter");
  const modalSel = document.getElementById("item-cat-select");

  filterSel.innerHTML = `<option value="all">كل الأقسام (${items.length})</option>` +
    categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");

  modalSel.innerHTML = categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
}

function renderAdminItems() {
  const q = document.getElementById("admin-item-search").value.trim().toLowerCase();
  const catId = document.getElementById("admin-cat-filter").value;
  const grid = document.getElementById("admin-items-list");
  grid.replaceChildren();

  const filtered = items.filter((it) => {
    if (catId && catId !== "all" && it.categoryId !== catId) return false;
    if (q && !it.name.toLowerCase().includes(q)) return false;
    return true;
  });

  filtered.forEach((it) => {
    const catName = categories.find((c) => c.id === it.categoryId)?.name || "";
    const card = document.createElement("div");
    card.className = "adm-item-card";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
        <div>
          <small style="color:var(--amber-deep);font-weight:900;">${catName}</small>
          <strong style="display:block;font-size:1rem;">${it.name}</strong>
          <small style="color:var(--ink-muted);">${it.description || ""}</small>
        </div>
        ${it.imageUrl ? `<img src="${it.imageUrl}" alt="${it.name}" style="width:52px;height:52px;border-radius:10px;object-fit:cover;" />` : ""}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px dashed var(--border-line);">
        <strong style="color:var(--forest-deep);">M: ${it.price} ج ${Number(it.priceLarge) > 0 ? `| L: ${it.priceLarge} ج` : ""}</strong>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn-outline" data-edit="1">تعديل</button>
          <button type="button" class="btn-danger-sm" data-del="1">حذف</button>
        </div>
      </div>
    `;

    card.querySelector("[data-edit]").onclick = () => openItemModal(it);
    card.querySelector("[data-del]").onclick = async () => {
      if (!confirm(`حذف "${it.name}" نهائياً؟`)) return;
      if (it.imagePublicId) await deleteImageFromCloudinary(it.imagePublicId);
      await deleteDoc(doc(db, "items", it.id));
    };

    grid.appendChild(card);
  });
}

document.getElementById("admin-item-search").oninput = renderAdminItems;
document.getElementById("admin-cat-filter").onchange = renderAdminItems;

function openItemModal(item = null) {
  document.getElementById("item-modal-title").textContent = item ? "تعديل الصنف" : "إضافة صنف جديد";
  document.getElementById("edit-item-id").value = item ? item.id : "";
  document.getElementById("item-cat-select").value = item ? item.categoryId : (categories[0]?.id || "");
  document.getElementById("item-name-inp").value = item ? item.name : "";
  document.getElementById("item-desc-inp").value = item ? (item.description || "") : "";
  document.getElementById("item-price-s").value = item ? item.price : "";
  document.getElementById("item-price-l").value = item ? (item.priceLarge || "") : "";
  document.getElementById("item-img-url").value = item ? (item.imageUrl || "") : "";
  document.getElementById("item-img-public-id").value = item ? (item.imagePublicId || "") : "";
  document.getElementById("item-img-file").value = "";
  document.getElementById("item-featured-chk").checked = Boolean(item?.featured);
  document.getElementById("item-available-chk").checked = item ? item.available !== false : true;
  document.getElementById("item-modal").classList.remove("hidden");
}

document.getElementById("open-add-item-btn").onclick = () => openItemModal(null);
document.getElementById("close-item-modal").onclick = () => document.getElementById("item-modal").classList.add("hidden");

document.getElementById("item-form").onsubmit = async (e) => {
  e.preventDefault();
  const submitBtn = document.getElementById("save-item-submit");
  submitBtn.disabled = true;
  submitBtn.textContent = "جاري الحفظ...";

  try {
    const existingId = document.getElementById("edit-item-id").value;
    let imageUrl = document.getElementById("item-img-url").value;
    let imagePublicId = document.getElementById("item-img-public-id").value;

    const fileInp = document.getElementById("item-img-file");
    if (fileInp.files && fileInp.files[0]) {
      if (imagePublicId) await deleteImageFromCloudinary(imagePublicId);
      const uploaded = await uploadImageToCloudinary(fileInp.files[0]);
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
    }

    const docId = existingId || `item-${Date.now()}`;
    const payload = {
      categoryId: document.getElementById("item-cat-select").value,
      name: document.getElementById("item-name-inp").value.trim(),
      description: document.getElementById("item-desc-inp").value.trim(),
      price: Number(document.getElementById("item-price-s").value),
      priceLarge: Number(document.getElementById("item-price-l").value || 0),
      sizeSmallLabel: "M",
      sizeLargeLabel: "L",
      imageUrl,
      imagePublicId,
      featured: document.getElementById("item-featured-chk").checked,
      available: document.getElementById("item-available-chk").checked
    };

    await setDoc(doc(db, "items", docId), payload, { merge: true });
    document.getElementById("item-modal").classList.add("hidden");
  } catch (err) {
    alert("حدث خطأ: " + err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "حفظ الصنف";
  }
};

function renderAdminOffers() {
  const grid = document.getElementById("admin-offers-list");
  grid.replaceChildren();

  offers.forEach((off) => {
    const card = document.createElement("div");
    card.className = "adm-item-card";
    card.innerHTML = `
      <div>
        <strong style="font-size:1rem;">${off.title}</strong>
        <small style="display:block;color:var(--ink-muted);">${off.description || ""}</small>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="color:var(--amber-deep);">${off.price} ج.م</strong>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn-outline" data-edit="1">تعديل</button>
          <button type="button" class="btn-danger-sm" data-del="1">حذف</button>
        </div>
      </div>
    `;
    card.querySelector("[data-edit]").onclick = () => openOfferModal(off);
    card.querySelector("[data-del]").onclick = async () => {
      if (confirm("حذف هذا العرض؟")) await deleteDoc(doc(db, "offers", off.id));
    };
    grid.appendChild(card);
  });
}

function openOfferModal(off = null) {
  document.getElementById("offer-modal-title").textContent = off ? "تعديل العرض" : "إضافة عرض جديد";
  document.getElementById("edit-offer-id").value = off ? off.id : "";
  document.getElementById("offer-title-inp").value = off ? off.title : "";
  document.getElementById("offer-desc-inp").value = off ? (off.description || "") : "";
  document.getElementById("offer-price-inp").value = off ? off.price : "";
  document.getElementById("offer-old-price-inp").value = off ? (off.oldPrice || "") : "";
  document.getElementById("offer-modal").classList.remove("hidden");
}

document.getElementById("open-add-offer-btn").onclick = () => openOfferModal(null);
document.getElementById("close-offer-modal").onclick = () => document.getElementById("offer-modal").classList.add("hidden");

document.getElementById("offer-form").onsubmit = async (e) => {
  e.preventDefault();
  const id = document.getElementById("edit-offer-id").value || `offer-${Date.now()}`;
  await setDoc(doc(db, "offers", id), {
    title: document.getElementById("offer-title-inp").value.trim(),
    description: document.getElementById("offer-desc-inp").value.trim(),
    price: Number(document.getElementById("offer-price-inp").value),
    oldPrice: Number(document.getElementById("offer-old-price-inp").value || 0),
    active: true
  }, { merge: true });
  document.getElementById("offer-modal").classList.add("hidden");
};

function renderReports() {
  const range = document.getElementById("report-range-select").value;
  const now = new Date();
  const completed = allOrders.filter((o) => {
    if (o.status !== "completed") return false;
    const d = o.createdAt && typeof o.createdAt.toDate === "function" ? o.createdAt.toDate() : new Date();
    if (range === "today") return d.toDateString() === now.toDateString();
    if (range === "week") return (now - d) <= 7 * 86400000;
    if (range === "month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return true;
  });

  const totalRev = completed.reduce((s, o) => s + Number(o.totalPrice || 0), 0);
  const count = completed.length;
  const avg = count ? Math.round(totalRev / count) : 0;

  const itemCounts = {};
  completed.forEach((o) => {
    (o.items || []).forEach((it) => {
      itemCounts[it.name] = (itemCounts[it.name] || 0) + it.qty;
    });
  });
  const topEntry = Object.entries(itemCounts).sort((a, b) => b[1] - a[1])[0];

  document.getElementById("kpi-total-revenue").textContent = `${totalRev} ج.م`;
  document.getElementById("kpi-orders-count").textContent = count;
  document.getElementById("kpi-avg-order").textContent = `${avg} ج.م`;
  document.getElementById("kpi-top-item").textContent = topEntry ? `${topEntry[0]} (${topEntry[1]})` : "—";

  const tbody = document.getElementById("sales-table-body");
  tbody.replaceChildren();
  completed.forEach((o) => {
    const tr = document.createElement("tr");
    const isTable = o.orderType === "table" || Number(o.tableNumber) > 0;
    tr.innerHTML = `
      <td>${formatOrderTime(o.createdAt)}</td>
      <td>${isTable ? `ترابيزة #${o.tableNumber}` : `دليفري — ${o.customerName || ""}`}</td>
      <td>${(o.items || []).map((i) => `${i.name} (${i.qty})`).join("، ")}</td>
      <td><strong>${o.totalPrice || 0} ج.م</strong></td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("report-range-select").onchange = renderReports;

document.getElementById("export-csv-btn").onclick = () => {
  const rows = [["الوقت", "النوع / العميل", "الأصناف", "الإجمالي"]];
  document.querySelectorAll("#sales-table-body tr").forEach((tr) => {
    const cols = Array.from(tr.querySelectorAll("td")).map((td) => `"${td.textContent.replace(/"/g, '""')}"`);
    rows.push(cols);
  });
  const csv = "\uFEFF" + rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `alkhalat-sales-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
};

document.getElementById("print-report-btn").onclick = () => {
  const printArea = document.getElementById("print-area");
  printArea.innerHTML = `
    <div style="padding:20px;font-family:'Cairo',sans-serif;direction:rtl;">
      <h2>تقرير مبيعات ${currentSettings.shopName}</h2>
      <p>إجمالي المبيعات: ${document.getElementById("kpi-total-revenue").textContent} | عدد الطلبات: ${document.getElementById("kpi-orders-count").textContent}</p>
      <table border="1" cellspacing="0" cellpadding="8" style="width:100%;border-collapse:collapse;margin-top:12px;">
        <thead><tr><th>الوقت</th><th>العميل</th><th>الأصناف</th><th>الإجمالي</th></tr></thead>
        <tbody>${document.getElementById("sales-table-body").innerHTML}</tbody>
      </table>
    </div>
  `;
  window.print();
};

function renderThemesSelector() {
  const grid = document.getElementById("themes-selector-grid");
  grid.replaceChildren();
  MENU_THEMES.forEach((t) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `theme-choice-card ${currentSettings.menuTheme === t.id ? "active" : ""}`;
    card.innerHTML = `
      <strong style="display:block;font-size:0.9rem;">${t.name}</strong>
      <small style="color:var(--ink-muted);font-size:0.76rem;">${t.desc}</small>
    `;
    card.onclick = () => {
      currentSettings.menuTheme = t.id;
      renderThemesSelector();
    };
    grid.appendChild(card);
  });
}

document.querySelectorAll("#brand-color-swatches .swatch-btn").forEach((btn) => {
  btn.onclick = () => {
    currentSettings.brandColor = btn.dataset.color;
    document.querySelectorAll("#brand-color-swatches .swatch-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  };
});

document.getElementById("save-settings-btn").onclick = async () => {
  currentSettings.shopName = document.getElementById("set-shop-name").value.trim() || "الخلاط X — ديماً فريش";
  currentSettings.deliveryFee = Number(document.getElementById("set-delivery-fee").value || 0);
  currentSettings.darkMode = document.getElementById("set-dark-mode").value;
  const tablesInp = document.getElementById("set-tables-count");
  if (tablesInp) {
    currentSettings.tablesCount = Math.max(1, parseInt(tablesInp.value || "12", 10));
  }

  await setDoc(doc(db, "settings", "general"), currentSettings, { merge: true });
  alert("تم حفظ إعدادات وتصميم المنيو بنجاح!");
};

document.getElementById("print-luxury-menu-pdf-btn").onclick = () => {
  const printArea = document.getElementById("print-area");
  const logoUrl = new URL("../assets/logo.jpg", window.location.href).href;
  const activeItems = items.filter((i) => i.available !== false);
  const activeOffers = offers.filter((o) => o.active !== false);

  const sectionsHtml = categories.map((cat) => {
    const catItems = activeItems.filter((i) => i.categoryId === cat.id);
    if (!catItems.length) return "";

    const rows = catItems.map((it) => {
      const hasL = Number(it.priceLarge) > 0;
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 2px;border-bottom:1px dashed #DCD4BE;">
          <div>
            <strong style="display:block;font-size:12.5px;font-weight:800;color:#182315;">${it.name} ${it.featured ? '<span style="background:#FEF3C7;color:#92400E;font-size:10px;padding:1px 6px;border-radius:5px;">★ مميز</span>' : ""}</strong>
            ${it.description ? `<small style="display:block;font-size:10.5px;color:#57534E;">${it.description}</small>` : ""}
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <span style="background:#D97706;color:#fff;font-size:11px;font-weight:900;padding:2px 8px;border-radius:6px;">${hasL ? "M: " : ""}${it.price} ج</span>
            ${hasL ? `<span style="background:#183612;color:#fff;font-size:11px;font-weight:900;padding:2px 8px;border-radius:6px;">L: ${it.priceLarge} ج</span>` : ""}
          </div>
        </div>
      `;
    }).join("");

    return `
      <div style="break-inside:avoid;background:#FAF8F3;border:1.5px solid #E5DEC9;border-radius:14px;padding:12px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;background:#183612;color:#fff;padding:7px 12px;border-radius:10px;margin-bottom:8px;">
          <strong style="font-size:14px;font-weight:900;color:#FBBF24;">${cat.name}</strong>
          <span style="font-size:11px;background:rgba(255,255,255,0.16);padding:2px 8px;border-radius:99px;">${catItems.length} صنف</span>
        </div>
        <div>${rows}</div>
      </div>
    `;
  }).join("");

  const offersHtml = activeOffers.length ? `
    <div style="background:#FFFBEB;border:1.5px solid #F59E0B;border-radius:14px;padding:12px;margin-bottom:16px;">
      <strong style="display:block;color:#92400E;font-size:14px;font-weight:900;margin-bottom:8px;">عروض ${currentSettings.shopName} الحصرية</strong>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
        ${activeOffers.map((o) => `
          <div style="background:#fff;border:1px solid #FCD34D;border-radius:10px;padding:8px 10px;">
            <strong style="display:block;font-size:12.5px;color:#182315;">${o.title}</strong>
            <small style="display:block;font-size:10.5px;color:#57534E;margin:2px 0 4px;">${o.description || ""}</small>
            <strong style="color:#D97706;font-size:13px;">${o.price} ج.م</strong>
            ${Number(o.oldPrice) > 0 ? `<del style="color:#9CA3AF;font-size:11px;margin-right:6px;">${o.oldPrice} ج</del>` : ""}
          </div>
        `).join("")}
      </div>
    </div>
  ` : "";

  printArea.innerHTML = `
    <div style="max-width:800px;margin:0 auto;font-family:'Cairo',sans-serif;direction:rtl;background:#fff;border:2px solid #183612;border-radius:20px;padding:20px;color:#182315;">
      <div style="background:linear-gradient(135deg,#183612 0%,#264E1C 100%);color:#fff;border-radius:15px;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:4px solid #D97706;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="${logoUrl}" alt="logo" style="width:58px;height:58px;border-radius:14px;object-fit:cover;border:2px solid #FBBF24;" />
          <div>
            <div style="font-size:20px;font-weight:900;color:#FBBF24;">${currentSettings.shopName}</div>
            <div style="font-size:12px;color:#E5E7EB;">عصائر فريش • كوكتيلات • ميلك شيك • قشطوطة • وافل</div>
          </div>
        </div>
        <div style="text-align:left;font-size:11px;color:#FDE68A;font-weight:800;">
          <div>ديروط — ميدان أبو جبل</div>
          <div>يومياً من ١:٠٠ ظهراً حتى ٣:٠٠ فجراً</div>
        </div>
      </div>

      ${offersHtml}

      <div style="column-count:2;column-gap:16px;">${sectionsHtml}</div>

      <div style="margin-top:14px;padding-top:10px;border-top:1.5px solid #E5DEC9;display:flex;justify-content:space-between;font-size:11px;color:#57534E;font-weight:800;">
        <span>اطلب أونلاين أو عبر مسح الباركود على الترابيزة</span>
        <span>تاريخ الطباعة: ${new Date().toLocaleDateString("ar-EG")}</span>
      </div>
    </div>
  `;
  window.print();
};

const resetModal = document.getElementById("reset-accounts-modal");
const resetPassInp = document.getElementById("reset-master-password");
const confirmResetBtn = document.getElementById("confirm-reset-accounts-btn");

document.getElementById("open-reset-accounts-btn").onclick = () => {
  resetPassInp.value = "";
  resetModal.classList.remove("hidden");
  resetPassInp.focus();
};

document.getElementById("close-reset-modal-btn").onclick = () => resetModal.classList.add("hidden");
document.getElementById("cancel-reset-modal-btn").onclick = () => resetModal.classList.add("hidden");

confirmResetBtn.onclick = async () => {
  const pass = resetPassInp.value.trim();
  if (pass !== ACCOUNTS_RESET_PASSWORD) {
    alert("كلمة مرور التصفير غير صحيحة!");
    resetPassInp.focus();
    return;
  }

  if (!confirm("تأكيد نهائي: سيتم حذف كل الطلبات والمبيعات ونداءات الويتر وتصفير الحسابات بالكامل!")) {
    return;
  }

  confirmResetBtn.disabled = true;
  confirmResetBtn.textContent = "جاري التصفير...";

  try {
    const collectionsToWipe = ["orders", "waiter_calls"];
    for (const colName of collectionsToWipe) {
      const snap = await getDocs(collection(db, colName));
      await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, colName, d.id))));
    }
    resetModal.classList.add("hidden");
    alert("تم تصفير جميع الحسابات والطلبات بنجاح! النظام نظيف وجاهز للتسليم.");
  } catch (err) {
    alert("حدث خطأ أثناء التصفير: " + err.message);
  } finally {
    confirmResetBtn.disabled = false;
    confirmResetBtn.textContent = "تأكيد التصفير";
  }
};

document.getElementById("cred-new-phone").oninput = (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11);
};

document.getElementById("credentials-form").onsubmit = async (e) => {
  e.preventDefault();
  const user = auth.currentUser;
  if (!user) return;

  const newEmail = document.getElementById("cred-new-email").value.trim();
  const newPhone = document.getElementById("cred-new-phone").value.replace(/\D/g, "");
  const newPass = document.getElementById("cred-new-pass").value.trim();
  const btn = document.getElementById("save-cred-btn");

  if (newPhone && !isValidEgyptPhone(newPhone)) {
    alert("رقم الموبايل يجب أن يكون 11 رقم مصري صحيح.");
    return;
  }

  btn.disabled = true;
  btn.textContent = "جاري التحديث...";

  try {
    let activeEmail = user.email;
    if (newEmail && newEmail !== user.email) {
      await updateEmail(user, newEmail);
      activeEmail = newEmail;
    }
    if (newPass) {
      await updatePassword(user, newPass);
    }
    if (newPhone) {
      await setDoc(doc(db, "settings", "admin_auth"), {
        phone: newPhone,
        email: activeEmail
      }, { merge: true });
    }
    document.getElementById("cred-new-pass").value = "";
    alert("تم تحديث بيانات تسجيل الدخول بنجاح!");
  } catch (err) {
    if (err.code === "auth/requires-recent-login") {
      alert("لأسباب أمنية، يرجى تسجيل الخروج والدخول مجدداً ثم تغيير كلمة المرور أو البريد.");
    } else {
      alert("تعذر التحديث: " + err.message);
    }
  } finally {
    btn.disabled = false;
    btn.textContent = "تحديث بيانات الدخول";
  }
};

populateCategorySelects();
renderAdminItems();
renderAdminOffers();
renderThemesSelector();
generateQrCards();
renderOrders();
renderOpenTables();
renderReports();

onSnapshot(query(collection(db, "orders"), orderBy("createdAt", "desc")), (snap) => {
  let hasNew = false;
  allOrders = snap.docs.map((d) => {
    if (!firstOrdersLoad && !knownOrderIds.has(d.id)) {
      hasNew = true;
    }
    knownOrderIds.add(d.id);
    return { id: d.id, ...d.data() };
  });
  if (hasNew) playDingSound();
  firstOrdersLoad = false;

  updateTopStats();
  renderOrders();
  renderOpenTables();
  renderReports();
});

onSnapshot(query(collection(db, "waiter_calls"), orderBy("createdAt", "desc")), (snap) => {
  waiterCalls = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (waiterCalls.length) playDingSound();
  renderWaiterCalls();
});

onSnapshot(collection(db, "categories"), (snap) => {
  if (!snap.empty) {
    const map = new Map(DEFAULT_CATEGORIES.map((c) => [c.id, c]));
    snap.docs.forEach((d) => map.set(d.id, { ...map.get(d.id), ...d.data(), id: d.id }));
    categories = Array.from(map.values()).sort((a, b) => (a.order || 999) - (b.order || 999));
  }
  populateCategorySelects();
});

onSnapshot(collection(db, "items"), (snap) => {
  if (!snap.empty) {
    const map = new Map(DEFAULT_ITEMS.map((i) => [i.id, i]));
    snap.docs.forEach((d) => map.set(d.id, { ...map.get(d.id), ...d.data(), id: d.id }));
    items = Array.from(map.values()).sort((a, b) => (a.order || 999) - (b.order || 999));
  }
  populateCategorySelects();
  renderAdminItems();
});

onSnapshot(collection(db, "offers"), (snap) => {
  if (!snap.empty) {
    offers = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  renderAdminOffers();
});

onSnapshot(doc(db, "settings", "general"), (snap) => {
  if (snap.exists()) {
    currentSettings = { ...currentSettings, ...snap.data() };
  }
  document.getElementById("set-shop-name").value = currentSettings.shopName;
  document.getElementById("set-delivery-fee").value = currentSettings.deliveryFee;
  document.getElementById("set-dark-mode").value = currentSettings.darkMode;
  const tablesInp = document.getElementById("set-tables-count");
  if (tablesInp) tablesInp.value = currentSettings.tablesCount || 12;
  document.querySelectorAll("#brand-color-swatches .swatch-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.color === currentSettings.brandColor);
  });
  renderThemesSelector();
});