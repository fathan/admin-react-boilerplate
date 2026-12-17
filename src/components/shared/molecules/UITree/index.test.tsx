import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "@/test/test-utils";
import UITree, { type UITreeNode } from ".";

const NODES: UITreeNode[] = [
  {
    value: "src",
    label: "src",
    children: [
      { value: "src/app", label: "App.tsx" },
      { value: "src/secret", label: "secret.ts", disabled: true },
    ],
  },
  { value: "readme", label: "README.md" },
];

describe("UITree", () => {
  it("shows children after their branch is opened", async () => {
    const user = userEvent.setup();
    renderWithProviders(<UITree ariaLabel="Berkas" nodes={NODES} />);

    expect(screen.getByRole("tree", { name: "Berkas" })).toBeInTheDocument();
    expect(screen.queryByRole("treeitem", { name: "App.tsx" })).not.toBeInTheDocument();

    await user.click(screen.getByText("src"));

    expect(screen.getByRole("treeitem", { name: "App.tsx" })).toBeVisible();
  });

  it("opens every branch with defaultExpandAll", () => {
    renderWithProviders(<UITree ariaLabel="Berkas" nodes={NODES} defaultExpandAll />);

    expect(screen.getByRole("treeitem", { name: "App.tsx" })).toBeVisible();
  });

  it("reports the selected values and ignores disabled nodes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<UITree ariaLabel="Berkas" nodes={NODES} defaultExpandAll onChange={onChange} />);

    await user.click(screen.getByText("secret.ts"));
    expect(onChange).not.toHaveBeenCalled();

    await user.click(screen.getByText("README.md"));
    expect(onChange).toHaveBeenCalledWith(["readme"]);
  });

  it("checks every child when its branch is checked", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const nodes: UITreeNode[] = [
      {
        value: "users",
        label: "Users",
        children: [
          { value: "users.view", label: "Lihat" },
          { value: "users.edit", label: "Ubah" },
        ],
      },
    ];
    renderWithProviders(
      <UITree ariaLabel="Hak akses" nodes={nodes} isCheckable defaultExpandAll onCheckedChange={onCheckedChange} />
    );

    await user.click(screen.getAllByRole("checkbox")[0]!);

    expect(onCheckedChange).toHaveBeenCalledWith(["users.view", "users.edit"]);
  });

  it("shows a message when there are no nodes", () => {
    renderWithProviders(<UITree ariaLabel="Berkas" nodes={[]} />);

    expect(screen.getByText("Tidak ada data")).toBeInTheDocument();
  });
});
