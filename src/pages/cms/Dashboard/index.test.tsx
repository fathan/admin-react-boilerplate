import "@/i18n/config";

import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "i18next";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders } from "@/test/test-utils";
import type { Role } from "@/types/auth.types";
import CmsDashboard from ".";
import { getDashboardSummary } from "./data";
import { useDashboardLayout } from "./layoutStore";

vi.mock("react-chartjs-2", () => ({
  Chart: ({ data, "aria-label": label }: { data: { labels: string[] }; "aria-label": string }) => (
    <canvas role="img" aria-label={label} data-days={data.labels.length} />
  ),
}));

const open = (role: Role = "superadmin") => {
  useAuthStore.getState().setAuth("token", { id: 1, name: "Budi", email: "budi@example.com", role });
  const router = createMemoryRouter(
    [
      { path: "/", element: <CmsDashboard /> },
      { path: "*", element: <p>Halaman lain</p> },
    ],
    { initialEntries: ["/"] }
  );
  renderWithProviders(<RouterProvider router={router} />);
  return router;
};

const formatVisitors = (range: 7 | 30) => getDashboardSummary(range).metrics.visitors.total.toLocaleString("en");

describe("dashboard", () => {
  beforeEach(async () => {
    useDashboardLayout.getState().reset();
    await i18n.changeLanguage("en");
  });

  it("updates the cards and the chart when the range changes", async () => {
    open();
    expect(screen.getByText("Welcome back, Budi!")).toBeInTheDocument();
    expect(screen.getByText(formatVisitors(30))).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Visitors per day" })).toHaveAttribute("data-days", "30");

    const range = screen.getByRole("radiogroup", { name: "Time range" });
    await userEvent.click(within(range).getByText("7 days"));

    expect(screen.getByText(formatVisitors(7))).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Visitors per day" })).toHaveAttribute("data-days", "7");
  });

  it("shows the same numbers as a table", async () => {
    open();

    await userEvent.click(screen.getByRole("button", { name: "Table" }));

    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(31);
    expect(screen.queryByRole("img", { name: "Visitors per day" })).not.toBeInTheDocument();
  });

  it("opens the page of a quick action", async () => {
    const router = open();

    await userEvent.click(screen.getByRole("button", { name: "New post" }));

    expect(router.state.location.pathname).toBe("/posts/create");
  });

  it("only offers quick actions the role may use", () => {
    open("viewer");

    expect(screen.queryByRole("button", { name: "New post" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Documentation" })).toBeInTheDocument();
  });

  it("hides a widget and brings it back", async () => {
    open();
    expect(screen.queryByRole("button", { name: "Hide Traffic sources" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Arrange" }));
    await userEvent.click(screen.getByRole("button", { name: "Hide Traffic sources" }));
    expect(screen.queryByRole("heading", { name: "Traffic sources" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Show Traffic sources" }));
    expect(screen.getByRole("heading", { name: "Traffic sources" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("button", { name: "Hide Traffic sources" })).not.toBeInTheDocument();
  });

  it("shows the widgets in the saved order", () => {
    useDashboardLayout
      .getState()
      .setOrder({ sections: ["quick_actions", "traffic_sources", "recent_activity", "visitors_per_day"] });
    open();

    const headings = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(headings[0]).toBe("Quick actions");
    expect(headings[headings.length - 1]).toBe("Visitors per day");
  });

  it("follows the app language", async () => {
    await i18n.changeLanguage("id");
    open();

    expect(screen.getByRole("heading", { name: "Pengunjung per hari" })).toBeInTheDocument();
  });
});
