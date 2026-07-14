/* ===========================================================
   Helly & Chilly Café — site logic
   =========================================================== */

const OWNER_PHONE = "919160475130"; // WhatsApp number, no + or spaces

/* ---------------- Operating hours ----------------
   Café is open from 11:00 AM to 12:30 AM (past midnight).
   Expressed in minutes since midnight for easy same-day/cross-midnight checks. */
const STORE_OPEN_MIN  = 11 * 60;        // 11:00 AM = 660
const STORE_CLOSE_MIN = 24 * 60 + 30;   // 12:30 AM (next day) = 1470

const DEFAULT_SETTINGS = {
  // Approximate coordinates for Mahbubnagar New Town.
  // IMPORTANT: open the café location in Google Maps, right-click the
  // exact spot -> copy the lat,lng -> paste into the Admin panel -> Cafe Settings.
  cafeLat: 16.7488,
  cafeLng: 78.0011,
  freeKm: 3,
  firstChargedFee: 30,  // fee charged as soon as you cross the free radius (up to 4km)
  perKmAfter: 20,       // extra charge per additional km after that
  maxKm: 7,
  adminPassword: "hellychilly2026"
};

/* ---------------- Menu data ----------------
   Each item is [name, price, isVeg]. Prices below already include the
   owner's +₹10 increase across the board (soft drinks excluded). */
