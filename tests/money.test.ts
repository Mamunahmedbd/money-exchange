import assert from "node:assert/strict";
import { test } from "node:test";
import { createFormatters } from "../lib/format.ts";
import { parseAmount, parseRate } from "../lib/money.ts";

test("parses amounts into minor units", () => {
  assert.equal(parseAmount("10,000"), 1_000_000);
  assert.equal(parseAmount(" 0.29 "), 29);
  assert.equal(parseAmount("19.8"), 1980);
});

test("accepts Bengali digits", () => {
  assert.equal(parseAmount("১০,০০০"), 1_000_000);
  assert.equal(parseAmount("১২.৫"), 1250);
  assert.equal(parseRate("১৯.৮০"), 19.8);
});

test("rejects invalid or non-positive amounts", () => {
  for (const input of ["", "0", "-5", "1.234", "abc", "1e5", "9999999999"]) {
    assert.equal(parseAmount(input), null, input);
  }
});

test("rejects invalid rates", () => {
  for (const input of ["", "0", "-1", "1.23456", "20000", "x"]) {
    assert.equal(parseRate(input), null, input);
  }
});

test("formats money in English", () => {
  const en = createFormatters("en", "Asia/Dhaka");
  assert.equal(en.money(2_587_000, "RMB"), "25,870 ¥");
  assert.equal(en.money(75_050, "BDT"), "750.5 ৳");
  assert.equal(en.rate(19.8), "19.80");
});

test("formats numbers and dates in Bengali", () => {
  const bn = createFormatters("bn", "Asia/Dhaka");
  assert.equal(bn.money(2_587_000, "RMB"), "২৫,৮৭০ ¥");
  assert.equal(bn.rate(19.8), "১৯.৮০");
  assert.equal(bn.integer(12), "১২");
  assert.match(bn.day("2026-12-20"), /২০ ডিসেম্বর, ২০২৬/);
});

test("formats a business date without shifting the day", () => {
  assert.equal(createFormatters("en", "Pacific/Kiritimati").day("2026-12-20"), "Dec 20, 2026");
});
