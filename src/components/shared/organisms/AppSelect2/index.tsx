import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Select, {
  components,
  GroupBase,
  MenuListProps,
  MultiValue,
  SingleValue,
  StylesConfig,
} from "react-select";
import CreatableSelect from "react-select/creatable";
import { Flex, Spinner } from "@chakra-ui/react";
import { useInfiniteQuery, useQueries } from "@tanstack/react-query";
import { Control, Controller } from "react-hook-form";
import type { AxiosInstance } from "axios";

import UIFormField from "@/components/shared/molecules/UIFormField";
import { api } from "@/services/api";

// ─── Types ───────────────────────────────────────────────────────────

export type Select2Id = string | number;

export type Select2Option = {
  label: string;
  value: Select2Id;
  /** Data tambahan dari API, dikembalikan utuh ke onChange */
  [extra: string]: unknown;
};

export type Select2PageResult = {
  options: Select2Option[];
  hasMore: boolean;
};

export type Select2Fetcher = (params: {
  search: string;
  page: number;
  pageSize: number;
}) => Promise<Select2PageResult>;

export type Select2Value = Select2Option | Select2Option[] | null;

/** Nilai yang diterima komponen: objek penuh, atau id saja (mis. dari database) */
export type Select2Input = Select2Value | Select2Id | Select2Id[];

