// Excel/CSV helpers for bulk contact import — client-side parsing with SheetJS.
import * as XLSX from "xlsx";

const PHONE_KEYS = ["phone", "phone number", "phonenumber", "number", "mobile", "msisdn", "to"];
const NAME_KEYS = ["name", "full name", "fullname", "first name"];

const norm = (s) => String(s || "").trim().toLowerCase();

/**
 * Parse an uploaded Excel/CSV file into contacts.
 * Returns { contacts: [{phone, name, vars}], columns, total, skipped }.
 * The first column that looks like a phone is used as `phone`; a name column is
 * detected; all other columns become per-contact `vars` (for {{var}} merge).
 */
export async function parseContactsFile(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  if (!rows.length) return { contacts: [], columns: [], total: 0, skipped: 0 };

  const headers = Object.keys(rows[0]);
  const phoneKey = headers.find((h) => PHONE_KEYS.includes(norm(h))) || headers[0];
  const nameKey = headers.find((h) => NAME_KEYS.includes(norm(h)));
  const varKeys = headers.filter((h) => h !== phoneKey && h !== nameKey);

  const seen = new Set();
  const contacts = [];
  let skipped = 0;
  for (const r of rows) {
    let phone = String(r[phoneKey] ?? "").replace(/[^\d+]/g, "").trim();
    if (phone && !phone.startsWith("+")) phone = `+${phone}`;
    if (!/^\+[1-9]\d{6,14}$/.test(phone) || seen.has(phone)) { skipped++; continue; }
    seen.add(phone);
    const vars = {};
    varKeys.forEach((k) => { if (r[k] !== "") vars[k] = String(r[k]); });
    contacts.push({ phone, name: nameKey ? String(r[nameKey] || "") : "", vars });
  }
  return { contacts, columns: varKeys, total: contacts.length, skipped };
}

// Download a ready-to-fill template the user can edit and re-upload.
export function downloadTemplate() {
  const rows = [
    { phone: "+14155552671", name: "Jane Cooper", city: "Delhi", offer: "20% OFF" },
    { phone: "+919812345678", name: "Ravi Kumar", city: "Mumbai", offer: "Free shipping" },
  ];
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [{ wch: 18 }, { wch: 16 }, { wch: 12 }, { wch: 14 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Contacts");
  XLSX.writeFile(wb, "textpanda-contacts-template.xlsx");
}
