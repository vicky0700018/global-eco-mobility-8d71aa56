import { describe, expect, it } from "vitest";
import { salePrice, shippingFor } from "@/lib/pricing";

describe("demo shipping charges", () => {
  it("charges by order value band", () => {
    expect(shippingFor(0)).toBe(0);
    expect(shippingFor(9999)).toBe(250);
    expect(shippingFor(10000)).toBe(750);
    expect(shippingFor(99999)).toBe(750);
    expect(shippingFor(100000)).toBe(2500);
  });
});
describe("sale price", () => {
  it("uses the discount price only when it is lower than the price", () => {
    expect(salePrice({ price: 1000, discountPrice: 800 })).toBe(800);
    expect(salePrice({ price: 1000, discountPrice: null })).toBe(1000);
    expect(salePrice({ price: 1000, discountPrice: 1200 })).toBe(1000);
  });
});
