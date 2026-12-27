import { t, td, lang } from "./i18n.js";
import { $, esc, toast } from "./util.js";
import { VIEWS, drawViews, damageText } from "./damage.js";

/* ---------- report: engine section shows name and injection system only ---------- */
export const dmy = d => d ? d.split("-").reverse().join("/") : d;
export const ART_TITLE = t("أنظمة حقن الوقود ومضخات الضغط العالي");
export const reportRows = (v, j) => [
  [t("الزبون"), v.customerName], [t("الهاتف"), v.phone], [t("السيارة"), `${v.brand} ${v.model} ${v.year}`], [t("اللوحة"), v.plate], ["VIN", v.vin], [t("اللون"), v.color], [t("العداد (كلم)"), v.km],
  [t("المحرك"), v.engineName || t("غير مسجل")], [t("نظام الحقن"), td(v.injection) || t("غير مسجل")],
  [t("الدخول"), dmy(j.dateIn)], [t("الخروج"), dmy(j.dateOut)], [t("الحالة"), j.status === "done" ? t("منتهية") : t("قيد العمل")],
  [t("العامل المكلف"), j.worker], [t("الشكوى"), j.complaint], [t("الأعطال"), j.faults], [t("الإصلاحات"), j.repairs], [t("قطع الغيار"), j.parts], [t("الأضرار عند الاستقبال"), damageText(j.damages || [])]
].filter(r => r[1]);
// Workshop identity, as printed on its business card.
export const SHOP = { name: "ULTRA DIESEL SERVICE", phone: "0770 51 66 26", email: "info@ultradieselservice.com", web: "www.ultradieselservice.com", address: "Haouch el Gazouz, Quartier Laarousi Hamoud, Khraicia 16091, Alger", map: "https://maps.app.goo.gl/eBZHUhYCoNnkDgpu7", social: "Ultradieselservice", ar: "تشخيص وتصليح أنظمة حقن الديزل", fr: "Diagnostic et réparation des systèmes d'injection diesel" };
$("link[rel=icon]")?.remove();
document.head.append(Object.assign(document.createElement("link"), { rel: "icon", href: $("#logo").src }));
// Workshop contact details printed and sent with every customer document: label, value, link.
export const contacts = () => [
  [t("هاتف / واتساب"), SHOP.phone, "tel:+213" + SHOP.phone.replace(/\D/g, "").slice(1)],
  [t("البريد الإلكتروني"), SHOP.email, "mailto:" + SHOP.email],
  [t("الموقع الإلكتروني"), SHOP.web, "https://" + SHOP.web],
  [t("العنوان"), SHOP.address, ""],
  [t("الاتجاهات"), SHOP.map, SHOP.map]
];
export const receiptNumber = j => `${j.dateIn.replaceAll("-", "")}-${new Date(j.createdAt || 0).toTimeString().slice(0, 8).replaceAll(":", "")}`;
// The receipt records the state of the car when it arrived: no repairs or parts.
export const receiptRows = (v, j) => [[t("رقم الوصل"), receiptNumber(j)], ...reportRows(v, j).filter(r => ![t("الخروج"), t("الحالة"), t("الإصلاحات"), t("قطع الغيار")].includes(r[0]))];