const DEFAULT_MENU = [
  { cat: "Shawarma", items: [
    ["Special Shawarma", 129, false],
    ["Mini Chicken Samoli Shawarma", 59, false],
    ["Mini Shawarma", 59, false],
    ["Large Chicken Samoli Shawarma", 109, false],
    ["Nuggets Shawarma", 149, false],
    ["Zinger Shawarma", 149, false],
    ["Regular Shawarma", 109, false],
    ["Mayonnaise", 30, false],
    ["Paneer Shawarma", 129, true],
    ["Special Mini Shawarma", 89, false],
    ["Mini Lays Shawarma", 69, false],
    ["Lays Shawarma", 129, false],
  ]},
  { cat: "Pizza (Veg)", items: [
    ["Margherita Pizza", 159, true],
    ["Veggie Delight Pizza", 179, true],
    ["Tandoori Paneer Pizza", 209, true],
    ["H&C Special Pizza", 209, true],
  ]},
  { cat: "Pizza (Non-Veg)", items: [
    ["Chicken BBQ Pizza", 209, false],
    ["Chicken Schezwan Pizza", 209, false],
    ["Chicken Capsicum Onion Pizza", 239, false],
    ["Chicken Peri Peri Pizza", 239, false],
    ["Cheese Chicken Burst Pizza", 259, false],
    ["H&C Special Chicken Pizza", 259, false],
  ]},
  { cat: "Burger (Veg)", items: [
    ["Aloo Tikki Burger", 59, true],
    ["Veggie Loaded Burger", 89, true],
    ["Peri Peri Burger", 109, true],
    ["Tandoori Burger", 109, true],
    ["H&C Double Tikki Burger", 159, true],
    ["Add Cheese Slice", 40, true],
  ]},
  { cat: "Burger (Non-Veg)", items: [
    ["Fried Chicken Burger", 139, false],
    ["Schezwan Chicken Burger", 139, false],
    ["Peri Peri Chicken Burger", 149, false],
    ["Cheese Chicken Burger", 159, false],
    ["Chicken Zinger Burger", 159, false],
    ["Tandoori Chicken Burger", 149, false],
  ]},
  { cat: "Garlic Bread", items: [
    ["Cheese Garlic Bread", 119, true],
    ["Supreme Garlic Bread", 129, true],
    ["Cheese Chicken Garlic Bread", 139, false],
  ]},
  { cat: "Sandwich (Veg)", items: [
    ["Bread Butter Grill Sandwich", 59, true],
    ["Peri Peri Grill Sandwich", 109, true],
    ["Fully Cheese Grill Sandwich", 119, true],
    ["Tandoori Paneer Grill Sandwich", 129, true],
    ["H&C Special Grill Sandwich", 159, true],
  ]},
  { cat: "Sandwich (Non-Veg)", items: [
    ["Chicken Sandwich", 109, false],
    ["Schezwan Chicken Sandwich", 109, false],
    ["Cheese Chicken Sandwich", 129, false],
    ["BBQ Gravy Chicken Sandwich", 129, false],
    ["Chicken Peri Peri Sandwich", 159, false],
  ]},
  { cat: "Fresh Fries (150gms)", items: [
    ["Salty Fries", 79, true],
    ["Peri Peri Fries", 99, true],
    ["Maggie Masala Fries", 99, true],
  ]},
  { cat: "Loaded Fries", items: [
    ["Peri Peri + Mayo", 139, true],
    ["BBQ + Mayo", 139, true],
    ["Tandoori + Mayo", 139, true],
    ["Chicken Loaded Fries", 159, false],
    ["Cheese Chicken Loaded Fries", 179, false],
  ]},
  { cat: "Quick Bites", items: [
    ["Chicken Popcorn (15 pcs)", 159, false],
    ["Chicken Nuggets (8 pcs)", 159, false],
    ["Chicken Wings (5 pcs)", 159, false],
  ]},
  { cat: "Broasted", items: [
    ["3 pcs Chicken", 259, false],
    ["5 pcs Chicken", 395, false],
    ["10 pcs Chicken", 709, false],
  ]},
  { cat: "Maggie", items: [
    ["Masala Maggie", 59, true],
    ["Veggie Tadka Maggie", 89, true],
    ["Butter and Cheese Maggie", 109, true],
    ["Chicken Maggie", 129, false],
  ]},
  { cat: "Pasta", items: [
    ["White Gravy Pasta", 169, true],
    ["Red Gravy Pasta", 169, true],
    ["Chicken Red Sauce Pasta", 189, false],
    ["Chicken White Sauce Pasta", 189, false],
  ]},
  { cat: "Milkshakes", items: [
    ["Kitkat Milkshake", 139, true],
    ["Oreo Milkshake", 139, true],
    ["Strawberry Milkshake", 139, true],
    ["Chocolate Milkshake", 139, true],
    ["Nutella Milkshake", 139, true],
    ["Choco Brownie Milkshake", 139, true],
  ]},
  { cat: "Thickshake", items: [
    ["Kitkat Thickshake", 159, true],
    ["Oreo Thickshake", 159, true],
    ["Strawberry Thickshake", 159, true],
    ["Chocolate Thickshake", 159, true],
    ["Nutella Thickshake", 159, true],
    ["Choco Brownie Thickshake", 154, true],
  ]},
  { cat: "Cold Coffee", items: [
    ["Classic Cold Coffee", 109, true],
    ["Hazelnut Cold Coffee", 119, true],
    ["Irish Cream Cold Coffee", 119, true],
    ["Chocolate Cold Coffee", 109, true],
  ]},
  { cat: "Mocktail", items: [
    ["Strawberry Mocktail", 79, true],
    ["Green Apple Mocktail", 79, true],
    ["Mint Mojito", 79, true],
    ["Blue Lagoon Mocktail", 79, true],
    ["Mango Mocktail", 79, true],
    ["Orange Mocktail", 79, true],
    ["Blueberry Mocktail", 79, true],
  ]},
  { cat: "Wrap", items: [
    ["Chicken Peri Peri Wrap", 159, false],
    ["Cheesy Nuggets Wrap", 189, false],
    ["Zinger Chicken Wrap", 189, false],
    ["Veggie Loaded Wrap", 129, true],
    ["Paneer Wrap", 129, true],
    ["Chicken Mini Wrap", 69, false],
    ["Mini Special Wrap", 89, false],
  ]},
  { cat: "Desserts", items: [
    ["Chocolate Brownie", 109, true],
  ]},
  { cat: "Soft Drinks", items: [
    ["Soft Drink (Regular)", 40, true],
  ]},
];

/* ---------------- State ---------------- */
let settings = loadSettings();
let menu = loadMenu();
let cart = JSON.parse(localStorage.getItem("hc_cart") || "{}");
let chosenDistanceKm = null;
let deliveryFee = 0;

