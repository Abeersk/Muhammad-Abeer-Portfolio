import { afterEach, describe, expect, it } from "vitest";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { profile } from "@/data/profile";
import { siteConfig } from "@/data/site";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/structured-data";

const originalSiteUrl = process.env.SITE_URL;

afterEach(() => {
  if (originalSiteUrl === undefined) {
    delete process.env.SITE_URL;
  } else {
    process.env.SITE_URL = originalSiteUrl;
  }
});

describe("robots and sitemap metadata routes", () => {
  it("advertises the sitemap, allows the page, and excludes the API route", () => {
    process.env.SITE_URL = "https://portfolio.example.com/some/path";

    const result = robots();
    const rules = result.rules;

    expect(result.host).toBe("https://portfolio.example.com");
    expect(result.sitemap).toBe("https://portfolio.example.com/sitemap.xml");
    expect(Array.isArray(rules)).toBe(false);
    if (Array.isArray(rules)) return;
    expect(rules.userAgent).toBe("*");
    expect(rules.allow).toBe("/");
    expect(rules.disallow).toEqual(["/api/"]);
  });

  it("lists the single portfolio page at the configured origin", () => {
    process.env.SITE_URL = "https://portfolio.example.com";

    const entries = sitemap();

    expect(entries).toHaveLength(1);
    expect(entries[0]?.url).toBe("https://portfolio.example.com/");
    expect(entries[0]?.changeFrequency).toBe("monthly");
    expect(entries[0]?.priority).toBe(1);
    expect(entries[0]?.lastModified).toBeInstanceOf(Date);
  });
});

describe("Person structured data", () => {
  it("uses only verified profile and site data", () => {
    const siteUrl = "https://portfolio.example.com";
    const jsonLd = buildPersonJsonLd(siteUrl);

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("Person");
    expect(jsonLd.name).toBe(profile.name);
    expect(jsonLd.url).toBe("https://portfolio.example.com/");
    expect("email" in jsonLd).toBe(false);
    expect(jsonLd.jobTitle).toBe(profile.role);
    expect(jsonLd.description).toBe(siteConfig.description);
    expect(jsonLd.address).toEqual({
      "@type": "PostalAddress",
      addressLocality: "Hyderabad",
      addressCountry: "Pakistan",
    });
    expect(jsonLd.sameAs).toEqual([
      "https://github.com/Abeersk",
      "https://www.linkedin.com/in/abeer-shaikh-431087381/",
      "https://www.upwork.com/freelancers/~01716ff38f28964733?mp_source=share",
    ]);
    expect(jsonLd.sameAs.every((href) => href.startsWith("https://"))).toBe(
      true,
    );
    expect(jsonLd.knowsAbout).toEqual([...siteConfig.knowsAbout]);
    expect("image" in jsonLd).toBe(false);
  });

  it("serializes safely inside a script tag", () => {
    const value = {
      name: "</script><script>alert(1)</script>",
      separator: "\u2028\u2029",
      amp: "a & b",
    };

    const serialized = serializeJsonLd(value);

    expect(serialized).not.toContain("</script>");
    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    expect(serialized).toContain("\\u003c/script\\u003e");
    expect(serialized).toContain("\\u2028");
    expect(JSON.parse(serialized)).toEqual(value);
  });
});
