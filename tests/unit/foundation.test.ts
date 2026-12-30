import { describe, expect, it } from "vitest";

import { heroContent } from "@/data/hero";
import { navigation } from "@/data/navigation";
import { profile } from "@/data/profile";
import { siteConfig } from "@/data/site";
import { getContactEnv, isContactConfigured } from "@/lib/env";
import { getSiteUrl } from "@/lib/site-url";

describe("foundation data", () => {
  it("keeps profile content aligned with the reference", () => {
    expect(profile.name).toBe("Muhammad Abeer");
    expect(profile.initials).toBe("MA");
    expect(profile.role).toBe("Full-Stack Agentic AI Engineer");
    expect(heroContent.availabilityLabel).toBe("Full-Stack Agentic AI Engineer");
    expect(heroContent.portrait.caption).toBe("Agentic AI & Full-Stack Engineer");
    expect(profile.email).toBeNull();
    expect(profile.typedPhrases).toHaveLength(4);
    expect(profile.socials.map((social) => social.icon)).toEqual([
      "github",
      "linkedin",
      "upwork",
    ]);
  });

  it("keeps résumé preview data accurate and linked to existing projects", () => {
    expect(profile.resume.summary).toBe(
      "Computer Science undergraduate at HITMS and an active learner at GIAIC, building AI agents, Digital FTEs, intelligent automation systems and full-stack applications.",
    );
    expect(profile.resume.coreExpertise).toEqual([
      "Agentic AI",
      "Digital FTEs",
      "MCP",
      "RAG",
      "Next.js",
      "FastAPI",
      "Python",
      "TypeScript",
    ]);
    expect(
      profile.resume.selectedProjects.map((project) => project.name),
    ).toEqual([
      "Book-PAI",
      "Autonomous-FTEs",
      "Hackathon 3",
      "MCP Server Engineering",
    ]);
    expect(
      profile.resume.selectedProjects.map((project) => project.projectId),
    ).toEqual(["bookpai", "autonomous", "hackathon3", "mcplab"]);
    expect(profile.resume.selectedProjects[3]?.description).toBe(
      "Remote Cloudflare Workers MCP server with typed note tools, KV storage, resources, and prompts.",
    );
    expect(profile.resume.education).toEqual([
      { program: "BS Computer Science", institution: "HITMS" },
      { program: "Agentic AI", institution: "GIAIC" },
    ]);
    expect(profile.resume.careerFocus).toEqual([
      "AI Engineering",
      "Full-Stack Development",
      "Forward Deployed Engineering",
    ]);
    expect(profile.resume.careerFocusNote).toContain("not prior employment");
    expect(profile.resume.summary).not.toMatch(/semester/i);
  });

  it("defines unique navigation targets in reference order", () => {
    expect(navigation.map((item) => item.label)).toEqual([
      "Home",
      "About",
      "Services",
      "Projects",
      "Interactive Labs",
      "Skills",
      "Certifications",
      "Experience",
      "Contact",
    ]);
    const hrefs = navigation.map((item) => item.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(navigation.filter((item) => "emphasis" in item && item.emphasis)).toHaveLength(1);
  });

  it("exposes complete SEO copy", () => {
    expect(siteConfig.title).toBe(
      "Muhammad Abeer — Full-Stack Agentic AI Engineer",
    );
    expect(siteConfig.ogTitle).toBe(
      "Muhammad Abeer — Full-Stack Agentic AI Engineer",
    );
    expect(siteConfig.twitterTitle).toBe(
      "Muhammad Abeer — Full-Stack Agentic AI Engineer",
    );
    expect(siteConfig.description).toContain("Full-Stack Agentic AI Engineer");
    expect(siteConfig.keywords).toEqual(
      expect.arrayContaining(["Agentic AI Engineer", "Full-Stack Engineer"]),
    );
    expect(
      [siteConfig.title, siteConfig.description, ...siteConfig.keywords].join(
        " ",
      ),
    ).not.toMatch(/Agentic AI Developer|Full-Stack Developer/);
    expect(siteConfig.description.length).toBeGreaterThan(80);
    expect(siteConfig.keywords.length).toBeGreaterThan(0);
  });
});

describe("server environment helpers", () => {
  it("reports contact delivery as unconfigured without Resend variables", () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.CONTACT_TO_EMAIL;
    delete process.env.CONTACT_FROM_EMAIL;

    expect(getContactEnv()).toBeNull();
    expect(isContactConfigured()).toBe(false);
  });

  it("reports contact delivery as unconfigured when CONTACT_TO_EMAIL is omitted", () => {
    process.env.RESEND_API_KEY = "re_test_key";
    delete process.env.CONTACT_TO_EMAIL;
    process.env.CONTACT_FROM_EMAIL = "Portfolio <contact@example.com>";

    expect(getContactEnv()).toBeNull();
    expect(isContactConfigured()).toBe(false);

    delete process.env.RESEND_API_KEY;
    delete process.env.CONTACT_FROM_EMAIL;
  });

  it("rejects malformed CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL values", () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.CONTACT_TO_EMAIL = "not-an-email";
    process.env.CONTACT_FROM_EMAIL = "Portfolio <contact@example.com>";
    expect(getContactEnv()).toBeNull();

    process.env.CONTACT_TO_EMAIL = "inbox@example.com";
    process.env.CONTACT_FROM_EMAIL = "Portfolio\r\nBcc: evil@example.com";
    expect(getContactEnv()).toBeNull();

    delete process.env.RESEND_API_KEY;
    delete process.env.CONTACT_TO_EMAIL;
    delete process.env.CONTACT_FROM_EMAIL;
  });

  it("reads all three Resend variables when present", () => {
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.CONTACT_TO_EMAIL = "inbox@example.com";
    process.env.CONTACT_FROM_EMAIL = "Portfolio <contact@example.com>";

    expect(getContactEnv()).toEqual({
      resendApiKey: "re_test_key",
      to: "inbox@example.com",
      from: "Portfolio <contact@example.com>",
    });

    delete process.env.RESEND_API_KEY;
    delete process.env.CONTACT_TO_EMAIL;
    delete process.env.CONTACT_FROM_EMAIL;
  });

  it("resolves the site origin from SITE_URL and falls back to localhost", () => {
    const previous = process.env.SITE_URL;

    process.env.SITE_URL = "https://portfolio.example.com/some/path";
    expect(getSiteUrl()).toBe("https://portfolio.example.com");

    process.env.SITE_URL = "not a url";
    expect(getSiteUrl()).toBe("http://localhost:3000");

    delete process.env.SITE_URL;
    expect(getSiteUrl()).toBe("http://localhost:3000");

    if (previous !== undefined) {
      process.env.SITE_URL = previous;
    }
  });
});
