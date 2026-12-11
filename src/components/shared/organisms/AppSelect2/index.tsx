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
import { useInfiniteQuery } from "@tanstack/react-query";
import { Control, Controller, FieldValues } from "react-hook-form";

import UIFormField from "@/components/shared/molecules/UIFormField";

// ─── Types ───────────────────────────────────────────────────────────

export type Select2Option = {
  label: string;
  value: string | number;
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

export type AppSelect2Props = {
  name?: string;
  label?: string;
  helperText?: ReactNode;
  error?: string;
  isRequired?: boolean;
  placeholder?: string;

  /** Pilihan statis. Dipakai jika `fetcher` tidak diisi. */
  options?: Select2Option[];
  /** Pilihan dari API (AJAX). Mendukung search dan infinite scroll per halaman. */
  fetcher?: Select2Fetcher;
  /** Key cache react-query. Wajib unik per select AJAX. */
  queryKey?: readonly unknown[];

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

  /** Mode terkontrol */
  value?: Select2Value;
  /** Nilai awal untuk mode tidak terkontrol */
  defaultValue?: Select2Value;
  onChange?: (value: Select2Value) => void;
  onBlur?: () => void;

  /** Hubungkan dengan react-hook-form */
  control?: Control<any>;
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
  const borderIdle = invalid ? "#ef4444" : "#e2e8f0";
  const borderFocus = invalid ? "#ef4444" : "#3b82f6";

  return {
    control: (base, state) => ({
      ...base,
      minHeight: 40,
      borderRadius: 6,
      fontSize: 14,
      borderColor: state.isFocused ? borderFocus : borderIdle,
      boxShadow: state.isFocused ? `0 0 0 1px ${borderFocus}` : "none",
      "&:hover": { borderColor: state.isFocused ? borderFocus : "#cbd5e1" },
    }),
    menu: (base) => ({
      ...base,
      zIndex: 1500,
      borderRadius: 8,
      overflow: "hidden",
      fontSize: 14,
    }),
    option: (base, state) => ({
      ...base,
      cursor: "pointer",
      backgroundColor: state.isSelected
        ? "#3b82f6"
        : state.isFocused
          ? "#eff6ff"
          : "transparent",
      color: state.isSelected ? "#ffffff" : "#1f2937",
    }),
    multiValue: (base) => ({
      ...base,
      backgroundColor: "#eff6ff",
      borderRadius: 4,
    }),
    multiValueLabel: (base) => ({ ...base, color: "#1d4ed8" }),
    placeholder: (base) => ({ ...base, color: "#9ca3af" }),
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
}: AppSelect2Props) => {
  const [internal, setInternal] = useState<Select2Value>(
    defaultValue ?? emptyValue(multiple),
  );
  const current = value !== undefined ? value : internal;

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const isAjax = !!fetcher;

  // Debounce pencarian untuk AJAX
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), debounceTime);
    return () => clearTimeout(timer);
  }, [search, debounceTime]);

  // ── AJAX: infinite query per halaman ──
  const query = useInfiniteQuery({
    queryKey: [...(queryKey ?? ["app-select2"]), debouncedSearch, pageSize],
    queryFn: ({ pageParam }) =>
      fetcher!({ search: debouncedSearch, page: pageParam, pageSize }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasMore ? allPages.length + 1 : undefined,
    enabled: isAjax && menuOpen,
    staleTime: 60_000,
  });

  const ajaxOptions = useMemo(
    () => query.data?.pages.flatMap((page) => page.options) ?? [],
    [query.data],
  );

  // ── Statis: filter lalu tampilkan per muatan ──
  const filteredStatic = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const all = options ?? [];
    if (!keyword) return all;
    return all.filter((option) => option.label.toLowerCase().includes(keyword));
  }, [options, search]);

  const shownOptions = isAjax
    ? ajaxOptions
    : filteredStatic.slice(0, visibleCount);

  const canLoadMore = isAjax
    ? !!query.hasNextPage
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

  const handleChange = (next: SingleValue<Select2Option> | MultiValue<Select2Option>) => {
    const normalized = normalizeValue(next);
    if (value === undefined) setInternal(normalized);
    onChange?.(normalized);
  };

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

  const sharedProps = {
    inputId: name,
    name,
    placeholder,
    isDisabled,
    isClearable,
    isSearchable: searchable,
    isMulti: multiple,
    value: current ?? emptyValue(multiple),
    options: shownOptions,
    filterOption: null,
    inputValue: search,
    onInputChange: handleInputChange,
    onMenuOpen: () => setMenuOpen(true),
    onMenuClose: () => setMenuOpen(false),
    onChange: handleChange,
    onBlur,
    isLoading: isAjax && (query.isPending || query.isFetching) && !isLoadingMore,
    loadingMessage: () => "Memuat data...",
    noOptionsMessage: () => (isAjax && query.isError ? "Gagal memuat data" : "Tidak ada data"),
    closeMenuOnSelect: !multiple,
    hideSelectedOptions: multiple,
    menuPortalTarget: typeof document !== "undefined" ? document.body : undefined,
    components: { MenuList: InfiniteMenuList },
    styles: buildStyles(isInvalid),
    classNamePrefix: "app-select2",
  } as const;

  return (
    <UIFormField label={label} error={error} helperText={helperText} isRequired={isRequired}>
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