function loadSettings(){
  const s = localStorage.getItem("hc_settings");
  return s ? {...DEFAULT_SETTINGS, ...JSON.parse(s)} : {...DEFAULT_SETTINGS};
}
function saveSettings(){ localStorage.setItem("hc_settings", JSON.stringify(settings)); }
function loadMenu(){
  const m = localStorage.getItem("hc_menu");
  return m ? JSON.parse(m) : JSON.parse(JSON.stringify(DEFAULT_MENU));
}
function saveMenu(){ localStorage.setItem("hc_menu", JSON.stringify(menu)); }
function saveCart(){ localStorage.setItem("hc_cart", JSON.stringify(cart)); }

/* ---------------- Render menu ---------------- */
function itemKey(cat, name){ return cat + "||" + name; }

function renderMenu(){
  const wrap = document.getElementById("menuWrap");
  const tabsWrap = document.getElementById("menuTabs");
  wrap.innerHTML = "";
  tabsWrap.innerHTML = `<button class="menu-tab active" data-cat="all">All</button>` +
    menu.map(c => `<button class="menu-tab" data-cat="${c.cat}">${c.cat}</button>`).join("");

  menu.forEach(section => {
    const catDiv = document.createElement("div");
    catDiv.className = "menu-cat";
    catDiv.dataset.cat = section.cat;
    catDiv.innerHTML = `
      <div class="menu-cat-head">
        <h3>${section.cat}</h3>
        <span class="count">${section.items.length} items</span>
      </div>
      <div class="menu-grid">
        ${section.items.map(([name, price, veg]) => {
          const key = itemKey(section.cat, name);
          const qty = cart[key]?.qty || 0;
          const dot = veg === true ? '<span class="veg-dot"></span>' : veg === false ? '<span class="nonveg-dot"></span>' : '';
          return `
          <div class="item-card">
            <div>
              <p class="item-name">${dot}${name}</p>
              <p class="item-tag">${section.cat}</p>
            </div>
            <div class="item-right">
              <span class="item-price">₹${price}</span>
              ${qty === 0
                ? `<button class="add-btn" onclick="addItem('${section.cat}','${name.replace(/'/g,"\\'")}',${price})">+</button>`
                : `<div class="qty-box">
                     <button onclick="decItem('${key.replace(/'/g,"\\'")}')">−</button>
                     <span>${qty}</span>
                     <button onclick="addItem('${section.cat}','${name.replace(/'/g,"\\'")}',${price})">+</button>
                   </div>`}
            </div>
          </div>`;
        }).join("")}
      </div>`;
    wrap.appendChild(catDiv);
  });
  updateCartUI();
}

function addItem(cat, name, price){
  const key = itemKey(cat, name);
  if(!cart[key]) cart[key] = { cat, name, price, qty: 0 };
  cart[key].qty++;
  saveCart(); renderMenu();
}
function decItem(key){
  if(!cart[key]) return;
  cart[key].qty--;
  if(cart[key].qty <= 0) delete cart[key];
  saveCart(); renderMenu();
}
function removeItem(key){ delete cart[key]; saveCart(); renderMenu(); }

/* ---------------- Cart totals ---------------- */
function cartSubtotal(){
  return Object.values(cart).reduce((s,i) => s + i.price*i.qty, 0);
}
function cartCount(){
  return Object.values(cart).reduce((s,i) => s + i.qty, 0);
}

/* ---------------- Weekend discount (10% off, Sat & Sun) ---------------- */
const WEEKEND_DISCOUNT_RATE = 0.10;
function isWeekendToday(){
  const day = new Date().getDay(); // 0 = Sunday, 6 = Saturday
  return day === 0 || day === 6;
}
function weekendDiscountAmount(subtotal){
  return isWeekendToday() ? Math.round(subtotal * WEEKEND_DISCOUNT_RATE) : 0;
}

