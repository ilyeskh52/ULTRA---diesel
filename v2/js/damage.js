import { t } from "./i18n.js";
import { esc } from "./util.js";

/* ---------- damage diagram (4 sides) ---------- */
export const SIDE_BODY = '<path d="M15 80 Q15 62 45 58 L75 33 Q80 28 95 28 L150 28 Q162 28 172 38 L194 58 Q215 62 215 78 L215 88 L15 88Z"/><path d="M82 35 L62 56 L112 56 L112 35Z M120 35 L120 56 L180 56 L160 37Z" fill="#ccc"/><circle cx="57" cy="90" r="17" fill="#555"/><circle cx="173" cy="90" r="17" fill="#555"/>';
export const END_BODY = rear => `<path d="M55 100 L55 65 L75 30 Q80 24 90 24 L140 24 Q150 24 155 30 L175 65 L175 100Z"/><path d="M80 33 L68 60 L162 60 L150 33Z" fill="#ccc"/><rect x="62" y="100" width="22" height="14" fill="#555"/><rect x="146" y="100" width="22" height="14" fill="#555"/><g fill="${rear ? "#d66" : "#fff"}"><rect x="62" y="70" width="24" height="12"/><rect x="144" y="70" width="24" height="12"/></g>${rear ? '<rect x="95" y="76" width="40" height="12" fill="#fff"/>' : '<path d="M95 74H135 M95 80H135 M95 86H135"/>'}`;
export const VIEWS = [
  ["left", t("الجانب الأيسر"), SIDE_BODY],
  ["right", t("الجانب الأيمن"), `<g transform="translate(230 0) scale(-1 1)">${SIDE_BODY}</g>`],
  ["front", t("الأمام"), END_BODY(false)],
  ["rear", t("الخلف"), END_BODY(true)]
];
export const KINDS = { scratch: [t("خدش"), "#e68a00"], dent: [t("ضربة"), "#d00000"] };

export function drawViews(damages) {
  return `<div class="views">${VIEWS.map(([key, title, body]) => `<figure>${title}<svg viewBox="0 0 230 125" data-view="${key}"><g fill="#fff" stroke="#222" stroke-width="2">${body}</g>${
    damages.map((d, i) => d.view !== key ? "" : `<circle cx="${+d.x}" cy="${+d.y}" r="9" fill="${KINDS[d.kind]?.[1] || "#d00000"}"/><text x="${+d.x}" y="${+d.y + 4}" font-size="11" text-anchor="middle" fill="#fff">${i + 1}</text>`).join("")}</svg></figure>`).join("")}</div>`;
}
export const damageText = d => d.map((x, i) => `${i + 1}. ${KINDS[x.kind]?.[0] || ""} - ${VIEWS.find(v => v[0] === x.view)?.[1] || ""}${x.note ? ": " + x.note : ""}`).join("\n");

export function damageEditor(box, damages) {
  let kind = "scratch";
  const draw = () => {
    box.innerHTML = `<div class="muted">${t("اختر النوع ثم المس مكان الضرر على المجسم.")}</div><div class="row">${Object.entries(KINDS).map(([k, [t]]) => `<button type="button" data-kind="${k}" class="${k === kind ? "on" : "alt"}">${t}</button>`).join("")}</div><div style="height:8px"></div>${drawViews(damages)}
    ${damages.map((d, i) => `<div class="row" style="align-items:center"><span>${i + 1}. ${KINDS[d.kind]?.[0]}</span><input data-note="${i}" value="${esc(d.note)}" placeholder="${t("ملاحظة")}" style="flex:1;width:auto"><button type="button" class="alt" data-del="${i}">✕</button></div>`).join("")}`;
    box.querySelectorAll("[data-kind]").forEach(b => b.onclick = () => { kind = b.dataset.kind; draw(); });
    box.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { damages.splice(+b.dataset.del, 1); draw(); });
    box.querySelectorAll("[data-note]").forEach(i => i.oninput = () => damages[+i.dataset.note].note = i.value);
    box.querySelectorAll("svg").forEach(svg => svg.onclick = e => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      damages.push({ view: svg.dataset.view, x: Math.round(p.x), y: Math.round(p.y), kind, note: "" }); draw();
    });
  };
  draw();
}

