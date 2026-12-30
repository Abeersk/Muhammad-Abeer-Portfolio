import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteFooter } from "@/components/layout/SiteFooter";

describe("SiteFooter social links", () => {
  it("renders GitHub, LinkedIn, and Upwork as secure external links", () => {
    render(<SiteFooter />);

    const expected = [
      {
        name: "GitHub",
        href: "https://github.com/Abeersk",
      },
      {
        name: "LinkedIn",
        href: "https://www.linkedin.com/in/abeer-shaikh-431087381/",
      },
      {
        name: "Upwork",
        href: "https://www.upwork.com/freelancers/~01716ff38f28964733?mp_source=share",
      },
    ] as const;

    for (const link of expected) {
      const anchor = screen.getByRole("link", { name: link.name });
      expect(anchor).toHaveAttribute("href", link.href);
      expect(anchor).toHaveAttribute("target", "_blank");
      expect(anchor).toHaveAttribute("rel", "noopener noreferrer");
    }

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(links.some((link) => (link.getAttribute("href") ?? "").startsWith("mailto:"))).toBe(false);
  });
});
