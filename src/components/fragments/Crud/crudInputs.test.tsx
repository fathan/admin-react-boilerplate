import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useFieldArray, useForm } from "react-hook-form";
import { MemoryRouter, useLocation } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { queryClient } from "@/lib/queryClient";
import { startMockApi } from "@/mocks";
import { MOCK_ACCOUNTS } from "@/mocks/accounts";
import { uploadService } from "@/services/upload.service";
import { useAuthStore } from "@/stores/authStore";
import { renderWithProviders } from "@/test/test-utils";
import CrudDatePicker from "./CrudDatePicker";
import CrudDatesPicker from "./CrudDatesPicker";
import CrudDetailSections from "./CrudDetailSections";
import CrudFormList from "./CrudFormList";
import CrudFormTabs from "./CrudFormTabs";
import CrudLink from "./CrudLink";
import CrudRelationSelect from "./CrudRelationSelect";
import CrudSignatureInput from "./CrudSignatureInput";
import CrudUploadInput from "./CrudUploadInput";
import { useIsUploading } from "./CrudUploadInput/useIsUploading";

const renderInput = (ui: React.ReactElement) =>
  renderWithProviders(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);

beforeAll(() => {
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  startMockApi();
});

beforeEach(() => {
  queryClient.clear();
  useAuthStore.getState().setAuth("mock-token-superadmin", MOCK_ACCOUNTS[0]!);
});

