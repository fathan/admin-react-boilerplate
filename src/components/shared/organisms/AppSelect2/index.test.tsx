import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, afterEach } from "vitest";

import { Provider as ChakraProvider } from "@/components/ui/provider";
import { AppSelect2, Select2Option } from "."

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
});
