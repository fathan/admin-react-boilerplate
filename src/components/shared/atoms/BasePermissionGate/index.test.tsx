import { act, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it } from "vitest"

import { useAuthStore } from "@/stores/authStore"
import { renderWithProviders } from "@/test/test-utils"
import type { Role } from "@/types/auth.types"
import BasePermissionGate from "."

const signIn = (role: Role, id = 1) =>
  act(() => {
    useAuthStore.getState().setAuth("token", { id, name: "User", email: "user@example.com", role })
  })

describe("BasePermissionGate", () => {
  beforeEach(() => {
    useAuthStore.getState().logout()
  })

  it("shows the content when allowed", () => {
    signIn("admin")
    renderWithProviders(
      <BasePermissionGate minRole="editor">
        <button type="button">Hapus</button>
      </BasePermissionGate>
    )

    expect(screen.getByRole("button", { name: "Hapus" })).toBeEnabled()
  })

  it("hides the content when denied", () => {
    signIn("viewer")
    renderWithProviders(
      <BasePermissionGate minRole="editor">
        <button type="button">Hapus</button>
      </BasePermissionGate>
    )

    expect(screen.queryByRole("button", { name: "Hapus" })).not.toBeInTheDocument()
  })

  it("shows the fallback when denied", () => {
    signIn("viewer")
    renderWithProviders(
      <BasePermissionGate roles={["superadmin"]} fallback={<p>Hanya superadmin</p>}>
        <p>Pengaturan sistem</p>
      </BasePermissionGate>
    )

    expect(screen.getByText("Hanya superadmin")).toBeInTheDocument()
    expect(screen.queryByText("Pengaturan sistem")).not.toBeInTheDocument()
  })

  it("updates when the signed-in role changes", () => {
    signIn("viewer")
    renderWithProviders(
      <BasePermissionGate exceptRoles={["viewer"]}>
        <p>Rahasia</p>
      </BasePermissionGate>
    )
    expect(screen.queryByText("Rahasia")).not.toBeInTheDocument()

    signIn("editor")
    expect(screen.getByText("Rahasia")).toBeInTheDocument()

    act(() => {
      useAuthStore.getState().logout()
    })
    expect(screen.queryByText("Rahasia")).not.toBeInTheDocument()
  })

  it("passes the user to a custom condition", () => {
    signIn("viewer", 42)
    renderWithProviders(
      <>
        <BasePermissionGate allow={({ user }) => user?.id === 42}>
          <p>Postingan saya</p>
        </BasePermissionGate>
        <BasePermissionGate allow={({ user }) => user?.id === 7}>
          <p>Postingan orang lain</p>
        </BasePermissionGate>
      </>
    )

    expect(screen.getByText("Postingan saya")).toBeInTheDocument()
    expect(screen.queryByText("Postingan orang lain")).not.toBeInTheDocument()
  })

  it("checks another role when userRole is given", () => {
    signIn("viewer")
    renderWithProviders(
      <BasePermissionGate minRole="admin" userRole="superadmin">
        <p>Badge admin</p>
      </BasePermissionGate>
    )

    expect(screen.getByText("Badge admin")).toBeInTheDocument()
  })

  it("disables a single element and explains why", async () => {
    signIn("viewer")
    const user = userEvent.setup()
    renderWithProviders(
      <BasePermissionGate minRole="admin" mode="disable">
        <button type="button">Hapus</button>
      </BasePermissionGate>
    )

    const button = screen.getByRole("button", { name: "Hapus" })
    expect(button).toBeDisabled()

    await user.hover(button.closest<HTMLElement>("[data-access=denied]")!)
    await waitFor(() => {
      expect(screen.getByText("Hanya untuk Admin ke atas")).toBeInTheDocument()
    })
  })

  it("disables every control in a group", () => {
    signIn("viewer")
    renderWithProviders(
      <BasePermissionGate minRole="editor" mode="disable">
        <input aria-label="Judul" />
        <button type="button">Simpan</button>
      </BasePermissionGate>
    )

    expect(screen.getByRole("textbox", { name: "Judul" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Simpan" })).toBeDisabled()
  })

  it("disables controls inside a single wrapper element", () => {
    signIn("viewer")
    renderWithProviders(
      <BasePermissionGate minRole="editor" mode="disable">
        <div>
          <input aria-label="Judul" />
          <button type="button">Simpan</button>
        </div>
      </BasePermissionGate>
    )

    expect(screen.getByRole("textbox", { name: "Judul" })).toBeDisabled()
    expect(screen.getByRole("button", { name: "Simpan" })).toBeDisabled()
  })

  it("uses a custom denied reason", async () => {
    signIn("viewer")
    const user = userEvent.setup()
    renderWithProviders(
      <BasePermissionGate allow={false} mode="disable" deniedReason="Postingan sudah dipublikasikan">
        <button type="button">Edit</button>
      </BasePermissionGate>
    )

    await user.hover(screen.getByRole("button", { name: "Edit" }).closest<HTMLElement>("[data-access=denied]")!)
    await waitFor(() => {
      expect(screen.getByText("Postingan sudah dipublikasikan")).toBeInTheDocument()
    })
  })

  it("leaves enabled content untouched in disable mode", () => {
    signIn("admin")
    renderWithProviders(
      <BasePermissionGate minRole="admin" mode="disable">
        <button type="button">Hapus</button>
      </BasePermissionGate>
    )

    expect(screen.getByRole("button", { name: "Hapus" })).toBeEnabled()
  })

  it("gives the full result to a render function", () => {
    signIn("editor")
    renderWithProviders(
      <BasePermissionGate minRole="admin">
        {({ allowed, role, reason }) => <p>{allowed ? "boleh" : `${role}: ${reason}`}</p>}
      </BasePermissionGate>
    )

    expect(screen.getByText("editor: Hanya untuk Admin ke atas")).toBeInTheDocument()
  })

  it("can require a signed-in user", () => {
    renderWithProviders(
      <BasePermissionGate requireAuth fallback={<p>Silakan login</p>}>
        <p>Profil</p>
      </BasePermissionGate>
    )

    expect(screen.getByText("Silakan login")).toBeInTheDocument()
  })

  it("checks permissions, and names the ones that are missing", async () => {
    act(() => {
      useAuthStore.getState().setAuth("token", {
        id: 1, name: "User", email: "user@example.com", role: "kasir", permissions: ["tags.view", "tags.create"],
      })
    })
    renderWithProviders(
      <>
        <BasePermissionGate permission="tags.create"><p>Tambah</p></BasePermissionGate>
        <BasePermissionGate permission={["tags.view", "tags.delete"]}>
          {({ reason }) => <p>{reason}</p>}
        </BasePermissionGate>
      </>
    )

    expect(screen.getByText("Tambah")).toBeInTheDocument()
    expect(screen.getByText("Butuh izin Delete Tags")).toBeInTheDocument()
  })
})
