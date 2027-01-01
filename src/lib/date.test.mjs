// Çalıştır: node --test src/lib/date.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { formatDate, parseDate, toIsoDate } from "./date.ts";

test("üç tarih biçimi de aynı güne çözülür", () => {
  for (const value of [
    "2026-11-22",
    "Nov 22, 2026",
    "22 Kas 2026",
    "22 Kasım 2026",
  ]) {
    assert.equal(toIsoDate(value), "2026-11-22", value);
  }
  assert.equal(toIsoDate("3 Ağu 2026"), "2026-08-03");
  assert.equal(toIsoDate("9 Mayıs 2026"), "2026-05-09");
});

test("okunamayan değer hata fırlatmaz", () => {
  for (const value of ["", null, undefined, "yakında"]) {
    assert.equal(parseDate(value), 0);
    assert.equal(toIsoDate(value), "");
  }
  assert.equal(formatDate("yakında", "tr"), "yakında");
});
