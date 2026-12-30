import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ResumeDialogProvider } from "@/components/features/resume/ResumeDialogProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";

function stubMatchMedia(reduced: boolean) {
  const matchMedia = vi.fn((query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reduced : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  }));
  vi.stubGlobal("matchMedia", matchMedia);
}

class MockIntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin = "";
  readonly thresholds: readonly number[] = [];
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
  takeRecords = (): IntersectionObserverEntry[] => [];
}

beforeEach(() => {
  stubMatchMedia(true);
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderHeader() {
  return render(
    <ResumeDialogProvider pdfAvailable={false}>
      <SiteHeader />
    </ResumeDialogProvider>,
  );
}

describe("Interactive Labs header dropdown", () => {
  it("opens on click with the three destinations and closes on outside click", async () => {
    const user = userEvent.setup();
    renderHeader();

    const trigger = screen.getByRole("button", { name: /Interactive Labs/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: /AI Automation Playground/i }),
    ).not.toBeInTheDocument();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const playground = screen.getByRole("link", {
      name: /AI Automation Playground/i,
    });
    const mcpLab = screen.getByRole("link", { name: /MCP Lab/i });
    const business = screen.getByRole("link", {
      name: /Business Solutions/i,
    });

    expect(playground).toHaveAttribute("href", "#automation-playground");
    expect(mcpLab).toHaveAttribute("href", "#simulator");
    expect(business).toHaveAttribute("href", "#business-solutions");
    expect(playground).toHaveTextContent("Experience intelligent workflows");
    expect(mcpLab).toHaveTextContent("Explore agent and tool interactions");
    expect(business).toHaveTextContent("Discover automation opportunities");

    await user.click(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: /MCP Lab/i }),
    ).not.toBeInTheDocument();
  });

  it("supports keyboard navigation, Escape dismissal, and focus return", async () => {
    const user = userEvent.setup();
    renderHeader();

    const trigger = screen.getByRole("button", { name: /Interactive Labs/i });
    trigger.focus();
    await user.keyboard("{ArrowDown}");

    const playground = screen.getByRole("link", {
      name: /AI Automation Playground/i,
    });
    const mcpLab = screen.getByRole("link", { name: /MCP Lab/i });
    const business = screen.getByRole("link", {
      name: /Business Solutions/i,
    });

    await waitFor(() => expect(playground).toHaveFocus());
    await user.keyboard("{ArrowDown}");
    expect(mcpLab).toHaveFocus();
    await user.keyboard("{End}");
    expect(business).toHaveFocus();
    await user.keyboard("{Home}");
    expect(playground).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(business).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("link", { name: /MCP Lab/i }),
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("expands the same destinations in the mobile menu and closes on navigate", async () => {
    const user = userEvent.setup();
    renderHeader();

    const menuToggle = screen.getByRole("button", {
      name: "Toggle Navigation Menu",
    });
    await user.click(menuToggle);
    const mobilePanel = document.getElementById("mobile-menu");
    expect(mobilePanel).not.toBeNull();
    const mobile = within(mobilePanel as HTMLElement);
    const labsToggle = mobile.getByRole("button", {
      name: /Interactive Labs/i,
    });
    expect(labsToggle).toHaveAttribute("aria-expanded", "false");

    await user.click(labsToggle);
    expect(labsToggle).toHaveAttribute("aria-expanded", "true");

    const mcpLab = mobile.getByRole("link", { name: /MCP Lab/i });
    expect(mcpLab).toHaveAttribute("href", "#simulator");
    expect(mcpLab).toHaveTextContent("Explore agent and tool interactions");

    await user.click(mcpLab);
    expect(document.getElementById("mobile-menu")).toBeNull();
    expect(menuToggle).toHaveAttribute("aria-expanded", "false");
  });
});
