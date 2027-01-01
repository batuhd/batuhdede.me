import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeUrl, slugify } from "./utils.ts";

test("güvenli adresler aynen geçer", () => {
  for (const url of [
    "https://a.co/x?y=1",
    "http://a.co",
    "/media/a.png",
    "mailto:a@b.co",
  ]) {
    assert.equal(sanitizeUrl(url), url);
  }
  assert.equal(sanitizeUrl("  https://a.co  "), "https://a.co");
});

test("tehlikeli ya da bozuk adresler elenir", () => {
  for (const url of [
    "javascript:alert(1)",
    " JaVaScRiPt:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,x",
    "vbscript:x",
    "blob:https://a.co/1",
    "file:///etc/passwd",
    "//evil.co",
    "https://",
    "ftp://a.co",
    "ornek.com",
    "",
    null,
    undefined,
  ]) {
    assert.equal(sanitizeUrl(url), null, String(url));
  }
});

test("slug Türkçe harfleri çevirir", () => {
  assert.equal(slugify("Çığ & Şöyle Üç Gün!"), "cig-soyle-uc-gun");
});
