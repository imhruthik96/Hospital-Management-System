const n = (v: string | undefined) => Number(v) || 0;

/** Derived values: discount, net and due from fee and payment; balance for due collection; age from DOB. */
export function computeDerived(v: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  if ("fee" in v) {
    const fee = n(v["fee"]);
    const type = v["discountType"] ?? "No Discount";
    const disc = type === "Percentage" ? (fee * n(v["discountPct"])) / 100 : type === "Flat Amount" ? n(v["discountPct"]) : 0;
    const net = Math.max(0, fee - disc);
    out["discountAmt"] = disc.toFixed(2);
    out["netAmount"] = net.toFixed(2);
    out["dueAmount"] = Math.max(0, net - n(v["paidAmount"])).toFixed(2);
  }
  if ("partyType" in v) out["balanceAmount"] = Math.max(0, n(v["dueAmount"]) - n(v["paidAmount"])).toFixed(2);
  if (v["dob"] && "age" in v) {
    const d = new Date(v["dob"]);
    const now = new Date();
    if (!Number.isNaN(d.getTime()) && d <= now) {
      let y = now.getFullYear() - d.getFullYear();
      let m = now.getMonth() - d.getMonth();
      let days = now.getDate() - d.getDate();
      if (days < 0) { m -= 1; days += 30; }
      if (m < 0) { y -= 1; m += 12; }
      out["age"] = `${y}/${m}/${days}`;
    }
  }
  return out;
}
