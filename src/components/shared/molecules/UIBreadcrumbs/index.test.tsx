import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UIBreadcrumbs from ".";

describe("UIBreadcrumbs", () => {
  it("links real pages but not the detail/update segments, which have no page", () => {
    renderWithProviders(
      <MemoryRouter initialEntries={["/users/update/7"]}>
        <UIBreadcrumbs />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Users" })).toHaveAttribute("href", "/users");
    expect(screen.getByText("Update")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Update" })).not.toBeInTheDocument();
  });
});
