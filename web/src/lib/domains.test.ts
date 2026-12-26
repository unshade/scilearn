import { describe, expect, it } from "vitest";
import { useTranslations } from "../i18n/ui";
import { domainColor, domainIds, domains } from "./domains";

describe("domains", () => {
  it("ids are unique slugs", () => {
    expect(new Set(domainIds).size).toBe(domains.length);
    for (const id of domainIds) expect(id).toMatch(/^[a-z-]+$/);
  });
  it("every domain has a colour and a UI label", () => {
    const t = useTranslations("fr");
    for (const d of domains) {
      expect(d.color).toMatch(/^#[0-9a-f]{6}$/);
      expect(t(`domain.${d.id}` as "domain.math")).toBeTruthy();
    }
  });
  it("unknown domains get a neutral colour", () => {
    expect(domainColor("alchemy")).toBe("#888888");
  });
});