export type AppSelect2Props = {
  name?: string;
  label?: string;
  helperText?: ReactNode;
  error?: string;
  isRequired?: boolean;
  placeholder?: string;

  /** Pilihan statis. Dipakai jika `fetcher` dan `endpoint` tidak diisi. */
  options?: Select2Option[];
  /** Pilihan dari API (AJAX). Mendukung search dan infinite scroll per halaman. */
  fetcher?: Select2Fetcher;
  /**
   * Key cache react-query. Default: ["app-select2", endpoint].
   * Untuk refresh data dari luar, panggil `queryClient.invalidateQueries({ queryKey })`
   * dengan prefix key yang sama.
   */
  queryKey?: readonly unknown[];
  /** Durasi data dianggap segar (ms) sebelum diambil ulang. Default 60000. */
  staleTime?: number;

  /**
   * Alternatif `fetcher`: GET ke endpoint ini (lewat instance `api`).
   * Jika `fetcher` juga diisi, `fetcher` yang dipakai.
   * Jika `value` berupa id, label diambil dengan GET `${endpoint}/${id}`.
   */
  endpoint?: string;
  /** Field objek item untuk label. Default: "label" */
  labelKey?: string;
  /** Field objek item untuk value. Default: "value" */
  valueKey?: string;
  /** Path array di response, mis. "data.items". Default: response itu sendiri */
  listPath?: string;
  /** Path boolean hasMore di response, mis. "data.hasMore". Jika kosong, dihitung dari panjang data >= pageSize */
  hasMorePath?: string;
  /** Nama query parameter untuk pencarian. Default: "search" */
  searchParam?: string;
  /** Query parameter tambahan untuk endpoint */
  params?: Record<string, unknown>;
  /**
   * Instance axios untuk request endpoint. Default: `api` (ikut mengirim token).
   * Untuk host eksternal, pakai instance terpisah agar token tidak ikut terkirim.
   */
  client?: AxiosInstance;
  /** Saring hasil AJAX di sisi klien berdasarkan label (untuk endpoint tanpa dukungan pencarian) */
  filterLocally?: boolean;
  /** Pencarian AJAX baru dikirim setelah pengguna mengetik minimal N karakter. Default 0. */
  minSearchLength?: number;

  /** Tampilan kustom setiap opsi, mis. menambahkan subtitle */
  formatOptionLabel?: (option: Select2Option) => ReactNode;

  /** Matikan select (mis. menunggu field induk diisi). Default true. */
  enabled?: boolean;
  /**
   * Saat nilai ini berubah (dibandingkan lewat JSON), pilihan di-reset.
   * Cocok untuk select dependen, mis. `resetOn={provinsi?.value}`.
   */
  resetOn?: unknown;
  /** Label untuk nilai tunggal berupa id, jika label tidak ada di daftar dan tidak bisa diambil dari endpoint */
  initialLabel?: string;

  /** Pilih lebih dari satu item */
  multiple?: boolean;
  /** Tampilkan kolom pencarian (default: true) */
  searchable?: boolean;
  /** Tagging: user bisa membuat item baru dengan mengetik lalu Enter */
  creatable?: boolean;
  formatCreateLabel?: (input: string) => string;
  isClearable?: boolean;
  isDisabled?: boolean;
  /** Jumlah item per halaman (AJAX) atau per muatan (statis). Default 20. */
  pageSize?: number;
  /** Debounce pencarian AJAX dalam ms. Default 300. */
  debounceTime?: number;

  /** Mode terkontrol. Bisa berupa objek penuh atau id saja. */
  value?: Select2Input;
  /** Nilai awal untuk mode tidak terkontrol */
  defaultValue?: Select2Value;
  onChange?: (value: Select2Value) => void;
  onBlur?: () => void;

  /** Hubungkan dengan react-hook-form */
  control?: Control<any>;

  /**
   * Class wrapper field. Default `w-full`.
   * Isi dengan class lain (mis. `w-52`) untuk mengatur lebar sendiri;
   * sertakan `w-full` secara eksplisit jika ingin tetap full width plus class lain.
   */
  className?: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────

const stripMeta = (option: Select2Option): Select2Option => {
  const { __isNew__, ...rest } = option as Select2Option & { __isNew__?: boolean };
  void __isNew__;
  return rest;
};

const normalizeValue = (
  next: SingleValue<Select2Option> | MultiValue<Select2Option>,
): Select2Value => {
  if (Array.isArray(next)) return next.map(stripMeta);
  return next ? stripMeta(next as Select2Option) : null;
};

const emptyValue = (multiple: boolean): Select2Value => (multiple ? [] : null);

const isId = (item: unknown): item is Select2Id =>
  typeof item === "string" || typeof item === "number";

/** Selalu mengembalikan daftar, baik nilai tunggal, array, maupun kosong */
const toList = (raw: Select2Input | undefined): (Select2Option | Select2Id)[] => {
  if (raw === null || raw === undefined) return [];
  if (Array.isArray(raw)) return raw;
  return [raw];
};

/** Ambil nilai dari objek dengan path bertitik, mis. "data.items" */
const getByPath = (source: unknown, path?: string): unknown => {
  if (!path) return source;
  return path
    .split(".")
    .reduce<unknown>(
      (acc, key) =>
        acc && typeof acc === "object" ? (acc as Record<string, unknown>)[key] : undefined,
      source,
    );
};

/** Ubah satu item dari API menjadi opsi */
const mapItem = (raw: unknown, labelKey: string, valueKey: string): Select2Option => {
  const item = raw as Record<string, unknown>;
  return {
    ...item,
    label: String(item[labelKey]),
    value: item[valueKey] as Select2Id,
  };
};

/** Pesan error dari interceptor `api` ({ message }) atau error biasa */
const errorMessage = (error: unknown): string => {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "Gagal memuat data";
};

type EndpointConfig = {
  endpoint: string;
  labelKey: string;
  valueKey: string;
  listPath?: string;
  hasMorePath?: string;
  searchParam: string;
  params?: Record<string, unknown>;
  client: AxiosInstance;
};

/** Membuat fetcher dari konfigurasi endpoint */
const createEndpointFetcher =
  (config: EndpointConfig): Select2Fetcher =>
  async ({ search, page, pageSize }) => {
    const { data } = await config.client.get(config.endpoint, {
      params: {
        ...config.params,
        [config.searchParam]: search.trim() || undefined,
        page,
        limit: pageSize,
      },
    });

    const list = getByPath(data, config.listPath);
    if (!Array.isArray(list)) {
      throw new Error(`listPath "${config.listPath ?? ""}" tidak menghasilkan array`);
    }

    const options = list.map((raw) => mapItem(raw, config.labelKey, config.valueKey));

    const hasMore = config.hasMorePath
      ? !!getByPath(data, config.hasMorePath)
      : list.length >= pageSize;

    return { options, hasMore };
  };

// ─── Infinite scroll context & MenuList ──────────────────────────────

type InfiniteContextValue = {
  canLoadMore: boolean;
  isLoadingMore: boolean;
  loadMore: () => void;
  /** Berubah setiap daftar bertambah / search berubah, untuk memicu pengecekan ulang */
  marker: number;
};

const InfiniteContext = createContext<InfiniteContextValue | null>(null);

/** Elemen tak terlihat di bawah daftar. Saat terlihat, minta halaman berikutnya. */
const LoadMoreSentinel = ({
  onVisible,
  marker,
}: {
  onVisible: () => void;
  marker: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onVisible);
  callbackRef.current = onVisible;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) callbackRef.current();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [marker]);

  return <div ref={ref} style={{ height: 1 }} />;
};

