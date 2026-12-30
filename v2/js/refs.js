// Injector references the workshop imports from its own file. Kept on this device only:
// nothing here is in the public code, and the shared database is not touched.
import { t } from "./i18n.js";
import { $, esc, norm, toast } from "./util.js";
import { CARS } from "./cars.js";

const KEY = "uds_refs";
let cache;
function refs() {
  if (!cache) try { cache = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cache = []; }
  return cache;
}
const ltr = x => `<bdi dir="ltr">${esc(x)}</bdi>`;
const key = x => norm(x).replace(/[^a-z0-9]/g, "");

export function findRefs(value) {
  const wanted = String(value || "").split(/[,;/\n]+/).map(key).filter(Boolean);
  return refs().filter(r => wanted.includes(key(r.num)));
}
export function refDetails(r) {
  const rows = [[t("المحرك"), r.eng], [t("السعة"), r.cap], [t("الضغط (bar)"), r.bar], [t("رأس الرش"), r.nozzle], [t("صمام التحكم"), r.valve], ["OEM", r.oem]].filter(x => x[1]);
  const washer = r.washer ? `<div>${t("حلقة النحاس")}: ${ltr(r.washer + " mm")}${r.defaultWasher ? ` <b class="late">${t("افتراضية، قِس قبل التركيب")}</b>` : ""}</div>` : "";
  const review = r.review ? `<div><b class="late">${t("تحتاج مراجعة")}:</b> <bdi>${esc(r.review)}</bdi></div>` : "";
  return review + rows.map(([a, b]) => `<div>${a}: ${ltr(b)}</div>`).join("") + washer
    + (r.vehicles?.length ? `<div class="muted">${r.vehicles.map(ltr).join("، ")}</div>` : "")
    + (/^https:\/\//.test(r.url) ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${t("المصدر")} ↗</a>` : "");
}

export function injectorsPage(app) {
  app.innerHTML = `<div class="card"><h2>${t("مرجع الحاقنات")} (<span id="total">${refs().length}</span>)</h2>
    <p class="muted">${t("تبقى هذه البيانات على هذا الجهاز فقط. استوردها على كل جهاز تريد استعمالها فيه.")}</p>
    <label class="btn" style="display:inline-block">${t("استيراد ملف المراجع")}<input type="file" id="file" accept=".json,application/json" hidden></label></div>
    <input id="q" placeholder="${t("ابحث برقم الحاقن أو المحرك أو الفوهة أو السيارة")}"><div id="results" style="margin-top:12px"></div>`;
  const draw = () => {
    const q = norm($("#q").value);
    const found = refs().filter(r => !q || [r.num, r.maker, r.eng, r.nozzle, r.valve, r.oem, ...(r.vehicles || [])].some(x => norm(x).includes(q)));
    $("#total").textContent = refs().length;
    $("#results").innerHTML = found.map(r => `<div class="card"><h3>${ltr(r.num)} <small class="muted">${esc(r.maker)}</small></h3>${refDetails(r)}</div>`).join("")
      || `<div class="card muted">${refs().length ? t("لا توجد نتائج") : t("لم تستورد أي مراجع بعد")}</div>`;
  };
  $("#q").oninput = draw;
  $("#file").onchange = async e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (d.type !== "uds-refs" || !Array.isArray(d.records) || !d.records.every(r => r && r.num)) throw new Error("format");
      const merged = new Map([...refs(), ...d.records].map(r => [key(r.num), r]));
      localStorage.setItem(KEY, JSON.stringify([...merged.values()]));
      cache = null; draw(); toast(`${t("تم الاستيراد")}: ${d.records.length}`);
    } catch { toast(t("الملف غير صالح")); }
  };
  draw();
}

// References that match an engine search. Shown under the engines, never merged into their records.
export function relatedRefs(typed, brandChip) {
  const brandOf = word => Object.entries(CARS).find(([name, [alias]]) => [name, ...alias.split("|")].some(x => x && norm(x) === word))?.[0];
  const words = [...String(typed || "").split(/\s+/), brandChip].map(norm).filter(Boolean).map(w => norm(brandOf(w) || w));
  if (!words.length) return "";
  if (!refs().length) return `<div class="card muted"><a href="#injectors">${t("استورد ملف المراجع لتظهر الحاقنات المرتبطة")}</a></div>`;
  const found = refs().filter(r => { const text = norm([r.num, r.maker, r.eng, r.nozzle, r.valve, r.oem, ...(r.vehicles || [])].join(" ")); return words.every(w => text.includes(w)); });
  if (!found.length) return "";
  const label = [String(typed || "").trim(), brandChip].filter(Boolean)[0];
  return `<h2>${t("حاقنات مرتبطة بـ")} <bdi>${esc(label)}</bdi> (${found.length})</h2><p class="muted">${t("من ملف المراجع، غير مؤكدة. تحقق من الرقم المكتوب على القطعة.")}</p>`
    + found.map(r => `<details class="card"><summary><b>${ltr(r.num)}</b> <span class="muted">${esc(r.maker)} · ${ltr(r.eng)}</span></summary>${refDetails(r)}</details>`).join("");
}
