import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UICodeSnippet from ".";

const CODE = `
const a = 1;

const b = 2;
`;

describe("UICodeSnippet", () => {
  it("copies the code without line numbers", async () => {
    const user = userEvent.setup();
    renderWithProviders(<UICodeSnippet code={CODE} />);

    await user.click(screen.getByRole("button", { name: "Salin kode" }));

    expect(await screen.findByRole("button", { name: "Kode tersalin" })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe("const a = 1;\n\nconst b = 2;");
  });

  it("names the tab after the file, or the language", () => {
    const { unmount } = renderWithProviders(<UICodeSnippet code={CODE} fileName="src/App.tsx" />);
    expect(screen.getByText("src/App.tsx")).toBeInTheDocument();
    unmount();

    renderWithProviders(<UICodeSnippet code="<p>Halo</p>" language="markup" />);
    expect(screen.getByText("HTML")).toBeInTheDocument();
  });

  it("numbers every line and can hide the numbers", () => {
    const { container, unmount } = renderWithProviders(<UICodeSnippet code={CODE} />);
    const numbers = [...container.querySelectorAll("code [aria-hidden=true]")].map((node) => node.textContent);
    expect(numbers).toEqual(["1", "2", "3"]);
    unmount();

    const plain = renderWithProviders(<UICodeSnippet code={CODE} showLineNumbers={false} />);
    expect(plain.container.querySelector("code [aria-hidden=true]")).toBeNull();
  });

  it("highlights the chosen lines", () => {
    const { container } = renderWithProviders(<UICodeSnippet code={CODE} highlightLines={[3]} />);
    const highlighted = container.querySelectorAll("[data-highlighted]");
    expect(highlighted).toHaveLength(1);
    expect(highlighted[0]).toHaveTextContent("const b = 2;");
  });

  it("toggles line wrapping", async () => {
    renderWithProviders(<UICodeSnippet code={CODE} />);
    const toggle = screen.getByRole("button", { name: "Lipat baris panjang" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });
});