export async function printDocument(title, rows, damages, receipt) {
  $("#print").innerHTML = `<img class="wm" src="${$("#logo").src}" alt=""><div class="head"><img src="${$("#logo").src}" alt=""><div><b>${SHOP.name}</b><span>${esc(SHOP.fr)}</span><br><bdi>${SHOP.ar}</bdi></div></div>
  <div class="title"><b>${title}</b></div>
  <table>${rows.map(([a, b]) => `<tr><td>${a}</td><td><bdi>${esc(b)}</bdi></td></tr>`).join("")}</table>${receipt || damages.length ? drawViews(damages) : ""}
  <div class="art"><b>${ART_TITLE}</b><img src="${$("#parts").src}" alt=""></div>
  ${receipt ? `<div class="sign"><div>${t("توقيع الزبون")}</div><div>${t("توقيع الورشة")}</div></div>` : ""}
  <div class="foot">${contacts().map(([a, b, href]) => `<div>${a}: <bdi dir="ltr">${href ? `<a href="${href}">${b}</a>` : b}</bdi></div>`).join("")}<div><bdi dir="ltr">${SHOP.social}</bdi></div></div>`;
  await Promise.all([...$("#print").querySelectorAll("img")].map(img => img.decode().catch(() => {})));
  window.print();
}
export const printReport = (v, j) => printDocument(t("تقرير السيارة"), reportRows(v, j), j.damages || [], false);
export const printReceipt = (v, j) => printDocument(t("وصل استلام سيارة"), receiptRows(v, j), j.damages || [], true);
// Keeps dates and Latin names in order inside Arabic lines (picture and WhatsApp message).
export const iso = v => /[\u0600-\u06ff]/.test(v) ? v : `\u2066${v}\u2069`;
// Local Algerian numbers get the 213 prefix. Returns "" when the number is unusable.
export function waPhone(value) {
  let p = String(value || "").replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/\D/g, "");
  if (p.startsWith("00")) p = p.slice(2); else if (p.startsWith("0")) p = "213" + p.slice(1); else if (/^[567]\d{8}$/.test(p)) p = "213" + p;
  return p.length >= 11 && p.length <= 15 ? p : "";
}
export const reportIntro = j => j.status === "done" ? `${t("هذا تقرير سيارتكم بعد انتهاء الأشغال")}:` : `${t("لقد استلمنا سيارتكم في الورشة، وهذا تقرير الاستلام")}:`;
export const SECTIONS = [
  [`🚗 *${t("بيانات السيارة")}*`, [t("السيارة"), t("اللوحة"), "VIN", t("اللون"), t("العداد (كلم)")]],
  [`⚙️ *${t("المحرك ونظام الحقن")}*`, [t("المحرك"), t("نظام الحقن")]],
  [`📋 *${t("تفاصيل الزيارة")}*`, [t("الدخول"), t("الخروج"), t("الحالة"), t("العامل المكلف"), t("الشكوى"), t("الأعطال"), t("الإصلاحات"), t("قطع الغيار")]]
];
export function reportText(v, j) {
  const rows = reportRows(v, j), line = "━━━━━━━━━━━━";
  const sections = SECTIONS.map(([title, names]) => [title, ...rows.filter(r => names.includes(r[0])).map(([a, b]) => `▪️ *${a}:* ${iso(b)}`)].join("\n"));
  return [
    `🔧 *${SHOP.name}*\n_${SHOP.ar}_`,
    `${t("السلام عليكم")} ${v.customerName}${t("،")}\n${reportIntro(j)}`,
    ...sections,
    `⚠️ *${t("الخدوش والضربات عند الاستلام")}*\n${damageText(j.damages || []) || t("لم تسجل أضرار")}`,
    `🤝 ${t("شكرا لثقتكم.")}`,
    // Each value sits alone on its line, with no hidden characters after it, so WhatsApp turns it into a working link.
    `📞 *${t("للتواصل مع الورشة")}:*\n${contacts().map(([a, b]) => `${a}:\n‎${b}`).join("\n")}`
  ].join(`\n${line}\n`);
}
// WhatsApp opens with the message ready; the user presses send.
export function whatsapp(v, j) {
  const url = `https://wa.me/${waPhone(v.phone)}?text=${encodeURIComponent(reportText(v, j))}`;
  if (!window.open(url, "_blank")) location.href = url;
}

