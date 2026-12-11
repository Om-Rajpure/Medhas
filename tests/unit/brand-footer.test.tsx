import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/layout/Footer";

describe("MEDHAS Footer branding & OS7 attribution", () => {
  it("renders OS7 attribution linking safely to https://os7.in and current copyright year", () => {
    render(<Footer />);
    expect(screen.getByText(/MEDHAS is a product by/i)).toBeInTheDocument();

    const os7Link = screen.getByRole("link", { name: /OS7/i });
    expect(os7Link).toHaveAttribute("href", "https://os7.in/");
    expect(os7Link).toHaveAttribute("target", "_blank");
    expect(os7Link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(os7Link).toHaveAttribute("rel", expect.stringContaining("noreferrer"));

    const year = String(new Date().getFullYear());
    expect(screen.getByText(new RegExp(year))).toBeInTheDocument();
  });
});
