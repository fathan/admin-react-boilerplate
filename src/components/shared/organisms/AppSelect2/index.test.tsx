import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, afterEach } from "vitest";
import { useState } from "react";

import { Provider as ChakraProvider } from "@/components/ui/provider";
import { AppSelect2, Select2Option } from "."
import { api } from "@/services/api";

vi.mock("@/services/api", () => ({
  api: { get: vi.fn() },
}));

const renderSelect = (ui: React.ReactElement) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <ChakraProvider>
      <QueryClientProvider client={client}>{ui}</QueryClientProvider>
    </ChakraProvider>,
  );
};

const openMenu = () => {
  const input = screen.getByRole("combobox");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  return input;
};

const staticOptions: Select2Option[] = [
  { label: "Jakarta", value: "jkt" },
  { label: "Bandung", value: "bdg" },
  { label: "Surabaya", value: "sby" },
];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AppSelect2", () => {
  it("shows placeholder and label", () => {
    renderSelect(
      <AppSelect2 label="Kota" placeholder="Pilih kota" options={staticOptions} />,
    );

    expect(screen.getByText("Kota")).toBeInTheDocument();
    expect(screen.getByText("Pilih kota")).toBeInTheDocument();
  });

  it("static: shows options when opened", () => {
    renderSelect(<AppSelect2 options={staticOptions} />);

    openMenu();

    expect(screen.getByText("Jakarta")).toBeInTheDocument();
    expect(screen.getByText("Bandung")).toBeInTheDocument();
  });

  it("static: search filters options by text", () => {
    renderSelect(<AppSelect2 options={staticOptions} />);

    const input = openMenu();
    fireEvent.change(input, { target: { value: "sur" } });

    expect(screen.getByText("Surabaya")).toBeInTheDocument();
    expect(screen.queryByText("Jakarta")).not.toBeInTheDocument();
  });

  it("static: selecting an option calls onChange with the option", () => {
    const onChange = vi.fn();
    renderSelect(<AppSelect2 options={staticOptions} onChange={onChange} />);

    openMenu();
    fireEvent.click(screen.getByText("Bandung"));

    expect(onChange).toHaveBeenCalledWith({ label: "Bandung", value: "bdg" });
  });

  it("ajax: calls fetcher with search text after debounce", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      options: [{ label: "Budi", value: 1 }],
      hasMore: false,
    });

    renderSelect(
      <AppSelect2 fetcher={fetcher} queryKey={["test-search"]} debounceTime={0} />,
    );

    const input = openMenu();
    await waitFor(() => expect(fetcher).toHaveBeenCalled());
    expect(fetcher).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: "", page: 1 }),
    );

    fireEvent.change(input, { target: { value: "bu" } });

    await waitFor(() =>
      expect(fetcher).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: "bu" }),
      ),
    );
    expect(await screen.findByText("Budi")).toBeInTheDocument();
  });

  it("infinite scroll: requests the next page when the sentinel is visible", async () => {
    // Stub IntersectionObserver: langsung dianggap terlihat
    class FakeObserver {
      constructor(private cb: IntersectionObserverCallback) {}
      observe(target: Element) {
        this.cb(
          [{ isIntersecting: true, target } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", FakeObserver);

    const fetcher = vi.fn(async ({ page }: { page: number }) => ({
      options: [{ label: `Item ${page}`, value: page }],
      hasMore: page < 2,
    }));

    renderSelect(
      <AppSelect2 fetcher={fetcher} queryKey={["test-infinite"]} debounceTime={0} />,
    );

    openMenu();

    await waitFor(() =>
      expect(fetcher).toHaveBeenCalledWith(expect.objectContaining({ page: 2 })),
    );
    expect(await screen.findByText("Item 2")).toBeInTheDocument();
  });

  it("tagging: creates a new option from typed text on Enter", () => {
    const onChange = vi.fn();
    renderSelect(
      <AppSelect2 multiple creatable options={staticOptions} onChange={onChange} />,
    );

    const input = openMenu();
    fireEvent.change(input, { target: { value: "Medan" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onChange).toHaveBeenCalledWith([{ label: "Medan", value: "Medan" }]);
  });

  it("endpoint: fetches with search param, maps labelKey/valueKey and listPath", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: {
        data: {
          items: [{ name: "Budi", id: 7, status: "active" }],
          hasMore: false,
        },
      },
    });

    renderSelect(
      <AppSelect2
        endpoint="/cms/users"
        labelKey="name"
        valueKey="id"
        listPath="data.items"
        hasMorePath="data.hasMore"
        searchParam="q"
        params={{ status: "active" }}
        queryKey={["test-endpoint"]}
        debounceTime={0}
      />,
    );

    const input = openMenu();
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith(
        "/cms/users",
        expect.objectContaining({
          params: expect.objectContaining({ status: "active", page: 1, limit: 20 }),
        }),
      ),
    );

    fireEvent.change(input, { target: { value: "bu" } });
    await waitFor(() =>
      expect(api.get).toHaveBeenLastCalledWith(
        "/cms/users",
        expect.objectContaining({
          params: expect.objectContaining({ q: "bu", status: "active" }),
        }),
      ),
    );
    expect(await screen.findByText("Budi")).toBeInTheDocument();
  });

  it("endpoint: fetcher takes priority when both are given", async () => {
    vi.mocked(api.get).mockClear();
    const fetcher = vi.fn().mockResolvedValue({ options: [], hasMore: false });

    renderSelect(
      <AppSelect2
        endpoint="/cms/users"
        fetcher={fetcher}
        queryKey={["test-priority"]}
        debounceTime={0}
      />,
    );

    openMenu();
    await waitFor(() => expect(fetcher).toHaveBeenCalled());
    expect(api.get).not.toHaveBeenCalled();
  });

  it("endpoint: uses the custom client when given (not the shared api)", async () => {
    vi.mocked(api.get).mockClear();
    const client = {
      get: vi.fn().mockResolvedValue({ data: [{ email: "a@x.id", id: 1 }] }),
    } as unknown as import("axios").AxiosInstance;

    renderSelect(
      <AppSelect2
        endpoint="https://example.test/users"
        client={client}
        labelKey="email"
        valueKey="id"
        queryKey={["test-client"]}
        debounceTime={0}
      />,
    );

    openMenu();
    expect(await screen.findByText("a@x.id")).toBeInTheDocument();
    expect(client.get).toHaveBeenCalled();
    expect(api.get).not.toHaveBeenCalled();
  });

  it("error: shows server message and retry button, retry refetches", async () => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.get).mockRejectedValue({ message: "Server mati", status: 500 });

    renderSelect(
      <AppSelect2
        endpoint="/cms/users"
        queryKey={["test-error"]}
        debounceTime={0}
      />,
    );

    openMenu();
    expect(await screen.findByText(/Server mati/)).toBeInTheDocument();
    const callsBefore = vi.mocked(api.get).mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    await waitFor(() =>
      expect(vi.mocked(api.get).mock.calls.length).toBeGreaterThan(callsBefore),
    );
  });

  it("endpoint: requests next page when sentinel is visible and hasMore is derived from pageSize", async () => {
    class FakeObserver {
      constructor(private cb: IntersectionObserverCallback) {}
      observe(target: Element) {
        this.cb(
          [{ isIntersecting: true, target } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", FakeObserver);

    vi.mocked(api.get).mockReset();
    vi.mocked(api.get).mockImplementation(async (_url, config) => {
      const page = (config as { params: { page: number } }).params.page;
      return {
        data: [
          { id: page * 10 + 1, email: `p${page}a@x.id` },
          { id: page * 10 + 2, email: `p${page}b@x.id` },
        ],
      };
    });

    renderSelect(
      <AppSelect2
        endpoint="/cms/users"
        labelKey="email"
        valueKey="id"
        pageSize={2}
        queryKey={["test-endpoint-page"]}
        debounceTime={0}
      />,
    );

    openMenu();
    await waitFor(() =>
      expect(api.get).toHaveBeenCalledWith(
        "/cms/users",
        expect.objectContaining({ params: expect.objectContaining({ page: 2 }) }),
      ),
    );
    expect(await screen.findByText("p2a@x.id")).toBeInTheDocument();
  });

  it("value as id: label is fetched from endpoint/:id", async () => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.get).mockImplementation(async (url) => {
      if (url === "/cms/users/7") return { data: { id: 7, name: "Budi Santoso" } };
      return { data: [] };
    });

    renderSelect(
      <AppSelect2
        endpoint="/cms/users"
        labelKey="name"
        valueKey="id"
        value={7}
        queryKey={["test-detail"]}
      />,
    );

    expect(await screen.findByText("Budi Santoso")).toBeInTheDocument();
  });

  it("value as id: initialLabel is used when no other source exists", () => {
    renderSelect(
      <AppSelect2 options={staticOptions} value="bdg" initialLabel="Bandung" />,
    );

    expect(screen.getByText("Bandung")).toBeInTheDocument();
  });

  it("minSearchLength: does not search until enough characters are typed", async () => {
    const fetcher = vi.fn().mockResolvedValue({ options: [], hasMore: false });

    renderSelect(
      <AppSelect2
        fetcher={fetcher}
        minSearchLength={3}
        queryKey={["test-min"]}
        debounceTime={0}
      />,
    );

    const input = openMenu();
    fireEvent.change(input, { target: { value: "ab" } });

    expect(await screen.findByText("Ketik minimal 3 karakter")).toBeInTheDocument();
    expect(fetcher).not.toHaveBeenCalledWith(expect.objectContaining({ search: "ab" }));
  });

  it("filterLocally: narrows AJAX results by label on the client", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      options: [
        { label: "Budi", value: 1 },
        { label: "Ani", value: 2 },
      ],
      hasMore: false,
    });

    renderSelect(
      <AppSelect2
        fetcher={fetcher}
        filterLocally
        queryKey={["test-local"]}
        debounceTime={0}
      />,
    );

    const input = openMenu();
    expect(await screen.findByText("Ani")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "bu" } });

    expect(screen.getByText("Budi")).toBeInTheDocument();
    expect(screen.queryByText("Ani")).not.toBeInTheDocument();
  });

  it("enabled=false: select is disabled", () => {
    renderSelect(<AppSelect2 options={staticOptions} enabled={false} />);

    expect(document.querySelector("input.app-select2__input")).toBeDisabled();
  });

  it("resetOn: clears selection when the watched value changes", () => {
    const onChange = vi.fn();
    const Dependent = () => {
      const [province, setProvince] = useState("a");
      return (
        <>
          <button type="button" onClick={() => setProvince("b")}>
            ganti provinsi
          </button>
          <AppSelect2
            options={staticOptions}
            value={{ label: "Jakarta", value: "jkt" }}
            resetOn={province}
            onChange={onChange}
          />
        </>
      );
    };

    renderSelect(<Dependent />);
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "ganti provinsi" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("formatOptionLabel: renders custom option content", () => {
    renderSelect(
      <AppSelect2
        options={staticOptions}
        formatOptionLabel={(option) => `★ ${option.label}`}
      />,
    );

    openMenu();
    expect(screen.getByText("★ Jakarta")).toBeInTheDocument();
  });

  it("aria: sets aria-invalid when there is an error", () => {
    renderSelect(<AppSelect2 options={staticOptions} error="Wajib diisi" />);

    expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true");
  });
});
