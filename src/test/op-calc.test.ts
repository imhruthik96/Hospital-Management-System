import { describe, expect, it } from "vitest";
import { computeDerived } from "../lib/op-calc";

describe("bill calculation", () => {
  it("applies percentage discount and subtracts paid amount", () => {
    const r = computeDerived({ fee: "500", discountType: "Percentage", discountPct: "10", paidAmount: "200" });
    expect(r["netAmount"]).toBe("450.00");
    expect(r["dueAmount"]).toBe("250.00");
  });
  it("ignores discount when No Discount", () => {
    expect(computeDerived({ fee: "300", discountType: "No Discount", discountPct: "50", paidAmount: "0" })["netAmount"]).toBe("300.00");
  });
  it("due collection balance is due minus paid", () => {
    expect(computeDerived({ partyType: "Patient", dueAmount: "400", paidAmount: "150" })["balanceAmount"]).toBe("250.00");
  });
});