/* ---------------- Store open/closed status (11:00 AM – 12:30 AM) ---------------- */
function minutesSinceMidnight(d){
  return d.getHours() * 60 + d.getMinutes();
}
function isStoreOpenNow(){
  const mins = minutesSinceMidnight(new Date());
  // Open window crosses midnight: open if it's after 11:00 AM today,
  // OR before 12:30 AM (i.e. within the first 30 mins after midnight).
  return mins >= STORE_OPEN_MIN || mins < (STORE_CLOSE_MIN - 24*60);
}
function formatStoreHours(){
  return "11:00 AM – 12:30 AM";
}
function nextOpenTimeText(){
  return "We open again at 11:00 AM.";
}
function updateStoreStatusUI(){
  const open = isStoreOpenNow();
  const badge = document.getElementById("storeStatusBadge");
  if(badge){
    badge.className = "store-status " + (open ? "open" : "closed");
    badge.textContent = open ? "🟢 Open now" : "🔴 Closed now";
  }
  const closedNote = document.getElementById("closedNote");
  if(closedNote){
    if(open){
      closedNote.style.display = "none";
    } else {
      closedNote.style.display = "block";
      closedNote.textContent = `😴 We're closed right now. Our hours are ${formatStoreHours()} — ${nextOpenTimeText()} You can still browse the menu, but ordering is paused until we reopen.`;
    }
  }
  const checkoutBtn = document.getElementById("checkoutBtn");
  if(checkoutBtn){
    checkoutBtn.disabled = !open || Object.keys(cart).length === 0;
    checkoutBtn.title = open ? "" : "We're currently closed — please order between 11:00 AM and 12:30 AM.";
  }
}

function updateCartUI(){
  document.getElementById("cartCount").textContent = cartCount();
  const body = document.getElementById("drawerBody");
  const items = Object.entries(cart);
  if(items.length === 0){
    body.innerHTML = `<div class="cart-empty">Your cart is empty.<br>Add something tasty from the menu!</div>`;
  } else {
    body.innerHTML = items.map(([key, i]) => `
      <div class="cart-line">
        <div>
          <p class="name">${i.name}</p>
          <p class="sub">₹${i.price} × ${i.qty}</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="qty-box">
            <button onclick="decItem('${key.replace(/'/g,"\\'")}')">−</button>
            <span>${i.qty}</span>
            <button onclick="addItem('${i.cat.replace(/'/g,"\\'")}','${i.name.replace(/'/g,"\\'")}',${i.price})">+</button>
          </div>
          <button class="remove-x" onclick="removeItem('${key.replace(/'/g,"\\'")}')">✕</button>
        </div>
      </div>`).join("");
  }
  const subtotal = cartSubtotal();
  document.getElementById("subtotalVal").textContent = "₹" + subtotal;
  recalcDeliveryDisplay();
  document.getElementById("checkoutBtn").disabled = items.length === 0 || !isStoreOpenNow();
}

