import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ContactSection } from "@/components/sections/ContactSection";
import { contactContent } from "@/data/contact";
import { profile } from "@/data/profile";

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
  private readonly callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
  }

  observe = (target: Element) => {
    this.callback(
      [
        {
          isIntersecting: true,
          target,
          boundingClientRect: { top: 0 },
        } as unknown as IntersectionObserverEntry,
      ],
      this as unknown as IntersectionObserver,
    );
  };

  unobserve = () => {};
  disconnect = () => {};
  takeRecords = (): IntersectionObserverEntry[] => [];
}

function mockResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Your Name"), "Ada Lovelace");
  await user.type(screen.getByLabelText("Your Email"), "ada@example.com");
  await user.type(
    screen.getByLabelText("Message"),
    "I would like to discuss an agentic AI project.",
  );
}

describe("ContactSection and ContactForm", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    stubMatchMedia(true);
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the contact hub without exposing the private inbox or internal notes", () => {
    const { container } = render(<ContactSection />);

    expect(
      screen.getByRole("region", {
        name: contactContent.title,
      }),
    ).toHaveAttribute("id", "contact");
    expect(
      screen.getByRole("heading", { level: 2, name: contactContent.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(contactContent.eyebrow)).toBeInTheDocument();
    expect(screen.getByText(contactContent.description)).toBeInTheDocument();
    expect(screen.getByText(contactContent.location)).toBeInTheDocument();

    expect(profile.email).toBeNull();
    expect(screen.queryByRole("link", { name: /@/ })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: contactContent.emailCopyLabel }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: contactContent.form.directEmailLabel }),
    ).not.toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(
      /mailto:/i,
    );

    expect(screen.getByLabelText("Your Name")).toHaveAttribute(
      "placeholder",
      contactContent.form.namePlaceholder,
    );
    expect(screen.getByLabelText("Your Email")).toHaveAttribute(
      "placeholder",
      contactContent.form.emailPlaceholder,
    );
    expect(screen.getByLabelText("Message")).toHaveAttribute(
      "placeholder",
      contactContent.form.messagePlaceholder,
    );
    expect(
      screen.getByRole("button", { name: contactContent.form.submitLabel }),
    ).toBeEnabled();
    expect(screen.getByText(contactContent.form.privacyNote)).toBeInTheDocument();

    // Honeypot is hidden from assistive tech and keyboard order.
    const honeypot = container.querySelector("#contact-website");
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot?.closest('[aria-hidden="true"]')).not.toBeNull();

    // Direct visits render the original contact section with no playground summary.
    expect(
      screen.queryByTestId("business-requirements-summary"),
    ).not.toBeInTheDocument();
    expect(container.querySelector("[data-contact-card]")).not.toHaveClass(
      "contact-card-highlight",
    );

    // The internal Formspree/CONTACT_ENDPOINT implementation note is gone.
    expect(container.textContent).not.toMatch(
      /formspree|CONTACT_ENDPOINT|integration note/i,
    );
  });

  it("removes public email controls and keeps secondary contact text at AA contrast", () => {
    const { container } = render(<ContactSection />);

    expect(container.innerHTML).not.toMatch(
      /mailto:/i,
    );
    expect(
      screen.queryByRole("link", { name: contactContent.form.directEmailLabel }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(contactContent.form.privacyNote)).toHaveClass(
      "text-gray-400",
    );
    expect(screen.getByLabelText("Your Name")).not.toHaveClass(
      "focus:outline-none",
    );
    expect(screen.getByLabelText("Message")).not.toHaveClass(
      "focus:outline-none",
    );
  });

  it("shows linked inline validation errors and never calls the API for invalid input", async () => {
    const user = userEvent.setup();
    render(<ContactSection />);

    const submit = screen.getByRole("button", {
      name: contactContent.form.submitLabel,
    });
    await user.click(submit);

    const nameError = await screen.findByText("Please enter your name.");
    expect(nameError).toHaveAttribute("id", "contact-name-error");
    expect(screen.getByText("Please enter your email address.")).toHaveAttribute(
      "id",
      "contact-email-error",
    );
    expect(screen.getByText("Please enter a message.")).toHaveAttribute(
      "id",
      "contact-message-error",
    );

    const nameInput = screen.getByLabelText("Your Name");
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveAttribute("aria-describedby", "contact-name-error");
    expect(screen.getByLabelText("Your Email")).toHaveAttribute(
      "aria-describedby",
      "contact-email-error",
    );
    expect(screen.getByLabelText("Message")).toHaveAttribute(
      "aria-describedby",
      "contact-message-error",
    );
    expect(fetchMock).not.toHaveBeenCalled();

    await user.type(nameInput, "A");
    await user.type(screen.getByLabelText("Your Email"), "not-an-email");
    await user.type(screen.getByLabelText("Message"), "short");
    await user.click(submit);

    expect(
      await screen.findByText("Name must be at least 2 characters."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Please enter a valid email address."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Message must be at least 10 characters."),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows a pending state, prevents double submits, and shows success + resets only after confirmed API acceptance", async () => {
    const user = userEvent.setup();
    let resolveRequest!: (response: Response) => void;
    fetchMock.mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveRequest = resolve;
      }),
    );
    render(<ContactSection />);

    await fillValidForm(user);
    const submit = screen.getByRole("button", {
      name: contactContent.form.submitLabel,
    });
    await user.click(submit);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(submit).toBeDisabled();
    expect(submit).toHaveAttribute("aria-busy", "true");
    expect(submit).toHaveTextContent(contactContent.form.submittingLabel);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(
      screen.queryByText(contactContent.feedback.success),
    ).not.toBeInTheDocument();

    // Duplicate activation while pending is ignored.
    await user.click(submit);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/contact",
      expect.objectContaining({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }),
    );
    const requestInit = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(JSON.parse(String(requestInit.body))).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "I would like to discuss an agentic AI project.",
      website: "",
    });

    await act(async () => {
      resolveRequest(mockResponse({ ok: true }, 200));
    });

    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent(contactContent.feedback.success);
    expect(screen.getByLabelText("Your Name")).toHaveValue("");
    expect(screen.getByLabelText("Your Email")).toHaveValue("");
    expect(screen.getByLabelText("Message")).toHaveValue("");
    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: contactContent.form.submitLabel,
        }),
      ).toBeEnabled();
    });
  });

  it("does not show success for an HTTP 200 response that lacks confirmed acceptance", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue(mockResponse({}, 200));
    render(<ContactSection />);

    await fillValidForm(user);
    await user.click(
      screen.getByRole("button", { name: contactContent.form.submitLabel }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(contactContent.feedback.send_failed);
    expect(
      screen.queryByText(contactContent.feedback.success),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText("Your Name")).toHaveValue("Ada Lovelace");
  });

  it("preserves input and shows accessible guidance without revealing an email for provider, config, rate-limit, and network failures", async () => {
    const user = userEvent.setup();
    render(<ContactSection />);
    await fillValidForm(user);
    const submit = screen.getByRole("button", {
      name: contactContent.form.submitLabel,
    });

    fetchMock.mockResolvedValueOnce(
      mockResponse({ ok: false, code: "send_failed" }, 500),
    );
    await user.click(submit);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(contactContent.feedback.send_failed);
    expect(alert).toHaveAttribute("aria-live", "assertive");
    expect(alert.querySelector("a")).toBeNull();
    expect(document.body.innerHTML).not.toMatch(
      /mailto:/i,
    );
    expect(screen.getByLabelText("Your Name")).toHaveValue("Ada Lovelace");
    expect(screen.getByLabelText("Your Email")).toHaveValue("ada@example.com");
    expect(screen.getByLabelText("Message")).toHaveValue(
      "I would like to discuss an agentic AI project.",
    );

    fetchMock.mockResolvedValueOnce(
      mockResponse({ ok: false, code: "not_configured" }, 503),
    );
    await user.click(submit);
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        contactContent.feedback.not_configured,
      );
    });

    fetchMock.mockResolvedValueOnce(
      mockResponse({ ok: false, code: "rate_limited" }, 429),
    );
    await user.click(submit);
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        contactContent.feedback.rate_limited,
      );
    });

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    await user.click(submit);
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        contactContent.feedback.network_error,
      );
    });
    expect(screen.getByLabelText("Your Name")).toHaveValue("Ada Lovelace");
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});
