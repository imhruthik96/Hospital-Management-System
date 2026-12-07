import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Activity, BedDouble, CalendarDays, HeartPulse, LayoutDashboard, Plus, Search, Stethoscope, Users } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MediCore — Hospital Management" },
      { name: "description", content: "Manage patients, doctors, appointments and beds in one place." },
      { property: "og:title", content: "MediCore — Hospital Management" },
      { property: "og:description", content: "Manage patients, doctors, appointments and beds in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Patient = { id: string; name: string; age: number; ward: string; condition: string; status: "Admitted" | "Outpatient" | "Discharged" };
type Doctor = { name: string; dept: string; available: boolean; patients: number };
type Appt = { time: string; patient: string; doctor: string; type: string };

const initialPatients: Patient[] = [
  { id: "P-1042", name: "Ananya Rao", age: 34, ward: "Cardiology", condition: "Arrhythmia", status: "Admitted" },
  { id: "P-1043", name: "Vikram Mehta", age: 61, ward: "Orthopedics", condition: "Hip fracture", status: "Admitted" },
  { id: "P-1044", name: "Sara Thomas", age: 27, ward: "General", condition: "Migraine", status: "Outpatient" },
  { id: "P-1045", name: "Rahul Iyer", age: 45, ward: "Neurology", condition: "Post-stroke care", status: "Admitted" },
  { id: "P-1046", name: "Meera Nair", age: 8, ward: "Pediatrics", condition: "Asthma", status: "Discharged" },
];
const doctors: Doctor[] = [
  { name: "Dr. Kavya Sharma", dept: "Cardiology", available: true, patients: 12 },
  { name: "Dr. Arjun Patel", dept: "Orthopedics", available: false, patients: 9 },
  { name: "Dr. Neha Gupta", dept: "Neurology", available: true, patients: 7 },
  { name: "Dr. Rohan Das", dept: "Pediatrics", available: true, patients: 15 },
];
const appts: Appt[] = [
  { time: "09:00", patient: "Sara Thomas", doctor: "Dr. Neha Gupta", type: "Consultation" },
  { time: "10:30", patient: "Ananya Rao", doctor: "Dr. Kavya Sharma", type: "ECG review" },
  { time: "12:00", patient: "Vikram Mehta", doctor: "Dr. Arjun Patel", type: "Post-op check" },
  { time: "15:15", patient: "Meera Nair", doctor: "Dr. Rohan Das", type: "Follow-up" },
];
const wards = [
  { name: "Cardiology", used: 18, total: 24 },
  { name: "Orthopedics", used: 14, total: 20 },
  { name: "Neurology", used: 9, total: 16 },
  { name: "Pediatrics", used: 11, total: 18 },
  { name: "ICU", used: 7, total: 8 },
];

const tabs = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "patients", label: "Patients", icon: Users },
  { key: "appointments", label: "Appointments", icon: CalendarDays },
  { key: "doctors", label: "Doctors", icon: Stethoscope },
  { key: "beds", label: "Beds & Wards", icon: BedDouble },
] as const;
type Tab = (typeof tabs)[number]["key"];

const statusClass: Record<Patient["status"], string> = {
  Admitted: "bg-primary/10 text-primary",
  Outpatient: "bg-accent text-accent-foreground",
  Discharged: "bg-muted text-muted-foreground",
};

