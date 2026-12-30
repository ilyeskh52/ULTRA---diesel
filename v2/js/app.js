import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.0/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut }
  from "https://www.gstatic.com/firebasejs/12.17.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc,
  getDoc, setDoc, deleteDoc, onSnapshot, writeBatch }
  from "https://www.gstatic.com/firebasejs/12.17.0/firebase-firestore.js";
import { t, td, lang, LANGS, setLang } from "./i18n.js";
import { $, esc, norm, today, toast, field, area, values } from "./util.js";
import { CARS } from "./cars.js";
import { SYSTEMS, SOURCES, CATALOG } from "./catalog.js";
import { injectorsPage, findRefs, refDetails, relatedRefs } from "./refs.js";
import { damageText, damageEditor } from "./damage.js";
import { SHOP, dmy, printReport, printReceipt, whatsapp, waPhone, shareImage, shareReceipt } from "./report.js";

const firebaseConfig = {
  apiKey: "AIzaSyAr_j-QoJmHhvvUJz5MdqxOmKfZy4CCj9Y",
  authDomain: "ultra-diesel-service.firebaseapp.com",
  projectId: "ultra-diesel-service",
  storageBucket: "ultra-diesel-service.firebasestorage.app",
  messagingSenderId: "446728674921",
  appId: "1:446728674921:web:c19c24e0a06d2929848cf8"
};
const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
const db = initializeFirestore(fb, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

const COLS = ["customers", "vehicles", "jobs", "engines"];
const data = Object.fromEntries(COLS.map(c => [c, new Map()]));
const loaded = {}, pending = {};
let me = null, unsubs = [];
let team = [], requests = [], teamError = "";

const newId = c => doc(collection(db, c)).id;
const isAdmin = () => me?.role === "admin";
const list = c => [...data[c].values()];

const writeError = e => toast(`${t("لم يُقبل الحفظ على الخادم")}: ` + (e.code || e.message));

// Writes are not awaited: offline, the promise resolves only after the server confirms.
function save(col, id, fields) {
  const obj = { ...data[col].get(id), ...fields, id, updatedAt: Date.now(), updatedBy: me.name };
  data[col].set(id, obj);
  setDoc(doc(db, col, id), { ...fields, id, updatedAt: obj.updatedAt, updatedBy: obj.updatedBy }, { merge: true }).catch(writeError);
}
function remove(col, id) { data[col].delete(id); deleteDoc(doc(db, col, id)).catch(writeError); }
const changed = (now, before) => Object.fromEntries(Object.entries(now).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(before?.[k] ?? (Array.isArray(v) ? [] : ""))));

/* ---------- screen colours: saved on this phone only ---------- */
const THEMES = { light: t("شاشة بيضاء"), dark: t("شاشة سوداء"), system: t("حسب النظام") };
const lightSystem = matchMedia("(prefers-color-scheme: light)");
let theme = "light";
try { theme = localStorage.getItem("uds_v2_theme") || "light"; } catch {}
function setTheme(mode) {
  theme = mode;
  try { localStorage.setItem("uds_v2_theme", mode); } catch {}
  document.documentElement.dataset.theme = mode === "system" ? (lightSystem.matches ? "light" : "dark") : mode;
}
lightSystem.addEventListener("change", () => setTheme(theme));

document.documentElement.style.setProperty("--logo", `url("${$("#logo").src}")`);

/* ---------- sign in ---------- */
const app = $("#app");
function loginScreen(error = "") {
  $("#nav").hidden = true;
  app.innerHTML = `<div class="card"><h2>${t("تسجيل الدخول")}</h2>
  <p>${t("ادخل بحساب Google. لا يرى البيانات إلا الأعضاء المقبولون.")}</p>
  ${location.protocol === "file:" ? `<div class="warn">${t("تسجيل الدخول لا يعمل بفتح الملف مباشرة من الهاتف. يجب رفعه أولا إلى GitHub Pages.")}</div>` : ""}
  ${error ? `<div class="warn">${esc(error)}</div>` : ""}
  <div class="row"><button id="login">${t("الدخول بحساب Google")}</button></div></div>`;
  $("#login").onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => loginScreen(
    e.code === "auth/unauthorized-domain"
      ? `${t("أضف النطاق")} ${location.hostname} ${t("في Firebase: Authentication ثم Settings ثم Authorized domains")}`
      : `${t("تعذر الدخول")}: ` + (e.code || e.message)));
}

async function checkMember(user) {
  app.innerHTML = `<div class="card">${t("جارٍ التحقق من العضوية…")}</div>`;
  let snap, error = "";
  try { snap = await getDoc(doc(db, "members", user.uid)); } catch (e) { error = e.code || e.message; }
  if (snap?.exists()) {
    me = { uid: user.uid, name: snap.data().name || user.displayName || user.email, role: snap.data().role || "member" };
    $("#who").textContent = `${me.name} · ${isAdmin() ? t("مدير") : t("عضو")}`;
    startListening(); route(); return;
  }
  app.innerHTML = `<div class="card"><h2>${error ? t("تعذر التحقق") : t("حسابك لم يُقبل بعد")}</h2>
  ${error ? `<div class="warn">${t("تأكد من الإنترنت.")} ${esc(error)}</div>` : `<p>${t("اكتب اسمك وأرسل طلب الانضمام، ثم انتظر موافقة مدير الورشة.")}</p>
  <label>${t("اسمك")}</label><input id="joinName" maxlength="60" value="${esc((user.displayName || "").slice(0, 60))}"><div class="row"><button id="join">${t("إرسال طلب الانضمام")}</button></div><div id="joinNote" class="warn" hidden></div>`}
  <label>${esc(user.email)} — ${t("المعرّف (UID)")}</label><input id="uid" class="ltr" readonly value="${esc(user.uid)}">
  <div class="row"><button id="copy">${t("نسخ المعرّف")}</button><button id="retry" class="alt">${t("إعادة التحقق")}</button><button id="out" class="alt">${t("خروج")}</button></div></div>`;
  $("#copy").onclick = () => navigator.clipboard.writeText(user.uid).then(() => toast(t("تم النسخ")), () => $("#uid").select());
  $("#retry").onclick = () => checkMember(user);
  if ($("#join")) $("#join").onclick = async () => {
    const name = $("#joinName").value.trim(), note = $("#joinNote");
    if (!name) return toast(t("اكتب اسمك"));
    note.hidden = false; note.textContent = t("جارٍ الإرسال…");
    try {
      await setDoc(doc(db, "requests", user.uid), { name, email: user.email, createdAt: Date.now() });
      note.textContent = t("وصل طلبك. بعد موافقة المدير اضغط «إعادة التحقق».");
    } catch (e) { note.textContent = `${t("تعذر إرسال الطلب. أرسل المعرّف (UID) إلى المدير.")} ` + (e.code || e.message); }
  };
  $("#out").onclick = () => signOut(auth);
}

