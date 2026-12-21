import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMoney, parseAmount } from "../lib/money.ts";

test("parses amounts into minor units", () => {
  assert.equal(parseAmount("10,000"), 1_000_000);
  assert.equal(parseAmount(" 0.29 "), 29);
  assert.equal(parseAmount("19.8"), 1980);
});

test("rejects invalid or non-positive amounts", () => {
  for (const input of ["", "0", "-5", "1.234", "abc", "1e5", "9999999999"]) {
    assert.equal(parseAmount(input), null, input);
  }
});

test("formats money with its symbol", () => {
  assert.equal(formatMoney(2_587_000, "RMB"), "25,870 ¥");
  assert.equal(formatMoney(75_050, "BDT"), "750.5 ৳");
});