/* ---------------- Delivery distance & fee ---------------- */
function haversineKm(lat1, lon1, lat2, lon2){
  const R = 6371;
  const dLat = (lat2-lat1) * Math.PI/180;
  const dLon = (lon2-lon1) * Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function computeDeliveryFee(km){
  const roundedKm = Math.ceil(km);
  if(roundedKm <= settings.freeKm) return { fee: 0, ok: true, roundedKm };
  if(roundedKm <= settings.maxKm){
    const fee = settings.firstChargedFee + Math.max(0, roundedKm - (settings.freeKm+1)) * settings.perKmAfter;
    return { fee, ok: true, roundedKm };
  }
  return { fee: null, ok: false, roundedKm };
}

/* ---------------- Reverse geocoding (auto-fill address text from GPS) ---------------- */
async function reverseGeocode(lat, lon){
  try{
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&addressdetails=1`, {
      headers: { "Accept": "application/json" }
    });
    if(!res.ok) return null;
    const data = await res.json();
    return data && data.display_name ? data.display_name : null;
  } catch(e){
    return null;
  }
}

function locateMe(){
  const infoEl = document.getElementById("distanceInfo");
  const orderType = document.querySelector('.order-type-toggle button.active').dataset.type;
  if(orderType !== "delivery") return;
  if(!navigator.geolocation){
    infoEl.className = "distance-info err";
    infoEl.textContent = "Location isn't supported on this browser — please type your address instead.";
    return;
  }
  infoEl.className = "distance-info";
  infoEl.textContent = "Locating you…";
  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude, longitude } = pos.coords;
    const km = haversineKm(settings.cafeLat, settings.cafeLng, latitude, longitude);
    chosenDistanceKm = km;
    const result = computeDeliveryFee(km);
    deliveryFee = result.ok ? result.fee : 0;

    // Auto-fill the address field from GPS, no typing needed
    const addressEl = document.getElementById("custAddress");
    if(addressEl && !addressEl.value.trim()){
      addressEl.placeholder = "Detecting your address…";
      const address = await reverseGeocode(latitude, longitude);
      addressEl.value = address ? address : `Near lat ${latitude.toFixed(5)}, lng ${longitude.toFixed(5)} (detected via GPS)`;
    }

    if(!result.ok){
      infoEl.className = "distance-info err";
      infoEl.textContent = `You're about ${km.toFixed(1)} km away — that's outside our ${settings.maxKm} km delivery range. Please choose takeaway/dine-in, or call us on +91 ${OWNER_PHONE.slice(2)}.`;
      document.getElementById("checkoutBtn").disabled = true;
    } else {
      infoEl.className = "distance-info ok";
      infoEl.textContent = result.fee === 0
        ? `You're about ${km.toFixed(1)} km away — free delivery! 🎉 Address detected automatically — feel free to add a landmark below.`
        : `You're about ${km.toFixed(1)} km away — delivery charge ₹${result.fee}. Address detected automatically — feel free to add a landmark below.`;
      document.getElementById("checkoutBtn").disabled = Object.keys(cart).length === 0;
    }
    updateCartUI();
  }, err => {
    infoEl.className = "distance-info err";
    infoEl.textContent = "Couldn't get your location. Please allow location access, or type your address and we'll confirm the delivery charge on call.";
  });
}

function recalcDeliveryDisplay(){
  const subtotal = cartSubtotal();
  const orderType = document.querySelector('.order-type-toggle button.active')?.dataset.type || "delivery";
  const feeVal = orderType === "delivery" ? deliveryFee : 0;
  const discount = weekendDiscountAmount(subtotal);

  const discountRow = document.getElementById("discountRow");
  if(discount > 0){
    discountRow.style.display = "flex";
    document.getElementById("discountVal").textContent = "−₹" + discount;
  } else {
    discountRow.style.display = "none";
  }

  document.getElementById("deliveryVal").textContent = orderType === "delivery" ? (chosenDistanceKm===null ? "—" : "₹"+feeVal) : "Not applicable";
  document.getElementById("grandVal").textContent = "₹" + (subtotal - discount + (orderType==="delivery" ? feeVal : 0));
}

