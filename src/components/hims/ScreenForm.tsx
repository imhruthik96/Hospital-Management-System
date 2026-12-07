import { useMemo, useState } from "react";
import { Ban, Pencil, Printer, Save, Search, Trash2 } from "lucide-react";
import { allFields, type Field, type Screen } from "@/lib/op-screens";
import { computeDerived } from "@/lib/op-calc";
import { deleteRecord, findPatients, nextNumber, saveRecord, useRecords, type OpRecord } from "@/lib/op-store";

const defaults = (s: Screen) => Object.fromEntries(allFields(s).map((f) => [f.key, f.default ?? ""]));
const inputCls = "w-full rounded-sm border border-input bg-card px-2 py-1 text-xs outline-hidden focus:border-ring focus:ring-1 focus:ring-ring";

export function ScreenForm({ screen }: { screen: Screen }) {
  const [values, setValues] = useState<Record<string, string>>(() => defaults(screen));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showList, setShowList] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const records = useRecords(screen.slug);

  const merged = useMemo(() => ({ ...values, ...computeDerived(values) }), [values]);
  const set = (k: string, v: string) => setValues((p) => ({ ...p, [k]: v }));
  const reset = () => { setValues(defaults(screen)); setEditingId(null); setMsg(null); };

  const fillPatient = (p: OpRecord) => {
    const name = [p["title"], p["firstName"], p["middleName"], p["lastName"]].filter(Boolean).join(" ");
    setValues((v) => ({
      ...v, search: `${name} | ${p["mrNo"] ?? ""} | ${p["mobile"] ?? ""}`,
      title: p["title"] ?? "Mr", firstName: p["firstName"] ?? "", middleName: p["middleName"] ?? "", lastName: p["lastName"] ?? "",
      patientName: name, mrNo: p["mrNo"] ?? "", mobile: p["mobile"] ?? "", gender: p["gender"] ?? "", address: p["address"] ?? "",
      age: p["age"] ?? "", dob: p["dob"] ?? "", partyName: name,
      dueAmount: v["dueAmount"] || p["dueAmount"] || "", netAmount: "fee" in v ? v["netAmount"] ?? "" : p["netAmount"] ?? "",
    }));
  };

  const onSave = () => {
    const filled = allFields(screen).some((f) => f.type !== "readonly" && merged[f.key] && merged[f.key] !== (f.default ?? ""));
    if (!filled) { setMsg({ ok: false, text: "Please fill in the details before saving." }); return; }
    if (screen.slug === "registration" && !merged["firstName"]?.trim()) { setMsg({ ok: false, text: "First Name is required." }); return; }
    const data = { ...merged };
    if (!editingId) {
      if (screen.slug === "registration") data["mrNo"] = nextNumber("MR");
      if (screen.slug === "consultation") { data["opNo"] = nextNumber("OP"); data["visitNo"] = "1"; }
      if (screen.slug === "procedure") data["billNo"] = nextNumber("PB");
    }
    const rec = saveRecord(screen.slug, data, editingId ?? undefined);
    setValues(defaults(screen)); setEditingId(null);
    setMsg({ ok: true, text: `Saved successfully${rec["mrNo"] ? ` — MR No ${rec["mrNo"]}` : rec["opNo"] ? ` — OP No ${rec["opNo"]}` : rec["billNo"] ? ` — Bill No ${rec["billNo"]}` : ""}.` });
  };
  const onEdit = () => {
    const r = records.find((x) => x._id === selected);
    if (!r) { setShowList(true); setMsg({ ok: false, text: "Select a record from the list to edit." }); return; }
    setValues({ ...defaults(screen), ...r }); setEditingId(r._id); setShowList(false); setMsg(null);
  };
  const onDelete = () => {
    const id = editingId ?? selected;
    if (!id) { setShowList(true); setMsg({ ok: false, text: "Select a record from the list to delete." }); return; }
    deleteRecord(screen.slug, id); reset(); setSelected(null); setMsg({ ok: true, text: "Record deleted." });
  };

  const tools = [
    { label: "Save", icon: Save, on: onSave, cls: "text-primary-foreground" },
    { label: "Edit", icon: Pencil, on: onEdit, cls: "text-warning" },
    { label: "Print", icon: Printer, on: () => window.print(), cls: "text-primary-foreground" },
    { label: "Search", icon: Search, on: () => setShowList((s) => !s), cls: "text-primary-foreground" },
    { label: "Delete", icon: Trash2, on: onDelete, cls: "text-primary-foreground" },
    { label: "Cancel", icon: Ban, on: reset, cls: "text-destructive-bright" },
  ];

  return (
    <section className="overflow-hidden rounded-t-md border">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-primary px-4 py-2">
        <h2 className="font-display text-lg text-primary-foreground">{screen.title}{editingId && <span className="ml-2 text-xs opacity-80">(editing)</span>}</h2>
        <div className="flex gap-1">
          {tools.map((t) => (
            <button key={t.label} type="button" onClick={t.on} className="flex w-12 flex-col items-center rounded-sm py-1 text-[10px] text-primary-foreground hover:bg-primary-foreground/15">
              <t.icon className={`h-5 w-5 ${t.cls}`} />{t.label}
            </button>
          ))}
        </div>
      </div>

      {msg && <div role="status" className={`px-4 py-2 text-xs font-medium ${msg.ok ? "bg-success/15 text-success" : "bg-destructive/10 text-destructive"}`}>{msg.text}</div>}

      {showList && (
        <div className="border-b bg-muted/40 p-3">
          <div className="mb-2 text-xs font-semibold">Saved records ({records.length}) — click one, then Edit or Delete</div>
          {records.length === 0 ? <p className="text-xs text-muted-foreground">No records saved yet.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="bg-muted text-left">{screen.listCols.map((c) => <th key={c} className="px-2 py-1 font-medium">{labelOf(screen, c)}</th>)}<th className="px-2 py-1 font-medium">Saved</th></tr></thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r._id} onClick={() => setSelected(r._id)} className={`cursor-pointer border-t ${selected === r._id ? "bg-accent" : "hover:bg-accent/50"}`}>
                      {screen.listCols.map((c) => <td key={c} className="px-2 py-1">{r[c] || "—"}</td>)}
                      <td className="px-2 py-1 text-muted-foreground">{r._savedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 p-3">
        {screen.sections.map((sec, i) => (
          <div key={i}>
            {sec.title && <div className="mb-1 text-xs font-semibold text-primary underline">{sec.title}</div>}
            <div className="grid border-t md:grid-cols-2">
              {sec.fields.filter((f) => !f.when || f.when.in.includes(merged[f.when.key] ?? "")).map((f, j) => (
                <div key={f.key} className={`grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-center gap-2 border-b px-2 py-1.5 ${Math.floor(j / 2) % 2 ? "bg-muted/60" : ""}`}>
                  <label htmlFor={`f-${f.key}`} className="text-xs text-foreground/80">{f.label} :</label>
                  <FieldInput f={f} value={merged[f.key] ?? ""} onChange={(v) => set(f.key, v)} onPick={fillPatient} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function labelOf(s: Screen, key: string) {
  return allFields(s).find((f) => f.key === key)?.label ?? (key === "mrNo" ? "MR No" : key === "billNo" ? "Bill No" : key);
}

function FieldInput({ f, value, onChange, onPick }: { f: Field; value: string; onChange: (v: string) => void; onPick: (p: OpRecord) => void }) {
  const id = `f-${f.key}`;
  const [open, setOpen] = useState(false);
  switch (f.type) {
    case "select":
      return <select id={id} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}><option value="">Select</option>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>;
    case "radio":
      return <div className="flex gap-4 text-xs">{f.options?.map((o) => <label key={o} className="flex items-center gap-1"><input type="radio" name={id} checked={value === o} onChange={() => onChange(o)} />{o}</label>)}</div>;
    case "checkbox":
      return <input id={id} type="checkbox" className="h-4 w-4 justify-self-start" checked={value === "Yes"} onChange={(e) => onChange(e.target.checked ? "Yes" : "No")} />;
    case "textarea":
      return <textarea id={id} rows={2} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />;
    case "readonly":
      return <input id={id} readOnly className={`${inputCls} bg-muted`} value={value} />;
    case "file":
      return <input id={id} type="file" accept="image/*" className="text-xs" />;
    case "patient": {
      const matches = open ? findPatients(value) : [];
      return (
        <div className="relative">
          <input id={id} className={inputCls} placeholder="Type name, MR no or mobile" value={value} autoComplete="off"
            onChange={(e) => { onChange(e.target.value); setOpen(true); }} onBlur={() => setTimeout(() => setOpen(false), 150)} />
          {open && value.trim() && (
            <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-sm border bg-popover text-xs shadow-md">
              {matches.length === 0 ? <li className="px-2 py-1.5 text-muted-foreground">No registered patient found</li> : matches.map((p) => (
                <li key={p._id}><button type="button" className="w-full px-2 py-1.5 text-left hover:bg-accent" onMouseDown={() => { onPick(p); setOpen(false); }}>
                  {p["firstName"]} {p["lastName"]} · {p["mrNo"]} · {p["mobile"]}
                </button></li>
              ))}
            </ul>
          )}
        </div>
      );
    }
    default:
      return <input id={id} type={f.type ?? "text"} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />;
  }
}