/** MenuList custom: menambah sentinel dan spinner untuk infinite scroll */
const InfiniteMenuList = (props: MenuListProps<Select2Option, boolean, GroupBase<Select2Option>>) => {
  const ctx = useContext(InfiniteContext);

  return (
    <components.MenuList {...props}>
      {props.children}
      {ctx?.isLoadingMore && (
        <Flex justify="center" py={2}>
          <Spinner size="sm" />
        </Flex>
      )}
      {ctx?.canLoadMore && !ctx.isLoadingMore && (
        <LoadMoreSentinel onVisible={ctx.loadMore} marker={ctx.marker} />
      )}
    </components.MenuList>
  );
};

// ─── Styles (selaras dengan token Chakra) ────────────────────────────

const buildStyles = (invalid: boolean): StylesConfig<Select2Option, boolean> => {
  const borderIdle = invalid ? "var(--chakra-colors-border-error)" : "var(--chakra-colors-border)";
  const borderFocus = invalid ? "var(--chakra-colors-border-error)" : "var(--chakra-colors-primary-500)";

  return {
    control: (base, state) => ({
      ...base,
      minHeight: 40,
      borderRadius: 6,
      fontSize: 14,
      backgroundColor: state.isDisabled ? "var(--chakra-colors-bg-muted)" : "var(--chakra-colors-bg-panel)",
      borderColor: state.isFocused ? borderFocus : borderIdle,
      boxShadow: state.isFocused ? `0 0 0 1px ${borderFocus}` : "none",
      "&:hover": { borderColor: state.isFocused ? borderFocus : "var(--chakra-colors-border-emphasized)" },
    }),
    menu: (base) => ({
      ...base,
      zIndex: 1500,
      borderRadius: 8,
      overflow: "hidden",
      fontSize: 14,
      backgroundColor: "var(--chakra-colors-bg-panel)",
      border: "1px solid var(--chakra-colors-border)",
    }),
    input: (base) => ({ ...base, color: "var(--chakra-colors-fg)" }),
    singleValue: (base, state) => ({ ...base, color: state.isDisabled ? "var(--chakra-colors-fg-muted)" : "var(--chakra-colors-fg)" }),
    indicatorSeparator: (base) => ({ ...base, backgroundColor: "var(--chakra-colors-border)" }),
    option: (base, state) => ({
      ...base,
      cursor: "pointer",
      backgroundColor: state.isSelected
        ? "var(--chakra-colors-primary-500)"
        : state.isFocused
          ? "var(--chakra-colors-primary-subtle)"
          : "transparent",
      color: state.isSelected ? "#ffffff" : "var(--chakra-colors-fg)",
    }),
    multiValue: (base) => ({
      ...base,
      backgroundColor: "var(--chakra-colors-primary-subtle)",
      borderRadius: 4,
    }),
    multiValueLabel: (base) => ({ ...base, color: "var(--chakra-colors-primary-fg)" }),
    placeholder: (base) => ({ ...base, color: "var(--chakra-colors-fg-muted)" }),
  };
};

// ─── Core (tanpa react-hook-form) ────────────────────────────────────