function startListening() {
  unsubs.forEach(u => u());
  unsubs = COLS.map(c => onSnapshot(collection(db, c), { includeMetadataChanges: true }, snap => {
    data[c] = new Map(snap.docs.map(d => [d.id, { ...d.data(), id: d.id }]));
    const first = !loaded[c]; loaded[c] = true; pending[c] = snap.metadata.hasPendingWrites;
    $("#sync").textContent = !navigator.onLine ? t("دون إنترنت") : Object.values(pending).some(Boolean) ? t("بانتظار المزامنة…") : t("متزامن");
    refresh(first);
  }, e => { toast(`${t("تعذرت قراءة البيانات")}: ` + e.code); if (e.code === "permission-denied") accessLost(); }));
  // Workers and join requests need the newer security rules; the rest of the app works without them.
  const watch = (name, apply) => onSnapshot(collection(db, name), snap => {
    apply(snap.docs.map(d => ({ ...d.data(), uid: d.id }))); teamError = ""; badge(); refresh(false);
  }, e => { teamError = e.code; apply([]); badge(); refresh(false); });
  unsubs.push(watch("members", x => team = x));
  if (isAdmin()) unsubs.push(watch("requests", x => requests = x));
}
const badge = () => $('nav a[href="#backup"] span').textContent = requests.length ? `${t("الإعدادات")} (${requests.length})` : t("الإعدادات");
function stopListening() {
  unsubs.forEach(u => u()); unsubs = []; me = null; team = []; requests = []; teamError = ""; badge();
  COLS.forEach(c => { data[c].clear(); loaded[c] = false; });
  $("#sync").textContent = ""; $("#who").textContent = ""; $("#print").innerHTML = "";
}
// A removed worker is sent back to the join screen.
async function accessLost() {
  const user = auth.currentUser;
  if (!me || !user) return;
  try { if ((await getDoc(doc(db, "members", user.uid))).exists()) return; } catch { return; }
  if (!me) return; // another listener already handled it
  stopListening(); $("#nav").hidden = true; onData = null; checkMember(user);
}
addEventListener("offline", () => $("#sync").textContent = t("دون إنترنت"));

onAuthStateChanged(auth, user => {
  if (user) return checkMember(user);
  stopListening(); loginScreen();
});

/* ---------- routing (forms are never redrawn while you type) ---------- */
let onData = null;
function route() {
  if (!me) return;
  const [page, id] = (location.hash.slice(1) || "shop").split("/");
  $("#nav").hidden = false; onData = null;
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.hash === "#" + (page === "vehicle" ? "archive" : page === "new" ? "shop" : page)));
  ({ shop: shopPage, new: intakePage, archive: archivePage, vehicle: () => vehiclePage(id), engines: enginesPage, injectors: () => { onData = null; injectorsPage(app); }, backup: backupPage }[page] || shopPage)();
  scrollTo(0, 0);
}
const refresh = first => onData?.(first);
addEventListener("hashchange", route);

const focusNext = el => {
  const all = [...app.querySelectorAll("input,select,textarea")].filter(x => !x.disabled && x.type !== "file" && x.type !== "hidden" && !x.closest("[hidden]"));
  all[all.indexOf(el) + 1]?.focus();
};

// Enter moves to the next field instead of saving too early.
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" || !e.target.matches("input,select")) return;
  e.preventDefault();
  focusNext(e.target);
});

/* ---------- suggestions for brand and car type (names only; any other text is still accepted) ---------- */
// Built-in names first, then names already saved in the workshop that are not in the list.
const unique = items => { const seen = new Set(); return items.filter(([n]) => n && !seen.has(norm(n)) && seen.add(norm(n))); };
const saved = () => [...list("vehicles"), ...list("engines")];
function brandItems() {
  const known = Object.entries(CARS).map(([n, [ar]]) => [n, ar]);
  const aliases = new Set(known.flatMap(([n, ar]) => [n, ...ar.split("|")]).map(norm));
  return unique([...known, ...saved().filter(x => !aliases.has(norm(x.brand))).map(x => [x.brand, ""])]);
}
const same = ([name, alias], v) => [name, ...alias.split("|")].some(x => x && norm(x) === norm(v));
function modelItems(typed) {
  if (!norm(typed)) return [];
  const brand = brandItems().find(x => same(x, typed))?.[0] || typed;
  return unique([...(CARS[brand]?.[1].split(",") || []), ...saved().filter(x => norm(x.brand) === norm(brand)).map(x => x.model)].map(n => [n, ""]));
}
// Names starting with the typed letters come first, then names containing them. "بي" also means the letter P.
function matching(items, typed) {
  const q = norm(typed);
  if (!q) return items;
  const rank = ([name, alias]) => {
    const keys = [name, ...alias.split("|")].filter(Boolean).map(norm);
    if (keys.some(k => k.startsWith(q)) || (q === "بي" && norm(name).startsWith("p"))) return 0;
    return keys.some(k => k.includes(q)) ? 1 : 2;
  };
  return items.map(x => [rank(x), x]).filter(x => x[0] < 2).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
function suggest(input, source) {
  const box = document.createElement("div"); box.className = "sugg"; box.hidden = true;
  input.parentElement.classList.add("ac"); input.after(box); input.autocomplete = "off";
  let items = [];
  const changedByUs = () => input.dispatchEvent(new Event("input", { bubbles: true }));
  const show = () => {
    items = matching(source(), input.value);
    box.innerHTML = items.map(([n, a], i) => `<button type="button" tabindex="-1" data-i="${i}"><bdi>${esc(n)}</bdi><small>${lang === "ar" ? esc(a.split("|")[0]) : ""}</small></button>`).join("");
    box.hidden = !items.length || (items.length === 1 && items[0][0] === input.value);
    box.scrollTop = 0;
    // Keeps the list above the phone keyboard.
    if (!box.hidden && input.getBoundingClientRect().top > innerHeight * 0.3) input.scrollIntoView({ block: "start" });
  };
  input.addEventListener("focus", show);
  input.addEventListener("input", () => { if (document.activeElement === input) show(); });
  input.addEventListener("blur", () => {
    box.hidden = true;
    const exact = source().find(x => same(x, input.value));
    if (exact && exact[0] !== input.value) { input.value = exact[0]; changedByUs(); }
  });
  box.onmousedown = e => e.preventDefault(); // a tap must not close the list before it is read
  box.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    input.value = items[b.dataset.i][0]; changedByUs(); box.hidden = true; focusNext(input);
  };
}
function suggestCar(form) {
  const { brand, model } = form.elements;
  suggest(brand, brandItems);
  suggest(model, () => modelItems(brand.value));
}

/* ---------- diesel engine catalog: compiled from published pages, every record starts as unverified ---------- */
// The id depends on the content, so adding twice never duplicates and never overwrites an edited record.
function catalogEngines() {
  return CATALOG.map(([brand, model, generation, capacity, code, power, cylinders, system, src]) => {
    const key = [brand, capacity, code, generation, power].join("|");
    let h = 0; for (const ch of key) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return { id: `cat-${brand}-${h.toString(36)}`.replace(/[^A-Za-z0-9_-]/g, ""), brand, model, generation, years: "", capacity, code, power, cylinders, system, injectorRef: "", pumpRef: "", source: SOURCES[src], verified: false };
  });
}

