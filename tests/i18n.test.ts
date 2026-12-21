import assert from "node:assert/strict";
import { test } from "node:test";
import bn from "../messages/bn.json" with { type: "json" };
import en from "../messages/en.json" with { type: "json" };

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>((out, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return Object.assign(out, typeof value === "string" ? { [path]: value } : flatten(value, path));
  }, {});
}

const english = flatten(en);
const bengali = flatten(bn);

/** Top-level ICU arguments of a message, ignoring the text inside select branches. */
function placeholders(message: string) {
  const names: string[] = [];
  let depth = 0;
  let name = "";
  let reading = false;
  for (const char of message) {
    if (char === "{") {
      if (depth++ === 0) [name, reading] = ["", true];
    } else if (char === "}") {
      depth--;
      if (reading) names.push(name.trim());
      reading = false;
    } else if (char === "," && depth === 1) {
      names.push(name.trim());
      reading = false;
    } else if (reading) {
      name += char;
    }
  }
  return [...new Set(names)].sort();
}

test("both languages define exactly the same keys", () => {
  assert.deepEqual(Object.keys(bengali).sort(), Object.keys(english).sort());
});

test("no translation is empty", () => {
  for (const [key, value] of Object.entries(bengali)) assert.ok(value.trim(), key);
});

test("translations use the same placeholders as English", () => {
  for (const key of Object.keys(english)) {
    assert.deepEqual(placeholders(bengali[key]), placeholders(english[key]), key);
  }
});