function Index() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [patients, setPatients] = useState(initialPatients);
  const [q, setQ] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", age: "", ward: "General", condition: "" });

  const addPatient = () => {
    if (!form.name.trim()) return;
    setPatients((p) => [
      { id: `P-${1047 + p.length - initialPatients.length}`, name: form.name, age: Number(form.age) || 0, ward: form.ward, condition: form.condition || "—", status: "Admitted" },
      ...p,
    ]);
    setForm({ name: "", age: "", ward: "General", condition: "" });
    setShowForm(false);
  };

  const filtered = patients.filter((p) => (p.name + p.id + p.ward).toLowerCase().includes(q.toLowerCase()));
  const totalBeds = wards.reduce((a, w) => a + w.total, 0);
  const usedBeds = wards.reduce((a, w) => a + w.used, 0);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex items-center gap-2 px-6 py-6">
          <HeartPulse className="h-7 w-7 text-sidebar-primary" />
          <span className="font-display text-xl font-bold">MediCore</span>
        </div>
        <nav className="flex flex-col gap-1 px-3">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${tab === t.key ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent"}`}>
              <t.icon className="h-4 w-4" />{t.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto p-6 text-xs opacity-70">City General Hospital</div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h1 className="font-display text-2xl font-bold">{tabs.find((t) => t.key === tab)?.label}</h1>
            <p className="text-sm text-muted-foreground">Monday, 7 December 2026</p>
          </div>
          <select className="rounded-md border bg-card px-3 py-2 text-sm md:hidden" value={tab} onChange={(e) => setTab(e.target.value as Tab)}>
            {tabs.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </header>

        <div className="space-y-6 p-6">
          {tab === "dashboard" && (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat icon={Users} label="Admitted patients" value={patients.filter((p) => p.status === "Admitted").length} />
                <Stat icon={CalendarDays} label="Appointments today" value={appts.length} />
                <Stat icon={Stethoscope} label="Doctors on duty" value={doctors.filter((d) => d.available).length} />
                <Stat icon={BedDouble} label="Bed occupancy" value={`${Math.round((usedBeds / totalBeds) * 100)}%`} />
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Today's appointments"><ApptList /></Card>
                <Card title="Ward occupancy"><WardBars /></Card>
              </div>
            </>
          )}

          {tab === "patients" && (
            <Card title="Patient records" action={
              <button onClick={() => setShowForm((s) => !s)} className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                <Plus className="h-4 w-4" />Admit patient
              </button>}>
              {showForm && (
                <div className="mb-4 grid gap-3 rounded-lg bg-muted p-4 sm:grid-cols-5">
                  <input placeholder="Full name" className="rounded-md border bg-card px-3 py-2 text-sm sm:col-span-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <input placeholder="Age" type="number" className="rounded-md border bg-card px-3 py-2 text-sm" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
                  <select className="rounded-md border bg-card px-3 py-2 text-sm" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })}>
                    {["General", ...wards.map((w) => w.name)].map((w) => <option key={w}>{w}</option>)}
                  </select>
                  <input placeholder="Condition" className="rounded-md border bg-card px-3 py-2 text-sm" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} />
                  <button onClick={addPatient} className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground sm:col-span-5">Save patient</button>
                </div>
              )}
              <div className="mb-4 flex items-center gap-2 rounded-md border px-3">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input placeholder="Search by name, ID or ward" className="w-full bg-transparent py-2 text-sm outline-hidden" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-muted-foreground">
                    <tr>{["ID", "Name", "Age", "Ward", "Condition", "Status"].map((h) => <th key={h} className="pb-2 font-medium">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => (
                      <tr key={p.id} className="border-t">
                        <td className="py-3 font-mono text-xs">{p.id}</td>
                        <td className="font-medium">{p.name}</td>
                        <td>{p.age}</td><td>{p.ward}</td><td>{p.condition}</td>
                        <td><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[p.status]}`}>{p.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === "appointments" && <Card title="Schedule — today"><ApptList /></Card>}

          {tab === "doctors" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {doctors.map((d) => (
                <div key={d.name} className="rounded-xl border bg-card p-5 shadow-xs">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                    {d.name.split(" ").slice(1).map((n) => n[0]).join("")}
                  </div>
                  <div className="font-semibold">{d.name}</div>
                  <div className="text-sm text-muted-foreground">{d.dept}</div>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span>{d.patients} patients</span>
                    <span className={d.available ? "text-primary" : "text-destructive"}>{d.available ? "On duty" : "Off duty"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "beds" && <Card title={`${usedBeds} of ${totalBeds} beds occupied`}><WardBars /></Card>}
        </div>
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Activity; label: string; value: string | number }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-xs">
      <Icon className="mb-3 h-5 w-5 text-primary" />
      <div className="font-display text-3xl font-bold">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function Card({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-xs">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold">{title}</h2>{action}
      </div>
      {children}
    </section>
  );
}

function ApptList() {
  return (
    <ul className="divide-y">
      {appts.map((a) => (
        <li key={a.time} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 py-3">
          <span className="font-mono text-sm font-semibold text-primary">{a.time}</span>
          <div className="min-w-0">
            <div className="truncate font-medium">{a.patient} · {a.type}</div>
            <div className="truncate text-sm text-muted-foreground">{a.doctor}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function WardBars() {
  return (
    <div className="space-y-4">
      {wards.map((w) => {
        const pct = Math.round((w.used / w.total) * 100);
        return (
          <div key={w.name}>
            <div className="mb-1 flex justify-between text-sm"><span>{w.name}</span><span className="text-muted-foreground">{w.used}/{w.total}</span></div>
            <div className="h-2 rounded-full bg-muted">
              <div className={`h-2 rounded-full ${pct > 85 ? "bg-destructive" : "bg-primary"}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