const Select2Core = ({
  name,
  label,
  helperText,
  error,
  isRequired,
  placeholder = "Pilih...",
  options,
  fetcher,
  queryKey,
  staleTime = 60_000,
  endpoint,
  labelKey = "label",
  valueKey = "value",
  listPath,
  hasMorePath,
  searchParam = "search",
  params,
  client = api,
  filterLocally = false,
  minSearchLength = 0,
  formatOptionLabel,
  enabled = true,
  resetOn,
  initialLabel,
  multiple = false,
  searchable = true,
  creatable = false,
  formatCreateLabel,
  isClearable = true,
  isDisabled = false,
  pageSize = 20,
  debounceTime = 300,
  value,
  defaultValue,
  onChange,
  onBlur,
  className = "w-full",
}: AppSelect2Props) => {
  const [internal, setInternal] = useState<Select2Value>(
    defaultValue ?? emptyValue(multiple),
  );
  const rawValue: Select2Input = value !== undefined ? value : internal;

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(pageSize);

  // `fetcher` diprioritaskan; jika tidak ada, pakai `endpoint`
  const activeFetcher: Select2Fetcher | undefined =
    fetcher ??
    (endpoint
      ? createEndpointFetcher({
          endpoint,
          labelKey,
          valueKey,
          listPath,
          hasMorePath,
          searchParam,
          params,
          client,
        })
      : undefined);

  const isAjax = !!activeFetcher;

  // Debounce pencarian untuk AJAX
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), debounceTime);
    return () => clearTimeout(timer);
  }, [search, debounceTime]);

  const trimmedSearch = search.trim();
  const trimmedDebounced = debouncedSearch.trim();
  // Jumlah karakter belum cukup untuk memicu pencarian
  const belowMinChars =
    isAjax && minSearchLength > 0 && trimmedSearch.length > 0 && trimmedSearch.length < minSearchLength;
  const belowMinDebounced =
    minSearchLength > 0 && trimmedDebounced.length > 0 && trimmedDebounced.length < minSearchLength;

  const queryActive = isAjax && menuOpen && enabled && !belowMinDebounced;

  // ── AJAX: infinite query per halaman ──
  const query = useInfiniteQuery({
    queryKey: [
      ...(queryKey ?? ["app-select2", endpoint ?? "fetcher"]),
      debouncedSearch,
      pageSize,
      params ?? null,
    ],
    queryFn: ({ pageParam }) =>
      activeFetcher!({ search: debouncedSearch, page: pageParam, pageSize }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    enabled: queryActive,
    staleTime,
  });

  const ajaxOptions = useMemo(
    () => query.data?.pages.flatMap((page) => page.options) ?? [],
    [query.data],
  );

  // ── AJAX: saring lokal (opsional) ──
  const ajaxShown = useMemo(() => {
    const keyword = trimmedSearch.toLowerCase();
    if (!filterLocally || !keyword) return ajaxOptions;
    return ajaxOptions.filter((option) => option.label.toLowerCase().includes(keyword));
  }, [ajaxOptions, filterLocally, trimmedSearch]);

  // ── Statis: filter lalu tampilkan per muatan ──
  const filteredStatic = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const all = options ?? [];
    if (!keyword) return all;
    return all.filter((option) => option.label.toLowerCase().includes(keyword));
  }, [options, search]);

  const shownOptions = isAjax
    ? ajaxShown
    : filteredStatic.slice(0, visibleCount);

  const canLoadMore = isAjax
    ? !!query.hasNextPage && queryActive
    : filteredStatic.length > visibleCount;

  const isLoadingMore = isAjax && query.isFetchingNextPage;

  const loadMore = () => {
    if (isAjax) {
      if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
    } else {
      setVisibleCount((count) => count + pageSize);
    }
  };

  const contextValue: InfiniteContextValue = {
    canLoadMore,
    isLoadingMore,
    loadMore,
    marker: shownOptions.length,
  };

  // ── Label nilai berupa id ──
  const knownById = new Map<Select2Id, Select2Option>();
  [...(options ?? []), ...ajaxOptions].forEach((option) => knownById.set(option.value, option));

  const pendingIds = toList(rawValue).filter(isId);
  const missingIds = pendingIds.filter((id) => !knownById.has(id));

  const detailQueries = useQueries({
    queries: missingIds.map((id) => ({
      queryKey: ["app-select2-item", endpoint ?? "", String(id)],
      queryFn: async () => {
        const { data } = await client.get(`${endpoint}/${id}`);
        return mapItem(data, labelKey, valueKey);
      },
      enabled: !!endpoint,
      staleTime,
    })),
  });

  const detailById = new Map<Select2Id, Select2Option>();
  missingIds.forEach((id, index) => {
    const detail = detailQueries[index]?.data;
    if (detail) detailById.set(id, detail);
  });

  const resolveItem = (item: Select2Option | Select2Id, total: number): Select2Option => {
    if (!isId(item)) return item;
    return (
      knownById.get(item) ??
      detailById.get(item) ?? {
        label: initialLabel && total === 1 ? initialLabel : String(item),
        value: item,
      }
    );
  };

  const items = toList(rawValue);
  const displayValue: Select2Value = multiple
    ? items.map((item) => resolveItem(item, items.length))
    : items[0] !== undefined
      ? resolveItem(items[0], items.length)
      : null;

  // ── Perubahan nilai ──
  const commit = (next: Select2Value) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const handleChange = (next: SingleValue<Select2Option> | MultiValue<Select2Option>) => {
    commit(normalizeValue(next));
  };

  // Reset pilihan saat `resetOn` berubah (bukan saat pertama kali render)
  const resetKey = JSON.stringify(resetOn ?? null);
  const prevResetKey = useRef(resetKey);
  useEffect(() => {
    if (prevResetKey.current === resetKey) return;
    prevResetKey.current = resetKey;
    if (items.length > 0) commit(emptyValue(multiple));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const handleInputChange = (input: string, meta: { action: string }) => {
    if (meta.action === "input-change") {
      setSearch(input);
      setVisibleCount(pageSize);
    }
    if (meta.action === "set-value" || meta.action === "input-blur" || meta.action === "menu-close") {
      setSearch("");
      setVisibleCount(pageSize);
    }
  };

  const isInvalid = !!error;

  const noOptionsMessage = () => {
    if (belowMinChars) return `Ketik minimal ${minSearchLength} karakter`;
    if (isAjax && query.isError) {
      return (
        <span>
          {errorMessage(query.error)}{" "}
          <button
            type="button"
            className="cursor-pointer text-primary-600 dark:text-primary-400 underline"
            onClick={() => query.refetch()}
          >
            Coba lagi
          </button>
        </span>
      );
    }
    return "Tidak ada data";
  };

  const sharedProps = {
    inputId: name,
    name,
    placeholder,
    isDisabled: isDisabled || !enabled,
    isClearable,
    isSearchable: searchable,
    isMulti: multiple,
    value: displayValue,
    options: shownOptions,
    filterOption: null,
    inputValue: search,
    onInputChange: handleInputChange,
    onMenuOpen: () => setMenuOpen(true),
    onMenuClose: () => setMenuOpen(false),
    onChange: handleChange,
    onBlur,
    isLoading: queryActive && (query.isPending || query.isFetching) && !isLoadingMore,
    loadingMessage: () => "Memuat data...",
    noOptionsMessage,
    formatOptionLabel: formatOptionLabel ? (option: Select2Option) => formatOptionLabel(option) : undefined,
    closeMenuOnSelect: !multiple,
    hideSelectedOptions: multiple,
    menuPortalTarget: typeof document !== "undefined" ? document.body : undefined,
    components: { MenuList: InfiniteMenuList },
    styles: buildStyles(isInvalid),
    classNamePrefix: "app-select2",
    "aria-invalid": isInvalid || undefined,
    "aria-required": isRequired || undefined,
    "aria-label": label ?? placeholder,
    // Container react-select harus full width agar mengikuti lebar wrapper (className)
    className: "w-full",
  } as const;

  return (
    <UIFormField
      label={label}
      error={error}
      helperText={helperText}
      isRequired={isRequired}
      className={className}
    >
      <InfiniteContext.Provider value={contextValue}>
        {creatable ? (
          <CreatableSelect<Select2Option, boolean, GroupBase<Select2Option>>
            {...sharedProps}
            formatCreateLabel={formatCreateLabel ?? ((input) => `Tambah "${input}"`)}
          />
        ) : (
          <Select<Select2Option, boolean, GroupBase<Select2Option>> {...sharedProps} />
        )}
      </InfiniteContext.Provider>
    </UIFormField>
  );
};

// ─── Public component (opsional react-hook-form) ─────────────────────

/**
 * Select gaya Select2: statis, AJAX, infinite scroll (pagination), pencarian,
 * dan tagging. Bisa dipakai tanpa form atau dengan `control` react-hook-form.
 */
export function AppSelect2(props: AppSelect2Props) {
  const { control, name, multiple = false, ...rest } = props;

  if (control && name) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <Select2Core
            {...rest}
            name={name}
            multiple={multiple}
            value={field.value ?? emptyValue(multiple)}
            onChange={(next) => {
              field.onChange(next);
              rest.onChange?.(next);
            }}
            onBlur={field.onBlur}
            error={fieldState.error?.message ?? rest.error}
          />
        )}
      />
    );
  }

  return <Select2Core {...rest} name={name} multiple={multiple} />;
}

export default AppSelect2;