/* ---------- part numbers: recorded by the workshop, with a link out for Bosch injectors ---------- */
const FPDB = "https://fuelpartsdb.com/" + ({ ar: "ar/", fr: "fr/" }[lang] || "");
const boschRefs = value => String(value || "").split(/[,;\/\n]+/).map(x => x.replace(/[\s.-]/g, "")).filter(x => /^0445\d{6}$/.test(x));
const external = (href, label) => `<a class="btn alt" href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
const injectorLinks = e => boschRefs(e?.injectorRef).map(n => external(`${FPDB}product/bosch-${n}/`, `${t("صفحة الحاقن")} <bdi dir="ltr">${n}</bdi>`)).join("");
function partsBlock(engineId) {
  const e = engineById(engineId);
  const rows = [[t("مرجع البخاخ"), e?.injectorRef], [t("مرجع المضخة"), e?.pumpRef], [t("حلقة النحاس"), e?.washerRef]].filter(r => r[1]);
  return `<div class="parts-ref">${rows.map(([a, b]) => `<div>${a}: <bdi dir="ltr">${esc(b)}</bdi></div>`).join("") || `<div class="muted">${t("لم تسجل أرقام القطع لهذا المحرك. أضفها من صفحة المحركات.")}</div>`}
  ${findRefs(e?.injectorRef).map(r => `<div class="ref"><b><bdi dir="ltr">${esc(r.num)}</bdi></b>${refDetails(r)}</div>`).join("")}
  <div class="row">${injectorLinks(e)}${external(`${FPDB}catalog/`, t("فهرس الحاقنات FuelPartsDB"))}</div></div>`;
}

/* ---------- vehicle form ---------- */
// Saved engines plus the built-in ones, so the list works before anyone adds the catalogue to the database.
let builtIn;
const allEngines = () => [...new Map([...(builtIn ||= catalogEngines()), ...list("engines")].map(e => [e.id, e])).values()];
const engineById = id => data.engines.get(id) || allEngines().find(e => e.id === id);
const engineName = e => [e.capacity, e.code?.includes(",") ? "" : e.code].filter(Boolean).join(" ");
const engineLabel = e => `${e.brand} ${[engineName(e), e.code?.includes(",") ? e.generation : "", e.power].filter(Boolean).join(" · ")} · ${td(e.system) || t("النظام غير مسجل")}${e.verified ? "" : ` (${t("غير مؤكد)")}`}`;

const vehicleFields = v => carFields(v) + engineFields();
function carFields(v = {}) {
  const p = v.plateParts || ["", "", ""];
  return `<div class="grid">${field("customerName", `${t("اسم الزبون")} *`, v.customerName, "required")}${field("phone", t("الهاتف"), v.phone, 'inputmode="tel" dir="ltr"')}</div>
  <label>${t("لوحة الترقيم (الرقم - الصنف والسنة - الولاية)")}</label>
  <div class="plate"><input name="p1" value="${esc(p[0])}" maxlength="10" placeholder="12345"><input name="p2" value="${esc(p[1])}" maxlength="3" inputmode="numeric" placeholder="116"><input name="p3" value="${esc(p[2])}" maxlength="2" inputmode="numeric" placeholder="16"></div>
  ${field("vin", t("الرقم التسلسلي للهيكل (VIN)"), v.vin, 'maxlength="17" dir="ltr" autocapitalize="characters"')}<div class="muted" id="vinNote"></div>
  <div class="grid">${field("brand", `${t("الماركة")} *`, v.brand, `required dir="auto" placeholder="${t("اكتب حرفا")}"`)}${field("model", `${t("نوع السيارة")} *`, v.model, `required dir="auto" placeholder="${t("حسب الماركة")}"`)}
  ${field("year", t("سنة الإنتاج"), v.year, `inputmode="numeric" maxlength="4" pattern="(19[5-9][0-9]|20[0-9]{2})" title="${t("أربعة أرقام مثل 2008")}"`)}
  ${field("color", t("اللون"), v.color)}${field("km", t("العداد (كلم)"), v.km, 'inputmode="numeric"')}</div>`;
}
function engineFields() {
  return `<label>${t("المحرك ونظام الحقن (من قاعدة المحركات)")}</label><select name="engineId"></select><div class="muted" id="engineNote"></div>
  <label>${t("نوع النظام")}</label><select name="injection"></select>`;
}

function bindVehicleForm(form, v = {}) {
  const el = form.elements;
  // The five systems, plus whatever the saved vehicle or the chosen engine records (for example Denso).
  const setSystem = value => {
    const names = SYSTEMS.map(x => x[0]);
    if (value && !names.includes(value)) names.push(value);
    el.injection.innerHTML = `<option value="">${t("غير مسجل")}</option>` + names.map(n => {
      const ar = lang === "ar" && SYSTEMS.find(x => x[0] === n)?.[1];
      return `<option value="${esc(n)}">${esc(td(n))}${ar ? " - " + ar : ""}</option>`;
    }).join("");
    el.injection.value = value;
  };
  let auto = "";
  // Choosing an engine fills in its system; a system picked by hand stays when the engine has none.
  const follow = () => {
    const id = el.engineId.value;
    const system = !id ? "" : id === v.engineId ? v.injection || "" : engineById(id)?.system || "";
    if (system) { setSystem(system); auto = system; }
    else if (auto && el.injection.value === auto) { setSystem(""); auto = ""; }
  };
  setSystem(v.injection || "");
  el.engineId.addEventListener("change", follow);
  const fill = () => {
    const previous = el.engineId.value;
    const brand = brandItems().find(x => same(x, el.brand.value))?.[0] || el.brand.value.trim();
    const b = norm(brand), m = norm(el.model.value), current = el.engineId.value || v.engineId || "";
    const pool = allEngines().filter(e => !b || norm(e.brand).includes(b)).sort(byEngine);
    // "Sandero Stepway" matches an engine listed for "Sandero"; a half-typed name matches too.
    const fits = e => !!m && String(e.model || "").split(",").map(norm).some(t => t && (t === m || (t.length > 2 && m.includes(t)) || (m.length > 1 && t.startsWith(m))));
    // A saved choice stays as it was recorded, even if the engine record was edited or deleted later.
    const kept = v.engineId && norm(v.brand).includes(b) && norm(v.model).includes(m) ? v.engineId : "";
    const option = e => `<option value="${esc(e.id)}">${esc(engineLabel(e))}</option>`;
    const others = pool.filter(e => e.id !== kept), first = others.filter(fits), rest = others.filter(e => !fits(e));
    const group = (label, items) => items.length ? `<optgroup label="${esc(label)}">${items.map(option).join("")}</optgroup>` : "";
    let html = `<option value="">${t("غير مسجل")}</option>`;
    if (kept) html += `<option value="${esc(kept)}">${t("المحفوظ")}: ${esc(v.engineName)} · ${esc(td(v.injection) || t("النظام غير مسجل"))}</option>`;
    html += group(`${t("محركات")} ${el.model.value.trim()}`, first) + group(!b ? t("كل المحركات") : first.length ? `${t("محركات")} ${brand} ${t("الأخرى")}` : `${t("كل محركات")} ${brand}`, rest);
    el.engineId.innerHTML = html;
    el.engineId.value = [...el.engineId.options].some(o => o.value === current) ? current : "";
    $("#engineNote", form).textContent = !pool.length ? `${t("لا توجد محركات لماركة")} ${brand} ${t("في القاعدة. أضفها من صفحة المحركات.")}` : m && !first.length && !kept ? t("لا يوجد محرك خاص بهذا النوع، فتظهر كل محركات الماركة.") : "";
    if (el.engineId.value !== previous) follow();
  };
  fill();
  suggestCar(form);
  el.brand.addEventListener("input", fill); el.model.addEventListener("input", fill);
  el.p1.addEventListener("input", () => {
    const done = /[- ]$/.test(el.p1.value) || el.p1.value.length === 6;
    el.p1.value = el.p1.value.replace(/[- ]/g, "");
    if (done) el.p2.focus();
  });
  el.p2.addEventListener("input", () => { if (el.p2.value.length === 3) el.p3.focus(); });
  el.vin.addEventListener("input", () => {
    el.vin.value = el.vin.value.toUpperCase().replace(/\s/g, "");
    const x = el.vin.value;
    $("#vinNote", form).textContent = !x ? "" : /[IOQ]/.test(x) ? t("تنبيه: رقم الهيكل لا يحتوي عادة على I أو O أو Q") : x.length < 17 ? `${x.length} ${t("من 17 خانة")}` : "";
  });
  return fill;
}

function readVehicle(form, before = {}) {
  const f = values(form);
  const e = engineById(f.engineId);
  const keep = f.engineId && f.engineId === before.engineId;
  const parts = [f.p1, f.p2, f.p3];
  return {
    customerName: f.customerName, phone: f.phone, plateParts: parts, plate: parts.filter(Boolean).join("-"),
    vin: f.vin, brand: f.brand, model: f.model, year: f.year, color: f.color, km: f.km,
    engineId: f.engineId,
    engineName: keep ? before.engineName : e ? engineName(e) : "",
    injection: f.injection
  };
}

function customerFor(v) {
  const found = list("customers").find(c => norm(c.name) === norm(v.customerName) && norm(c.phone) === norm(v.phone));
  if (found) return found.id;
  const id = newId("customers");
  save("customers", id, { name: v.customerName, phone: v.phone });
  return id;
}

// Names of the workshop members, plus any name already written on a visit.
const workerItems = () => unique([...team.map(m => m.name), ...list("jobs").map(j => j.worker)].map(n => [n || "", ""]));

/* ---------- workshop register: one line for every open visit ---------- */
const LATE_DAYS = 5;
const daysIn = d => Math.round((Date.parse(today()) - Date.parse(d)) / 86400000) || 0;
function shopPage() {
  const day = new Date().toLocaleDateString({ ar: "ar-DZ", fr: "fr-FR", en: "en-GB" }[lang], { weekday: "long" });
  app.innerHTML = `<div class="pagehead"><div><h1>${t("سيارات في الورشة")}</h1><div class="muted">${esc(day)} <bdi>${dmy(today())}</bdi><span id="count"></span></div></div>
  <div class="find"><input id="q" placeholder="${t("رقم اللوحة أو اسم الزبون")}"><a class="btn" href="#new">${t("استقبال سيارة")}</a></div></div><div id="results"></div>`;
  let shown = [];
  const draw = () => {
    if (!loaded.vehicles || !loaded.jobs) return void ($("#results").innerHTML = `<div class="card muted">${t("جارٍ التحميل…")}</div>`);
    const open = list("jobs").filter(j => j.status !== "done" && data.vehicles.has(j.vehicleId))
      .map(j => [data.vehicles.get(j.vehicleId), j]).sort((a, b) => String(a[1].dateIn).localeCompare(String(b[1].dateIn)) || (a[1].createdAt || 0) - (b[1].createdAt || 0));
    const late = open.filter(([, j]) => daysIn(j.dateIn) >= LATE_DAYS).length;
    $("#count").textContent = ` · ${t("عدد السيارات")}: ${open.length}${late ? ` · ${t("متأخرة")}: ${late}` : ""}`;
    const q = norm($("#q").value);
    shown = open.filter(([v]) => !q || [v.plate, v.vin, v.customerName, v.phone].some(x => norm(x).includes(q)));
    const head = ["اللوحة", "السيارة", "الزبون", "الشكوى", "العامل", "الدخول", "التقرير"].map(x => `<th>${t(x)}</th>`).join("");
    $("#results").innerHTML = shown.length ? `<table class="reg"><thead><tr>${head}</tr></thead><tbody>${shown.map(([v, j], i) => `<tr data-v="${esc(v.id)}">
      <td class="pl"><a href="#vehicle/${esc(v.id)}"><bdi dir="ltr">${esc(v.plate || v.vin)}</bdi></a></td>
      <td><bdi dir="ltr">${esc([v.brand, v.model, v.engineName].filter(Boolean).join(" "))}</bdi></td>
      <td><bdi>${esc(v.customerName)}</bdi>${v.phone ? `<small><bdi dir="ltr">${esc(v.phone)}</bdi></small>` : ""}</td>
      <td class="wide"><bdi>${esc(j.complaint)}</bdi></td>
      <td><bdi>${esc(j.worker || t("لم يعين"))}</bdi></td>
      <td class="${daysIn(j.dateIn) >= LATE_DAYS ? "late" : ""}"><bdi>${daysIn(j.dateIn) === 0 ? t("اليوم") : dmy(j.dateIn)}</bdi></td>
      <td class="rep"><button type="button" class="wa" data-i="${i}" data-act="wa">${t("واتساب")}</button><button type="button" class="alt" data-i="${i}" data-act="print">${t("طباعة")}</button></td></tr>`).join("")}</tbody></table>`
      : `<div class="card muted">${q ? t("لا توجد نتائج") : t("لا توجد سيارات في الورشة الآن")}</div>`;
  };
  $("#results").onclick = e => {
    const b = e.target.closest("button[data-act]");
    if (!b) { const row = e.target.closest("tr[data-v]"); if (row && !e.target.closest("a")) location.hash = "vehicle/" + row.dataset.v; return; }
    const [v, j] = shown[b.dataset.i];
    if (b.dataset.act === "print") return printReport(v, j);
    if (!waPhone(v.phone)) return toast(t("أدخل رقم هاتف الزبون الصحيح لإرسال التقرير"));
    whatsapp(v, j);
  };
  $("#q").oninput = draw; onData = draw; draw();
}

/* ---------- intake ---------- */
function intakePage() {
  const damages = [];
  const steps = [t("الزبون والسيارة"), t("المحرك ونظام الحقن"), t("الخدوش والضربات"), t("الشكوى والعامل")];
  app.innerHTML = `<form id="f" class="wizard" novalidate><aside><h2>${t("استقبال سيارة جديدة")}</h2>${steps.map((x, i) => `<button type="button" data-step="${i}"><i>${i + 1}</i>${x}</button>`).join("")}</aside>
  <div class="card"><section>${carFields()}<div id="dup"></div></section>
  <section>${engineFields()}</section>
  <section><h3>${t("الخدوش والضربات")}</h3><div id="dmg"></div></section>
  <section>${field("dateIn", t("تاريخ الدخول"), today(), 'type="date" required')}${area("complaint", t("شكوى الزبون"))}${area("faults", t("الأعطال الملاحظة عند الاستلام"))}${field("worker", t("العامل المكلف"), "", 'dir="auto"')}</section>
  <div class="row stepnav"><button type="button" class="alt" id="prev">${t("السابق")}</button><button type="button" class="alt" id="next">${t("التالي")}</button><span></span><button>${t("حفظ السيارة")}</button><button name="send" value="wa">${t("حفظ وإرسال التقرير بالواتساب")}</button></div></div></form>`;
  const form = $("#f");
  const fill = bindVehicleForm(form);
  damageEditor($("#dmg"), damages);
  suggest(form.elements.worker, workerItems);
  const duplicate = () => {
    const v = readVehicle(form);
    return list("vehicles").find(x => (v.vin && norm(x.vin) === norm(v.vin)) || (v.plate && norm(x.plate) === norm(v.plate)));
  };
  form.addEventListener("input", () => {
    const d = duplicate();
    $("#dup").innerHTML = d ? `<div class="warn">${t("هذه اللوحة أو رقم الهيكل مسجلان")} (${esc(d.customerName)}). <a class="btn" href="#vehicle/${esc(d.id)}">${t("فتح ملفها وإضافة زيارة")}</a></div>` : "";
  });
  onData = () => fill();
  // All steps are one form: a step only hides the others, so saving works from any of them.
  const pages = [...form.querySelectorAll("section")];
  let step = 0;
  const go = n => {
    step = Math.max(0, Math.min(pages.length - 1, n));
    pages.forEach((p, i) => p.hidden = i !== step);
    form.querySelectorAll("[data-step]").forEach((b, i) => b.classList.toggle("on", i === step));
    $("#prev").disabled = step === 0; $("#next").disabled = step === pages.length - 1;
  };
  form.querySelectorAll("[data-step]").forEach(b => b.onclick = () => go(+b.dataset.step));
  $("#prev").onclick = () => go(step - 1); $("#next").onclick = () => go(step + 1);
  go(0);
  form.onsubmit = e => {
    e.preventDefault();
    const bad = [...form.elements].find(x => x.willValidate && !x.validity.valid);
    if (bad) { go(pages.findIndex(p => p.contains(bad))); return void bad.reportValidity(); }
    const v = readVehicle(form), f = values(form);
    if (!v.plate && !v.vin) return go(0), toast(t("أدخل لوحة الترقيم أو رقم الهيكل"));
    const send = e.submitter?.value === "wa";
    if (send && !waPhone(v.phone)) return go(0), toast(t("أدخل رقم هاتف الزبون الصحيح لإرسال التقرير"));
    if (duplicate() && !confirm(t("توجد سيارة بنفس اللوحة أو رقم الهيكل. هل تريد إنشاء سجل جديد منفصل؟"))) return;
    const id = newId("vehicles");
    save("vehicles", id, { ...v, customerId: customerFor(v), createdAt: Date.now() });
    const job = { vehicleId: id, dateIn: f.dateIn, dateOut: "", status: "open", complaint: f.complaint, faults: f.faults, worker: f.worker, repairs: "", parts: "", damages, createdAt: Date.now() };
    save("jobs", newId("jobs"), job);
    toast(t("تم الحفظ")); location.hash = "vehicle/" + id;
    if (send) whatsapp(v, job);
  };
}

/* ---------- archive ---------- */
function archivePage() {
  app.innerHTML = `<input id="q" placeholder="${t("ابحث: لوحة، زبون، عامل، VIN، محرك، عطل")}"><div id="results" style="margin-top:12px"></div>`;
  const workerOf = v => list("jobs").filter(j => j.vehicleId === v.id).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0]?.worker;
  const draw = () => {
    const q = norm($("#q").value);
    const found = list("vehicles").filter(v => {
      const jobs = list("jobs").filter(j => j.vehicleId === v.id);
      return !q || [v.plate, v.customerName, v.phone, v.vin, v.brand, v.model, v.engineName, v.injection,
        ...jobs.flatMap(j => [j.worker, j.complaint, j.faults, j.repairs, j.parts])].some(x => norm(x).includes(q));
    }).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    $("#results").innerHTML = found.map(v => `<a class="item card" href="#vehicle/${esc(v.id)}"><b><span class="ltr">${esc(v.plate || v.vin)}</span></b> — ${esc(v.customerName)}<div class="muted"><span class="ltr">${esc(v.brand)} ${esc(v.model)} ${esc(v.year)} ${esc(v.engineName)}</span></div>${workerOf(v) ? `<div class="muted">${t("العامل")}: <bdi>${esc(workerOf(v))}</bdi></div>` : ""}</a>`).join("")
      || `<div class="card muted">${loaded.vehicles ? t("لا توجد نتائج") : t("جارٍ التحميل…")}</div>`;
  };
  $("#q").oninput = draw; onData = draw; draw();
}

/* ---------- vehicle file ---------- */
// Read from what is already recorded in the visit, so nothing new is stored.
function stageLine(j) {
  const reached = j.status === "done" ? 3 : j.repairs ? 2 : j.faults ? 1 : 0;
  const steps = [[t("استلام"), dmy(j.dateIn)], [t("فحص"), ""], [t("إصلاح"), ""], [t("تسليم"), j.status === "done" ? dmy(j.dateOut) : ""]];
  return steps.map(([name, date], i) => `<li class="${i <= reached ? "on" : ""}">${name} <bdi>${date || ""}</bdi></li>`).join("");
}
function drawSide(current) {
  const side = $("#side");
  if (!side) return;
  const open = new Map(list("jobs").filter(j => j.status !== "done" && data.vehicles.has(j.vehicleId)).map(j => [j.vehicleId, j]));
  side.innerHTML = `<b>${t("سيارات في الورشة")} (${open.size})</b>` + [...open.keys()].map(id => data.vehicles.get(id)).map(v =>
    `<a href="#vehicle/${esc(v.id)}" class="${v.id === current ? "on" : ""}"><bdi dir="ltr">${esc(v.plate || v.vin)}</bdi><small><bdi>${esc(v.customerName)}</bdi> · <bdi dir="ltr">${esc(v.brand)} ${esc(v.model)}</bdi></small></a>`).join("");
}
function vehiclePage(id) {
  const v = data.vehicles.get(id);
  if (!v || !loaded.jobs || !loaded.engines) {
    app.innerHTML = `<div class="card">${loaded.vehicles && !v ? t("السجل غير موجود") : t("جارٍ التحميل…")}</div>`;
    onData = () => { const x = data.vehicles.get(id); if (x && loaded.jobs && loaded.engines) vehiclePage(id); };
    return;
  }
  onData = null;
  const jobs = list("jobs").filter(j => j.vehicleId === id).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  app.innerHTML = `<div class="split"><aside id="side"></aside><div><form id="vf" class="card"><h2><span class="ltr">${esc(v.plate || v.vin)}</span> — ${esc(v.customerName)}</h2>
  <details><summary>${t("بيانات السيارة (تعديل)")}</summary>${vehicleFields(v)}<div class="row"><button>${t("حفظ التعديل")}</button>${isAdmin() ? `<button type="button" class="alt" id="delV">${t("حذف السيارة")}</button>` : ""}</div></details>
  <div class="muted">${t("المحرك")}: <span class="ltr">${esc(v.engineName || t("غير مسجل"))}</span> — ${t("الحقن")}: <span class="ltr">${esc(td(v.injection) || t("غير مسجل"))}</span></div>${v.engineId ? partsBlock(v.engineId) : ""}</form>
  <div class="row" style="margin-bottom:12px"><button id="addJob">＋ ${t("زيارة جديدة")}</button></div><div id="jobs"></div></div></div>`;
  drawSide(id); onData = () => drawSide(id);
  const vf = $("#vf"); bindVehicleForm(vf, v);
  const stores = [], saveVisits = () => stores.forEach(f => f());
  vf.onsubmit = e => {
    e.preventDefault();
    const now = readVehicle(vf, v), diff = changed(now, v);
    if ("customerName" in diff || "phone" in diff) diff.customerId = customerFor(now);
    if (Object.keys(diff).length) save("vehicles", id, diff);
    saveVisits(); toast(t("تم الحفظ")); vehiclePage(id);
  };
  if (isAdmin()) $("#delV").onclick = () => {
    if (!confirm(t("حذف السيارة وكل زياراتها نهائيا؟"))) return;
    jobs.forEach(j => remove("jobs", j.id)); remove("vehicles", id); location.hash = "archive";
  };
  $("#addJob").onclick = () => {
    saveVisits();
    save("jobs", newId("jobs"), { vehicleId: id, dateIn: today(), dateOut: "", status: "open", complaint: "", faults: "", worker: "", repairs: "", parts: "", damages: [], createdAt: Date.now() });
    vehiclePage(id);
  };
  jobs.forEach((j, n) => {
    const form = document.createElement("form"); form.className = "card";
    const damages = structuredClone(j.damages || []);
    form.innerHTML = `<details ${n === 0 ? "open" : ""}><summary><b>${t("زيارة")} ${esc(j.dateIn)}</b>${j.worker ? ` · <bdi>${esc(j.worker)}</bdi>` : ""} <span class="tag ${j.status === "done" ? "ok" : ""}">${j.status === "done" ? t("منتهية") : t("قيد العمل")}</span></summary>
    <ol class="stages">${stageLine(j)}</ol>
    <div class="row" style="margin-bottom:8px"><button type="button" data-act="receipt">${t("طباعة وصل الاستلام")}</button><button type="button" class="alt" data-act="receiptImg">${t("مشاركة الوصل")}</button></div>
    <div class="grid">${field("dateIn", t("تاريخ الدخول"), j.dateIn, 'type="date" required')}${field("dateOut", t("تاريخ الخروج"), j.dateOut, 'type="date"')}
    <div><label>${t("الحالة")}</label><select name="status"><option value="open">${t("قيد العمل")}</option><option value="done" ${j.status === "done" ? "selected" : ""}>${t("منتهية")}</option></select></div>${field("worker", t("العامل المكلف"), j.worker, 'dir="auto"')}</div>
    ${area("complaint", t("شكوى الزبون"), j.complaint)}${area("faults", t("الأعطال"), j.faults)}${area("repairs", t("الإصلاحات"), j.repairs)}${area("parts", t("قطع الغيار"), j.parts)}
    <h3>${t("الخدوش والضربات")}</h3><div class="dmg"></div>
    <div class="row"><button>${t("حفظ الزيارة")}</button><button type="button" class="alt" data-act="print">${t("طباعة / PDF")}</button><button type="button" class="alt" data-act="wa">${t("إرسال التقرير بالواتساب")}</button><button type="button" class="alt" data-act="img">${t("مشاركة صورة التقرير")}</button>${isAdmin() ? `<button type="button" class="alt" data-act="del">${t("حذف")}</button>` : ""}</div></details>`;
    $("#jobs").append(form);
    damageEditor($(".dmg", form), damages);
    suggest(form.elements.worker, workerItems);
    let before = j;
    const store = () => {
      const now = { ...values(form), damages: structuredClone(damages) };
      delete now.engineId;
      const diff = changed(now, before);
      if (Object.keys(diff).length) { save("jobs", j.id, diff); before = { ...before, ...diff }; $(".stages", form).innerHTML = stageLine(before); drawSide(id); }
      return before;
    };
    stores.push(store);
    form.onsubmit = e => { e.preventDefault(); store(); toast(t("تم حفظ الزيارة")); };
    form.querySelectorAll("[data-act]").forEach(b => b.onclick = () => {
      if (b.dataset.act === "del") { if (confirm(t("حذف هذه الزيارة؟"))) { stores.splice(stores.indexOf(store), 1); saveVisits(); remove("jobs", j.id); vehiclePage(id); } return; }
      if (!form.reportValidity()) return;
      ({ print: printReport, wa: whatsapp, img: shareImage, receipt: printReceipt, receiptImg: shareReceipt })[b.dataset.act](data.vehicles.get(id), store());
    });
  });
}

// Engine order: brand, then capacity, then power and code.
const num = v => parseFloat(v) || 0;
const byEngine = (a, b) => a.brand.localeCompare(b.brand) || num(a.capacity) - num(b.capacity) || a.capacity.localeCompare(b.capacity) || num(a.power) - num(b.power) || (a.code || "").localeCompare(b.code || "", undefined, { numeric: true });

/* ---------- engines ---------- */
const ENGINE_FIELDS = [["brand", `${t("الماركة")} *`], ["model", `${t("نوع السيارة")} *`], ["generation", t("الجيل")], ["years", t("السنوات")], ["capacity", `${t("السعة")} *`], ["code", t("رمز المحرك")], ["power", t("القوة")], ["cylinders", t("عدد الأسطوانات")], ["system", t("نظام الحقن")], ["injectorRef", t("مرجع البخاخ")], ["pumpRef", t("مرجع المضخة")], ["washerRef", t("حلقة النحاس")], ["source", t("المصدر")]];
function enginesPage() {
  let editing = null, brandFilter = "";
  app.innerHTML = `<form id="ef" class="card"><details><summary id="eTitle">＋ ${t("إضافة محرك")}</summary><div class="grid">${ENGINE_FIELDS.map(([k, l]) => field(k, l, "", `dir="auto" ${["brand", "model", "capacity"].includes(k) ? "required" : ""} ${k === "system" ? 'list="systems"' : ""}`)).join("")}</div>
  <datalist id="systems"><option value="Bosch"><option value="Siemens"><option value="Siemens / Continental"><option value="Delphi"><option value="Denso"></datalist>
  <label><input type="checkbox" name="verified" style="width:auto"> ${t("مؤكد من مصدر موثوق")}</label>
  <div class="row"><button>${t("حفظ المحرك")}</button><button type="button" class="alt" id="eCancel">${t("إلغاء")}</button></div></details></form>
  <div class="row" style="margin-bottom:12px"><button id="catalog">${t("إضافة قاعدة محركات الديزل")} (${CATALOG.length})</button><button class="alt" id="seed">${t("إضافة أمثلة Peugeot 207 (غير مؤكدة)")}</button></div>
  <input id="q" placeholder="${t("ابحث: الاسم، الرمز، السعة، النظام")}"><div id="chips" class="chips"></div><div id="results"></div><div id="related"></div>`;
  const form = $("#ef");
  suggestCar(form);
  const reset = () => { editing = null; form.reset(); $("#eTitle").textContent = `＋ ${t("إضافة محرك")}`; $("details", form).open = false; };
  $("#eCancel").onclick = reset;
  form.onsubmit = e => {
    e.preventDefault();
    const f = values(form); f.verified = !!f.verified;
    if (f.verified && !f.source) return toast(t("اكتب المصدر قبل تحديد المحرك كمؤكد"));
    save("engines", editing?.id || newId("engines"), editing ? changed(f, { verified: false, ...editing }) : f);
    toast(t("تم حفظ المحرك")); reset(); draw();
  };
  $("#seed").onclick = () => {
    if (!loaded.engines) return toast(t("انتظر تحميل البيانات"));
    let n = 0;
    [["bosch-14", "1.4 HDi", "Bosch"], ["siemens-14", "1.4 HDi", "Siemens"], ["continental-16", "1.6 HDi", "Siemens / Continental"]].forEach(([key, capacity, system]) => {
      const id = "peugeot207-" + key;
      if (data.engines.has(id)) return;
      save("engines", id, { brand: "Peugeot", model: "207", capacity, system, code: "", source: "حسب صاحب الورشة", verified: false }); n++;
    });
    toast(n ? `${t("أضيف")} ${n}` : t("الأمثلة موجودة")); draw();
  };
  $("#catalog").onclick = () => {
    if (!loaded.engines) return toast(t("انتظر تحميل البيانات"));
    const missing = catalogEngines().filter(e => !data.engines.has(e.id));
    if (!missing.length) return toast(t("كل محركات القاعدة موجودة"));
    if (!confirm(`${t("ستتم إضافة")} ${missing.length} ${t("محرك (غير مؤكدة). متابعة؟")}`)) return;
    missing.forEach(({ id, ...fields }) => save("engines", id, fields));
    toast(`${t("أضيف")} ${missing.length} ${t("محرك")}`); draw();
  };
  const draw = () => {
    const words = $("#q").value.split(/\s+/).map(norm).filter(Boolean);
    const text = e => norm([e.brand, e.model, e.generation, e.capacity, e.code, e.power, e.system, e.injectorRef, e.pumpRef, e.washerRef].join(" "));
    const matches = list("engines").filter(e => words.every(w => text(e).includes(w))).sort(byEngine);
    const count = new Map(); matches.forEach(e => count.set(e.brand, (count.get(e.brand) || 0) + 1));
    if (!count.has(brandFilter)) brandFilter = "";
    $("#chips").innerHTML = [["", t("الكل"), matches.length], ...[...count].map(([b, n]) => [b, b, n])]
      .map(([b, label, n]) => `<button type="button" class="${b === brandFilter ? "on" : "alt"}" data-brand="${esc(b)}"><bdi>${esc(label)}</bdi> (${n})</button>`).join("");
    $("#chips").querySelectorAll("button").forEach(b => b.onclick = () => { brandFilter = b.dataset.brand; draw(); });
    const found = matches.filter(e => !brandFilter || e.brand === brandFilter);
    $("#related").innerHTML = relatedRefs($("#q").value, brandFilter);
    let brand = null, size = null;
    $("#results").innerHTML = found.map(e => {
      let head = "";
      if (e.brand !== brand) { brand = e.brand; size = null; head += `<h2><bdi>${esc(brand)}</bdi></h2>`; }
      if (num(e.capacity) !== size) { size = num(e.capacity); head += `<h3>${size ? `${t("سعة")} <bdi dir="ltr">${size.toFixed(1)} L</bdi>` : t("سعة غير محددة")}</h3>`; }
      return `${head}<div class="card"><b><bdi dir="ltr">${esc([engineName(e), e.code?.includes(",") ? e.generation : "", e.power].filter(Boolean).join(" · "))}</bdi></b> <span class="tag ${e.verified ? "ok" : ""}">${e.verified ? t("مؤكد") : t("غير مؤكد")}</span>
      <div>${t("نظام الحقن")}: <bdi>${esc(td(e.system) || t("غير مسجل"))}</bdi></div><div class="muted">${t("نوع السيارة")}: <bdi>${esc(td(e.model))}</bdi></div>
      ${ENGINE_FIELDS.filter(([k]) => (!["brand", "model", "capacity", "code", "power", "system"].includes(k) || (k === "code" && e.code?.includes(","))) && e[k]).map(([k, l]) => `<div class="muted">${l}: <bdi>${esc(k === "source" ? td(e[k]) : e[k])}</bdi></div>`).join("")}
      <div class="row">${injectorLinks(e)}<button class="alt" data-edit="${esc(e.id)}">${t("تعديل")}</button>${isAdmin() ? `<button class="alt" data-del="${esc(e.id)}">${t("حذف")}</button>` : ""}</div></div>`;
    }).join("")
      || `<div class="card muted">${loaded.engines ? t("لا توجد محركات") : t("جارٍ التحميل…")}</div>`;
    app.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => {
      editing = { ...data.engines.get(b.dataset.edit) };
      ENGINE_FIELDS.forEach(([k]) => form.elements[k].value = editing[k] || "");
      form.elements.verified.checked = !!editing.verified;
      $("#eTitle").textContent = t("تعديل محرك"); $("details", form).open = true; scrollTo(0, 0);
    });
    app.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { if (confirm(t("حذف هذا المحرك؟"))) { remove("engines", b.dataset.del); draw(); } });
  };
  $("#q").oninput = draw; onData = draw; draw();
}

/* ---------- backup: import only adds missing records, never overwrites ---------- */
function validBackup(b) {
  if (b?.app !== "ultra-diesel-service" || b.version !== 1) return false;
  const text = (o, keys) => keys.every(k => typeof o[k] === "string");
  const need = {
    customers: o => text(o, ["name"]), vehicles: o => text(o, ["customerName", "brand", "model"]),
    jobs: o => text(o, ["vehicleId", "dateIn"]) && (o.damages === undefined || (Array.isArray(o.damages) && o.damages.every(d => d && Number.isFinite(d.x) && Number.isFinite(d.y)))),
    engines: o => text(o, ["brand", "model", "capacity"])
  };
  return COLS.every(c => Array.isArray(b[c]) && b[c].every(o => o && typeof o.id === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(o.id) && need[c](o)));
}
function backupPage() {
  app.innerHTML = `<div class="card"><h2>${t("اللغة")}</h2><div class="row">${Object.entries(LANGS).map(([k, name]) => `<button type="button" data-lang="${k}" class="${k === lang ? "on" : "alt"}">${name}</button>`).join("")}</div></div>
  <div class="card"><h2>${t("مظهر الشاشة")}</h2><div class="row" id="themes"></div></div>
  <div class="card"><h2>${t("العمال")}</h2><div id="team"></div></div>
  <div class="card"><h2>${t("النسخ الاحتياطي")}</h2><p class="muted">${t("ملف واحد يضم الزبائن والسيارات والزيارات والمحركات. فيه بيانات خاصة، فلا ترفعه إلى GitHub.")}</p><div class="row"><button id="exp">${t("تصدير نسخة")}</button></div></div>
  <div class="card"><h3>${t("استعادة")}</h3><p class="muted">${t("تُضاف السجلات الناقصة فقط، ولا يُستبدل أي سجل موجود.")}</p><input type="file" id="imp" accept=".json,application/json"></div>
  <div class="card"><div>${esc(me.name)} — ${isAdmin() ? t("مدير") : t("عضو")}</div><div class="row"><button class="alt" id="out">${t("تسجيل الخروج")}</button></div></div>`;
  app.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => setLang(b.dataset.lang));
  app.insertAdjacentHTML("beforeend", `<div class="card keys"><h3>${t("اختصارات لوحة المفاتيح")}</h3><div><kbd>Alt</kbd> + <kbd>1</kbd>…<kbd>5</kbd> ${t("التنقل بين الصفحات")}</div><div><kbd>Alt</kbd> + <kbd>N</kbd> ${t("استقبال سيارة")}</div><div><kbd>/</kbd> ${t("البحث")}</div><div><kbd>Ctrl</kbd> + <kbd>S</kbd> ${t("حفظ")}</div></div>`);
  $("#exp").onclick = () => {
    if (!COLS.every(c => loaded[c])) return toast(t("انتظر تحميل كل البيانات"));
    const backup = { app: "ultra-diesel-service", version: 1, date: new Date().toISOString(), ...Object.fromEntries(COLS.map(c => [c, list(c)])) };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 1)], { type: "application/json" }));
    a.download = `ultra-diesel-backup-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  $("#imp").onchange = async e => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    if (!COLS.every(c => loaded[c])) return toast(t("انتظر تحميل كل البيانات"));
    let b; try { b = JSON.parse(await file.text()); } catch { return toast(t("الملف تالف")); }
    if (!validBackup(b)) return toast(t("الملف ليس نسخة احتياطية صالحة. لم يتغير شيء."));
    const missing = COLS.flatMap(c => b[c].filter(o => !data[c].has(o.id)).map(o => [c, o]));
    if (!missing.length) return toast(t("كل السجلات موجودة"));
    if (!confirm(`${t("ستتم إضافة")} ${missing.length} ${t("سجل. متابعة؟")}`)) return;
    for (let i = 0; i < missing.length; i += 400) {
      const batch = writeBatch(db);
      missing.slice(i, i + 400).forEach(([c, o]) => batch.set(doc(db, c, o.id), o));
      batch.commit().catch(writeError);
    }
    toast(t("تمت الإضافة"));
  };
  $("#out").onclick = () => signOut(auth);
  const drawThemes = () => {
    $("#themes").innerHTML = Object.entries(THEMES).map(([k, t]) => `<button type="button" data-theme-choice="${k}" class="${k === theme ? "on" : "alt"}">${t}</button>`).join("");
    $("#themes").querySelectorAll("button").forEach(b => b.onclick = () => { setTheme(b.dataset.themeChoice); drawThemes(); });
  };
  const drawTeam = () => {
    const admin = isAdmin();
    $("#team").innerHTML = `${teamError ? `<div class="warn">${t("إدارة العمال تحتاج إلى نشر قواعد Firebase الجديدة.")}</div>` : ""}
    ${requests.map(r => `<div class="warn"><b>${t("طلب انضمام")}: <bdi>${esc(r.name)}</bdi></b><div><bdi dir="ltr">${esc(r.email)}</bdi></div><div class="row"><button data-accept="${esc(r.uid)}">${t("قبول")}</button><button class="alt" data-reject="${esc(r.uid)}">${t("رفض")}</button></div></div>`).join("")}
    ${team.map(m => `<div class="row" style="align-items:center;justify-content:space-between"><div><bdi>${esc(m.name || m.uid)}</bdi> <span class="tag">${m.role === "admin" ? t("مدير") : t("عامل")}</span>${m.email ? `<div class="muted"><bdi dir="ltr">${esc(m.email)}</bdi></div>` : ""}</div>${admin && m.role !== "admin" ? `<button class="alt" data-remove="${esc(m.uid)}">${t("إزالة")}</button>` : ""}</div>`).join("")}
    ${admin ? `<p class="muted">${t("لإضافة عامل: أرسل له رابط التطبيق، فيدخل بحسابه ويرسل طلب انضمام يظهر هنا.")}</p><div class="row"><button class="alt" id="shareApp">${t("مشاركة رابط التطبيق")}</button></div>` : ""}`;
    const on = (key, fn) => $("#team").querySelectorAll(`[data-${key}]`).forEach(b => b.onclick = () => fn(b.dataset[key]));
    on("accept", uid => {
      const r = requests.find(x => x.uid === uid);
      if (!r || !confirm(`${t("قبول")} ${r.name} (${r.email})${t("؟ سيرى كل بيانات الورشة.")}`)) return;
      const batch = writeBatch(db);
      batch.set(doc(db, "members", uid), { name: r.name, email: r.email, role: "member", addedAt: Date.now() });
      batch.delete(doc(db, "requests", uid));
      batch.commit().catch(writeError);
    });
    on("reject", uid => { if (confirm(t("رفض هذا الطلب؟"))) deleteDoc(doc(db, "requests", uid)).catch(writeError); });
    on("remove", uid => { if (confirm(t("إزالة هذا العامل؟ لن يصل إلى بيانات الورشة بعدها."))) deleteDoc(doc(db, "members", uid)).catch(writeError); });
    if ($("#shareApp")) $("#shareApp").onclick = () => {
      const url = location.origin + location.pathname;
      if (navigator.share) return navigator.share({ title: SHOP.name, url }).catch(() => {});
      navigator.clipboard.writeText(url).then(() => toast(t("تم نسخ الرابط")), () => toast(url));
    };
  };
  onData = drawTeam; drawThemes(); drawTeam();
}

/* ---------- language, keyboard shortcuts, offline app ---------- */
document.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
const picker = $("#lang");
picker.innerHTML = Object.entries(LANGS).map(([k, name]) => `<option value="${k}">${name}</option>`).join("");
picker.value = lang;
picker.onchange = () => setLang(picker.value);
document.addEventListener("keydown", e => {
  if (!me) return;
  const page = e.altKey && /^Digit([1-5])$/.exec(e.code);
  if (page) { e.preventDefault(); location.hash = ["shop", "archive", "engines", "backup", "injectors"][page[1] - 1]; return; }
  if (e.altKey && e.code === "KeyN") { e.preventDefault(); location.hash = "new"; return; }
  if ((e.ctrlKey || e.metaKey) && e.code === "KeyS") {
    const form = document.activeElement?.closest("form") || app.querySelector("form");
    if (form) { e.preventDefault(); form.requestSubmit(); }
    return;
  }
  if (e.key === "/" && !e.target.matches("input,select,textarea") && $("#q")) { e.preventDefault(); $("#q").focus(); }
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
