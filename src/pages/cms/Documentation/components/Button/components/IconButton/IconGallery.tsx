import { lazy, Suspense, useMemo, useState, type ComponentType } from "react";
import { Input, Stack, Text } from "@chakra-ui/react";
import dynamicIconImports from "lucide-react/dynamicIconImports";

import BaseIcon from "@/components/shared/atoms/BaseIcon";
import BaseClipboard from "@/components/shared/atoms/BaseClipboard";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";

/** Batas jumlah ikon yang ditampilkan sekaligus di galeri */
export const MAX_GALLERY_ICONS = 500;

const ALL_ICON_NAMES = Object.keys(dynamicIconImports).sort();

// Setiap ikon dimuat terpisah saat pertama kali tampil, sehingga bundle utama tidak membengkak
const lazyIconCache = new Map<string, ComponentType<{ size?: number }>>();

const getLazyIcon = (name: string) => {
  const cached = lazyIconCache.get(name);
  if (cached) return cached;

  const loader = dynamicIconImports[name as keyof typeof dynamicIconImports];
  const created = lazy(loader) as unknown as ComponentType<{ size?: number }>;
  lazyIconCache.set(name, created);
  return created;
};

const IconSkeleton = () => <span className="inline-block h-4 w-4 animate-pulse rounded bg-gray-200 dark:bg-white/10" />;

/** Galeri ikon Lucide: pencarian dan hingga 500 tombol ikon */
const IconGallery = () => {
  const [query, setQuery] = useState("");

  const { names, matchCount } = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const matched = keyword
      ? ALL_ICON_NAMES.filter((name) => name.includes(keyword))
      : ALL_ICON_NAMES;
    return { names: matched.slice(0, MAX_GALLERY_ICONS), matchCount: matched.length };
  }, [query]);

  return (
    <Stack gap={3}>
      <Input
        size="sm"
        placeholder="Cari ikon, mis. user, arrow, file"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Cari ikon"
      />
      <Text fontSize="sm" color="fg.muted">
        Menampilkan {names.length} dari {matchCount} ikon
        {matchCount > MAX_GALLERY_ICONS && ` (dibatasi ${MAX_GALLERY_ICONS}, persempit pencarian)`}
      </Text>

      <div className="grid max-h-[420px] grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3 overflow-y-auto p-1">
        {names.map((name) => {
          const LazyIcon = getLazyIcon(name);
          return (
            <div key={name} className="flex min-w-0 flex-col items-center gap-1 mb-4">
              <BaseIconButton
                ariaLabel={name}
                title={name}
                variant="outline"
                size="md"
                icon={
                  <Suspense fallback={<IconSkeleton />}>
                    <BaseIcon icon={LazyIcon} size={18} />
                  </Suspense>
                }
              />
              {/* Nama ikon bisa disalin lewat BaseClipboard */}
              <div className="max-w-full overflow-hidden text-xs">
                <BaseClipboard type="text" value={name} />
              </div>
            </div>
          );
        })}
      </div>

      {names.length === 0 && (
        <Text fontSize="sm" color="fg.muted">
          Tidak ada ikon yang cocok.
        </Text>
      )}
    </Stack>
  );
};

export default IconGallery;