/* ---------------- Checkout / WhatsApp order ---------------- */
function placeOrder(e){
  e.preventDefault();

  if(!isStoreOpenNow()){
    showToast(`We're closed right now. Our hours are ${formatStoreHours()} — please try again then!`);
    return;
  }

  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const address = document.getElementById("custAddress").value.trim();
  const orderType = document.querySelector('.order-type-toggle button.active').dataset.type;

  if(!name || !phone){
    showToast("Please enter your name and phone number.");
    return;
  }
  if(orderType === "delivery" && !address){
    showToast("Please tap 'Use my location' to detect your delivery address.");
    return;
  }
  if(orderType === "delivery" && chosenDistanceKm !== null && chosenDistanceKm > settings.maxKm){
    showToast(`Sorry, that's beyond our ${settings.maxKm} km delivery range.`);
    return;
  }

  const items = Object.values(cart);
  const subtotal = cartSubtotal();
  const fee = orderType === "delivery" ? deliveryFee : 0;
  const discount = weekendDiscountAmount(subtotal);
  const grand = subtotal - discount + fee;

  let msg = `*New Order — Helly & Chilly Café*\n\n`;
  msg += `*Order type:* ${orderType === "delivery" ? "Home Delivery" : orderType === "takeaway" ? "Takeaway" : "Dine-in"}\n`;
  msg += `*Name:* ${name}\n`;
  msg += `*Phone:* ${phone}\n`;
  if(orderType === "delivery"){
    msg += `*Address:* ${address}\n`;
    if(chosenDistanceKm !== null) msg += `*Approx. distance:* ${chosenDistanceKm.toFixed(1)} km\n`;
  }
  msg += `\n*Items:*\n`;
  items.forEach(i => { msg += `• ${i.name} × ${i.qty} — ₹${i.price*i.qty}\n`; });
  msg += `\n*Subtotal:* ₹${subtotal}\n`;
  if(discount > 0) msg += `*Weekend discount (10%):* −₹${discount}\n`;
  if(orderType === "delivery") msg += `*Delivery charge:* ₹${fee}\n`;
  msg += `*Total: ₹${grand}*\n`;

  const url = `https://wa.me/${OWNER_PHONE}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");

  showToast("Opening WhatsApp to send your order…");
  cart = {}; saveCart(); renderMenu();
  closeDrawer();
}

/* ---------------- UI wiring ---------------- */
function openDrawer(){
  document.getElementById("overlay").classList.add("show");
  document.getElementById("drawer").classList.add("open");
}
function closeDrawer(){
  document.getElementById("overlay").classList.remove("show");
  document.getElementById("drawer").classList.remove("open");
}
function showToast(text){
  const t = document.getElementById("toast");
  t.textContent = text;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 3200);
}

document.addEventListener("DOMContentLoaded", () => {
  renderMenu();

  const weekendNote = document.getElementById("weekendNote");
  if(weekendNote) weekendNote.style.display = isWeekendToday() ? "block" : "none";

  updateStoreStatusUI();
  setInterval(updateStoreStatusUI, 60000); // refresh every minute in case the tab stays open

  document.getElementById("cartOpenBtn").addEventListener("click", openDrawer);
  document.getElementById("drawerClose").addEventListener("click", closeDrawer);
  document.getElementById("overlay").addEventListener("click", closeDrawer);
  document.getElementById("burger").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
  });

  document.getElementById("menuTabs").addEventListener("click", e => {
    if(e.target.classList.contains("menu-tab")){
      document.querySelectorAll(".menu-tab").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      const cat = e.target.dataset.cat;
      document.querySelectorAll(".menu-cat").forEach(sec => {
        sec.style.display = (cat === "all" || sec.dataset.cat === cat) ? "" : "none";
      });
    }
  });

  document.querySelectorAll(".order-type-toggle button").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".order-type-toggle button").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
      const isDelivery = btn.dataset.type === "delivery";
      document.getElementById("addressWrap").style.display = isDelivery ? "block" : "none";
      document.getElementById("locateWrap").style.display = isDelivery ? "block" : "none";
      if(!isDelivery){
        document.getElementById("distanceInfo").textContent = "";
        document.getElementById("distanceInfo").className = "distance-info";
        document.getElementById("checkoutBtn").disabled = Object.keys(cart).length === 0;
      }
      updateCartUI();
    });
  });

  document.getElementById("locateBtn").addEventListener("click", locateMe);
  document.getElementById("checkoutForm").addEventListener("submit", placeOrder);

  // zone table
  const zt = document.getElementById("zoneTableBody");
  if(zt){
    let rows = `<tr><td>Up to ${settings.freeKm} km</td><td>FREE</td></tr>`;
    for(let k = settings.freeKm+1; k <= settings.maxKm; k++){
      const fee = settings.firstChargedFee + (k - (settings.freeKm+1)) * settings.perKmAfter;
      rows += `<tr><td>${k} km</td><td>₹${fee}</td></tr>`;
    }
    zt.innerHTML = rows;
    document.querySelectorAll(".maxKmLabel").forEach(el => el.textContent = settings.maxKm);
    document.querySelectorAll(".freeKmLabel").forEach(el => el.textContent = settings.freeKm);
  }

  // Admin panel init if present
  if(document.getElementById("adminApp")) initAdmin();
});
