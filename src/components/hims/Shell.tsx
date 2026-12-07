import { Link } from "@tanstack/react-router";
import { Home, KeyRound, LogOut, Search } from "lucide-react";
import type { ReactNode } from "react";
import { screens } from "@/lib/op-screens";

const modules = ["App Mgmt", "Out Patient", "Soft Lab", "In Patient", "Pharmacy", "Insurance", "Direct Pharmacy", "Accounting", "Nursing Station", "Reports", "Store Management", "Radiology", "Communication", "Doctor's Module"];

export function Shell({ children }: { children: ReactNode }) {
  const now = new Date();
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1280px] border-x bg-card">
        <header className="hims-texture flex items-center justify-between gap-4 px-6 py-5">
          <div className="h-16 w-28 shrink-0 rounded-sm border bg-card/60" aria-hidden />
          <h1 className="min-w-0 flex-1 text-center font-display text-xl font-bold tracking-wide text-primary sm:text-3xl">GOUTHAMI MULTI SPECIALITY HOSPITAL</h1>
          <div className="shrink-0 font-display text-3xl font-black text-primary">M<span className="text-foreground/70">HIMS</span></div>
        </header>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 bg-toolbar px-4 py-2 text-xs text-toolbar-foreground">
          <Link to="/" className="flex items-center gap-1 hover:underline"><Home className="h-4 w-4" />Home</Link>
          <span>User ID : ADMIN</span>
          <span>Date : {now.toLocaleDateString("en-GB")}</span>
          <span className="mr-auto">Login Time : {now.toLocaleTimeString("en-GB")}</span>
          <span className="flex items-center gap-1"><Search className="h-4 w-4" />Patient Search</span>
          <span className="flex items-center gap-1"><KeyRound className="h-4 w-4" />Change Password</span>
          <span className="flex items-center gap-1"><LogOut className="h-4 w-4 text-destructive" />Logout</span>
        </div>
        <nav className="flex flex-wrap border-b bg-muted text-[11px]">
          {modules.map((m) => (
            <span key={m} className={`border-r px-3 py-2 ${m === "Out Patient" ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground"}`}>{m}</span>
          ))}
        </nav>
        <div className="flex flex-col gap-3 p-3 md:flex-row">
          <aside className="shrink-0 md:w-56">
            <div className="rounded-t-md bg-primary py-3 text-center font-display text-lg text-primary-foreground">Out-Patient</div>
            <ul className="divide-y border">
              {screens.map((s) => (
                <li key={s.slug}>
                  <Link to="/op/$screen" params={{ screen: s.slug }}
                    className="block bg-muted/50 px-3 py-2 text-center text-xs hover:bg-accent"
                    activeProps={{ className: "!bg-accent font-semibold text-accent-foreground" }}>
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
          <main className="min-w-0 flex-1">{children}</main>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted px-6 py-3 text-xs text-muted-foreground">
          <span>For Customer Support · Call - 040 4444 1122 · support@medineedsolutions.com</span>
          <span>Copyright 2011 Medineed Solutions all rights Reserved</span>
        </footer>
      </div>
    </div>
  );
}
