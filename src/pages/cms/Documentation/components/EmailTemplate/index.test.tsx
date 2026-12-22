import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import DocEmailTemplate from ".";
import { EMAIL_TEMPLATES } from "./templates";

describe("email templates", () => {
  it("offers ten different templates", () => {
    expect(new Set(EMAIL_TEMPLATES.map(({ html }) => html)).size).toBe(10);
  });

  it.each(EMAIL_TEMPLATES)("$id only uses markup that email clients support", ({ html }) => {
    expect(html).toContain("<table");
    expect(html).not.toMatch(/<script|<link|display:\s*(flex|grid)|var\(--/);
  });
});

describe("DocEmailTemplate", () => {
  it("previews the chosen template", async () => {
    render(
      <ChakraProvider value={defaultSystem}>
        <DocEmailTemplate />
      </ChakraProvider>
    );
    expect(screen.getByTitle("Preview email Selamat Datang")).toBeInTheDocument();

    await userEvent.click(screen.getByText("Tagihan"));

    expect(screen.getByTitle("Preview email Tagihan").getAttribute("srcdoc")).toContain("INV-2027-0018");
  });
});
