import { QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";

import { documentationMenu } from "@/components/layouts/Sidebar/documentation.menu";
import type { NavChild } from "@/components/layouts/Sidebar";
import { queryClient } from "@/lib/queryClient";
import { renderWithProviders } from "@/test/test-utils";
import ModuleGeneratorDocumentation from ".";

const listPaths = (items: NavChild[]): (string | undefined)[] =>
  items.flatMap(({ path, children }) => (children ? listPaths(children) : [path]));

it("shows every input type, with links to pages that exist", () => {
  const logError = vi.spyOn(console, "error").mockImplementation(() => undefined);
  renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ModuleGeneratorDocumentation />
      </MemoryRouter>
    </QueryClientProvider>
  );

  const links = screen.getAllByRole("link", { name: /^Dokumentasi / });
  expect(links).toHaveLength(35);
  const paths = listPaths(documentationMenu);
  links.forEach((link) => expect(paths).toContain(link.getAttribute("href")));
  expect(logError).not.toHaveBeenCalled();
  logError.mockRestore();
});

it("links the table of contents to every section, in the same order", () => {
  renderWithProviders(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ModuleGeneratorDocumentation />
      </MemoryRouter>
    </QueryClientProvider>
  );

  const links = [...screen.getByRole("navigation", { name: "Daftar isi" }).querySelectorAll("a")];
  const targets = links.map((link) => document.getElementById(link.hash.slice(1)));
  expect(links.length).toBeGreaterThan(10);
  targets.forEach((target, index) => expect(target).toHaveTextContent(links[index]!.textContent!));
  expect([...document.querySelectorAll(".chakra-card__root[id]")]).toEqual(targets);
});