// A wa.me link cannot carry a picture, so the report with the car diagram is shared as an image.
export async function documentImage(title, rows, damages, receipt) {
  const W = 1000, pad = 40, labelW = 270, canvas = document.createElement("canvas"), c = canvas.getContext("2d");
  const font = (size, weight = "") => `${weight} ${size}px system-ui, "Noto Sans Arabic", sans-serif`;
  const load = async src => { const img = new Image(); img.src = src; await img.decode(); return img; };
  c.font = font(25);
  const wrap = (text, width) => String(text).split("\n").flatMap(line => {
    const out = [""];
    for (const word of line.split(" ")) {
      const next = out.at(-1) ? out.at(-1) + " " + word : word;
      if (c.measureText(next).width > width && out.at(-1)) out.push(word); else out[out.length - 1] = next;
    }
    return out;
  });
  const rtl = lang === "ar", at = x => rtl ? x : W - x, side = rtl ? "right" : "left";
  const table = rows.filter(r => receipt || r[0] !== t("الهاتف")).map(([a, b]) => {
    const lines = wrap(b, W - 2 * pad - labelW - 30);
    c.font = font(24, "bold"); const names = wrap(a, labelW - 30); c.font = font(25);
    return { a, names, lines, h: Math.max(lines.length, names.length) * 34 + 18 };
  });
  const box = document.createElement("div"); box.innerHTML = drawViews(damages);
  const pictures = await Promise.all([...box.querySelectorAll("svg")].map(async (svg, i) => {
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg"); svg.setAttribute("width", "400"); svg.setAttribute("height", "218");
    return [VIEWS[i][1], await load("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg)))];
  }));
  const logo = $("#logo"); await logo.decode();
  const art = $("#parts"); await art.decode();
  const artW = 620, artH = Math.round(artW * art.naturalHeight / art.naturalWidth);
  const tableTop = 290, viewsTop = tableTop + table.reduce((n, r) => n + r.h, 0) + 25;
  const artTop = viewsTop + 2 * 270 + 10, signTop = artTop + artH + 60;
  const footer = signTop + (receipt ? 140 : 0), footerH = 50 + contacts().length * 38;
  canvas.width = W; canvas.height = footer + footerH;
  const fill = (color, x, y, w, h, r = 0) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const write = (text, x, y, size, color = "#111", align = "right", weight = "", direction = lang === "ar" ? "rtl" : "ltr") => {
    c.font = font(size, weight); c.fillStyle = color; c.textAlign = align; c.direction = direction; c.fillText(text, x, y, W - 2 * pad);
  };
  fill("#fff", 0, 0, W, canvas.height);
  // Company logo behind the details.
  c.globalAlpha = .08; c.drawImage(logo, (W - 620) / 2, (tableTop + artTop - 620) / 2, 620, 620); c.globalAlpha = 1;

  const band = c.createLinearGradient(0, 0, W, 180); band.addColorStop(0, "#000"); band.addColorStop(1, "#8c0000");
  fill(band, 0, 0, W, 180); fill("#e10600", 0, 180, W, 7);
  c.drawImage(logo, pad, 30, 120, 120);
  write(SHOP.name, pad + 145, 72, 42, "#fff", "left", "bold", "ltr");
  write(SHOP.fr, pad + 145, 111, 23, "#fff", "left", "", "ltr");
  write(SHOP.ar, pad + 145, 148, 24, "#ffd6d6", "left");

  c.font = font(32, "bold");
  const pill = c.measureText(title).width + 90;
  fill("#c40000", (W - pill) / 2, 210, pill, 58, 29);
  write(title, W / 2, 250, 32, "#fff", "center", "bold");

  let y = tableTop;
  table.forEach((r, i) => {
    if (i % 2 === 0) fill("rgba(0,0,0,.035)", pad, y, W - 2 * pad, r.h);
    fill("rgba(217,32,39,.10)", rtl ? W - pad - labelW : pad, y, labelW, r.h);
    fill("#d8d8d8", pad, y + r.h - 1, W - 2 * pad, 1);
    r.names.forEach((text, k) => write(text, at(W - pad - 15), y + 35 + k * 34, 24, "#7a0000", side, "bold"));
    r.lines.forEach((text, k) => write(iso(text), at(W - pad - labelW - 15), y + 35 + k * 34, 25, "#111", side));
    y += r.h;
  });

  pictures.forEach(([name, img], i) => {
    const x = i % 2 ? pad : W - pad - 450, top = viewsTop + Math.floor(i / 2) * 270;
    fill("rgba(0,0,0,.045)", x, top, 450, 260, 16);
    write(name, x + 225, top + 30, 23, "#222", "center");
    c.drawImage(img, x + 25, top + 38, 400, 218);
  });

  write(ART_TITLE, W / 2, artTop + 28, 26, "#a30000", "center", "bold");
  c.drawImage(art, (W - artW) / 2, artTop + 40, artW, artH);

  if (receipt) {
    [[t("توقيع الزبون"), W - pad - 200], [t("توقيع الورشة"), pad + 200]].forEach(([label, x]) => {
      write(label, x, signTop + 30, 26, "#111", "center", "bold"); fill("#444", x - 180, signTop + 110, 360, 2);
    });
  }

  fill("#141414", 0, footer, W, footerH); fill("#e10600", 0, footer, W, 6);
  contacts().forEach(([a, b], i) => write(`${a}: ${iso(b)}`, W / 2, footer + 50 + i * 38, 23, "#fff", "center"));
  return new Promise(done => canvas.toBlob(done, "image/jpeg", .9));
}
export async function shareDocument(name, ...args) {
  try {
    const file = new File([await documentImage(...args)], `${name}.jpg`, { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] });
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    toast(t("حفظت الصورة في التنزيلات. أرسلها من الواتساب."));
  } catch (e) { if (e.name !== "AbortError") toast(`${t("تعذرت مشاركة الصورة")}: ` + e.message); }
}
export const shareImage = (v, j) => shareDocument(`report-${j.dateIn}`, t("تقرير السيارة"), reportRows(v, j), j.damages || [], false);
export const shareReceipt = (v, j) => shareDocument(`receipt-${receiptNumber(j)}`, t("وصل استلام سيارة"), receiptRows(v, j), j.damages || [], true);

