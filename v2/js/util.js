export const $ = (s, r = document) => r.querySelector(s);
export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Ignores case, spaces, dashes, French accents and Arabic hamza or vowel marks.
export const norm = v => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f]/g, "").toLowerCase().replace(/[\s\-_.\/]/g, "");
export const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
export function toast(msg) { const t = $("#toast"); t.textContent = msg; t.style.display = "block"; clearTimeout(t.h); t.h = setTimeout(() => t.style.display = "none", 5000); }
export const field = (name, label, value = "", attrs = "") => `<div><label>${label}</label><input name="${name}" value="${esc(value)}" ${attrs}></div>`;
export const area = (name, label, value = "") => `<label>${label}</label><textarea name="${name}">${esc(value)}</textarea>`;
export const values = form => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));