describe("CrudLink", () => {
  it.each(["https://example.com/a", "/files/a.pdf", "blob:http://localhost/1"])("links to %s", (url) => {
    renderWithProviders(<CrudLink url={url} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", url);
  });

  it.each(["javascript:alert(1)", " javascript:alert(1)", "//evil.example", "data:text/html,x"])("only prints %s", (url) => {
    renderWithProviders(<CrudLink url={url} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("CrudUploadInput", () => {
  const Form = ({ isImage }: { isImage?: boolean }) => {
    const [url, setUrl] = useState("");
    return (
      <>
        <CrudUploadInput name="photo" label="Photo" isImage={isImage} value={url} onChange={setUrl} />
        <output>{url}</output>
        <button disabled={useIsUploading()}>Save</button>
      </>
    );
  };
  const getInput = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;

  it("uploads right away, holds saving, and can be removed", async () => {
    let finish = (_: string) => undefined as void;
    vi.spyOn(uploadService, "upload").mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
    renderInput(<Form isImage />);

    await userEvent.upload(getInput(), new File(["isi"], "a.png", { type: "image/png" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toBeDisabled());
    finish("https://example.com/a.png");

    expect(await screen.findByRole("img", { name: "Photo" })).toHaveAttribute("src", "https://example.com/a.png");
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toBeEnabled());
    await userEvent.click(screen.getByRole("button", { name: "Remove photo" }));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("refuses big files and shows the message of the server", async () => {
    const upload = vi.spyOn(uploadService, "upload").mockClear();
    renderInput(<Form />);

    await userEvent.upload(getInput(), new File([new Uint8Array(6 * 1024 * 1024)], "besar.pdf"));
    expect(await screen.findByRole("alert")).toHaveTextContent("5 MB or smaller");
    expect(upload).not.toHaveBeenCalled();

    upload.mockRejectedValueOnce({ message: "Disk penuh", status: 500 });
    await userEvent.upload(getInput(), new File(["isi"], "a.pdf"));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Disk penuh"));
  });
});

describe("CrudRelationSelect", () => {
  it("shows the saved name, searches the server, and returns the id", async () => {
    const onChange = vi.fn();
    const Form = () => {
      const [id, setId] = useState<number | null>(3);
      return (
        <CrudRelationSelect
          name="tag_id"
          label="Tag"
          endpoint="/cms/tags"
          selectedLabel="Tag tersimpan"
          value={id}
          onChange={(next) => {
            setId(next);
            onChange(next);
          }}
        />
      );
    };
    renderInput(<Form />);
    expect(screen.getByText("Tag tersimpan")).toBeInTheDocument();

    await userEvent.type(screen.getByRole("combobox", { name: "Tag" }), "Tag 24");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await userEvent.click(screen.getByRole("option", { name: "Tag 24" }));

    expect(onChange).toHaveBeenLastCalledWith(24);
    expect(screen.getByText("Tag 24")).toBeInTheDocument();
  });
});

describe("date pickers", () => {
  const pick = async (...days: string[]) => {
    fireEvent.click(screen.getByRole("button", { name: "Buka kalender" }));
    for (const day of days) fireEvent.click((await screen.findAllByText(day, { selector: "[data-part=table-cell-trigger]" }))[0]!);
  };

  it("returns one date as text, and an empty text when cleared", async () => {
    const onChange = vi.fn();
    renderInput(<CrudDatePicker name="due" label="Due" value="2026-01-10" onChange={onChange} />);

    await pick("15");
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith("2026-01-15"));
    await userEvent.click(screen.getByRole("button", { name: "Hapus tanggal" }));
    expect(onChange).toHaveBeenLastCalledWith("");
  });

  it("returns several dates in order", async () => {
    const onChange = vi.fn();
    renderInput(<CrudDatesPicker name="days" label="Days" mode="multiple" value={["2026-01-20"]} onChange={onChange} />);

    await pick("15");
    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith(["2026-01-15", "2026-01-20"]));
  });
});

describe("CrudSignatureInput", () => {
  it("keeps the saved signature until the user signs again", async () => {
    const onChange = vi.fn();
    renderInput(<CrudSignatureInput label="Approval" value="data:image/png;base64,AA==" onChange={onChange} />);

    expect(screen.getByRole("img", { name: "Approval" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Sign again" }));

    expect(onChange).toHaveBeenCalledWith("");
    expect(screen.queryByRole("img", { name: "Approval" })).not.toBeInTheDocument();
  });
});

describe("CrudFormTabs", () => {
  const Form = ({ errors, submitCount, isSubmitting = false }: { errors: object; submitCount: number; isSubmitting?: boolean }) => (
    <CrudFormTabs
      errors={errors as Record<string, unknown>}
      submitCount={submitCount}
      isSubmitting={isSubmitting}
      tabs={[
        { label: "Profile", fields: ["name"], content: <input aria-label="Name" aria-invalid={"name" in errors} /> },
        { label: "Contact", fields: ["email", "phone"], content: <input aria-label="Email" aria-invalid={"email" in errors} /> },
      ]}
    />
  );
  const setup = () => {
    const { rerender } = renderWithProviders(<Form errors={{}} submitCount={0} />);
    return (props: React.ComponentProps<typeof Form>) => rerender(<Form {...props} />);
  };
  const isOpen = (name: RegExp) => screen.getByRole("tab", { name }).getAttribute("aria-selected") === "true";

  it("opens the tab with the first mistake and moves the focus there", async () => {
    const update = setup();
    update({ errors: { email: {}, phone: {} }, submitCount: 1 });

    await waitFor(() => expect(isOpen(/Contact, 2 to fix/)).toBe(true));
    await waitFor(() => expect(screen.getByLabelText("Email")).toHaveFocus());
  });

  it("stays put when the open tab has a mistake too, and while mistakes are being fixed", async () => {
    const update = setup();
    update({ errors: { name: {}, email: {} }, submitCount: 1 });
    expect(isOpen(/Profile/)).toBe(true);

    update({ errors: { email: {} }, submitCount: 1 });
    expect(isOpen(/Profile/)).toBe(true);
    update({ errors: { email: {} }, submitCount: 2 });
    await waitFor(() => expect(isOpen(/Contact/)).toBe(true));
  });

  it("also reacts to mistakes found by the server", async () => {
    const update = setup();
    update({ errors: {}, submitCount: 1, isSubmitting: true });
    expect(isOpen(/Profile/)).toBe(true);
    update({ errors: { email: {} }, submitCount: 1, isSubmitting: false });

    await waitFor(() => expect(isOpen(/Contact/)).toBe(true));
  });

  it("keeps what was typed in other tabs", async () => {
    setup();
    await userEvent.type(screen.getByLabelText("Name"), "Budi");
    await userEvent.click(screen.getByRole("tab", { name: "Contact" }));
    await userEvent.click(screen.getByRole("tab", { name: "Profile" }));

    expect(screen.getByLabelText("Name")).toHaveValue("Budi");
  });

  it("counts every mistake in a list", () => {
    const rows = Object.assign([{ name: {}, qty: {} }, undefined, { name: {} }], { root: { message: "x" } });
    renderWithProviders(
      <CrudFormTabs
        errors={{ items: rows }}
        submitCount={0}
        isSubmitting={false}
        tabs={[{ label: "Items", fields: ["items"], content: null }]}
      />
    );
    expect(screen.getByRole("tab", { name: /Items, 4 to fix/ })).toBeInTheDocument();
  });
});

describe("CrudFormList", () => {
  const List = ({ isRequired = false }: { isRequired?: boolean }) => {
    const { control, register } = useForm({ defaultValues: { items: [{ name: "First" }] } });
    const { fields, append, remove } = useFieldArray({ control, name: "items" });
    return (
      <CrudFormList
        title="Items"
        itemLabel="Item"
        rows={fields}
        isRequired={isRequired}
        onAdd={() => append({ name: "" })}
        onRemove={remove}
      >
        {(index) => <input aria-label="Name" {...register(`items.${index}.name`)} />}
      </CrudFormList>
    );
  };

  it("adds rows, and keeps the right values when one is removed", async () => {
    renderWithProviders(<List />);
    await userEvent.click(screen.getByRole("button", { name: "Add item" }));
    await userEvent.type(screen.getAllByLabelText("Name")[1]!, "Second");
    await userEvent.click(screen.getByRole("button", { name: "Remove item 1" }));

    expect(screen.getByLabelText("Name")).toHaveValue("Second");
    expect(screen.getByRole("group", { name: "Item 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add item" })).toHaveFocus();
  });

  it("can be emptied, unless a row is required", async () => {
    const { unmount } = renderWithProviders(<List />);
    await userEvent.click(screen.getByRole("button", { name: "Remove item 1" }));
    expect(screen.getByText("No items yet.")).toBeInTheDocument();
    unmount();

    renderWithProviders(<List isRequired />);
    expect(screen.getByRole("button", { name: "Remove item 1" })).toBeDisabled();
  });
});

describe("CrudDetailSections", () => {
  const Address = () => <output>{useLocation().search}</output>;
  const show = (path: string) =>
    renderWithProviders(
      <MemoryRouter initialEntries={[path]}>
        <CrudDetailSections
          tabs={[
            { label: "General", content: "Isi umum" },
            { label: "Contact info", content: "Isi kontak" },
          ]}
        />
        <Address />
      </MemoryRouter>
    );

  it("opens a tab on click and remembers it in the address", async () => {
    show("/detail/1?from=list");
    expect(screen.getByText("Isi umum")).toBeVisible();
    await userEvent.click(screen.getByRole("tab", { name: "Contact info" }));

    expect(screen.getByRole("tabpanel", { name: "Contact info" })).toHaveTextContent("Isi kontak");
    expect(screen.getByRole("status")).toHaveTextContent("?from=list&tab=contact-info");
  });

  it.each([
    ["/detail/1?tab=contact-info", "Contact info"],
    ["/detail/1?tab=unknown", "General"],
  ])("opens %s on the %s tab", (path, name) => {
    show(path);
    expect(screen.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");
  });
});
