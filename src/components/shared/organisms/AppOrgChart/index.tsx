import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { Button } from "@chakra-ui/react";
import { ChevronDown, ChevronUp } from "lucide-react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import "./org-chart.css";

export interface OrgNode {
  id: string;
  name: string;
  /** Jabatan, mis. "Manager Produk". */
  position: string;
  /** Departemen, mis. "Engineering". Diberi warna badge yang konsisten dari namanya. */
  department?: string;
  /** URL foto. Jika kosong, inisial nama ditampilkan. */
  photo?: string;
  children?: OrgNode[];
}

export interface AppOrgChartProps {
  /** Daftar node teratas (biasanya satu CEO). Kedalaman bertingkat tanpa batas. */
  data: OrgNode[];
  /** Apakah semua cabang terbuka saat pertama kali tampil. Default: `true`. */
  defaultExpanded?: boolean;
  onNodeClick?: (node: OrgNode) => void;
  /** Mengganti isi kartu default (foto, nama, jabatan, departemen). */
  renderNode?: (node: OrgNode) => ReactNode;
  className?: string;
}

type Palette = "blue" | "green" | "purple" | "orange" | "teal" | "pink" | "cyan" | "red";

const DEPARTMENT_PALETTES: Palette[] = ["blue", "green", "purple", "orange", "teal", "pink", "cyan", "red"];

/** Warna badge departemen yang deterministik: nama yang sama selalu mendapat warna yang sama. */
export const getDepartmentPalette = (department: string): Palette => {
  let hash = 0;
  for (const char of department) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return DEPARTMENT_PALETTES[hash % DEPARTMENT_PALETTES.length] ?? "blue";
};

/** Jumlah seluruh bawahan (semua kedalaman), dipakai untuk label tombol buka/tutup. */
const countDescendants = (node: OrgNode): number =>
  (node.children ?? []).reduce((sum, child) => sum + 1 + countDescendants(child), 0);

/** Id semua node yang punya anak, untuk tombol "Tutup semua". */
const collectExpandableIds = (nodes: OrgNode[], acc: string[] = []): string[] => {
  for (const node of nodes) {
    if (node.children?.length) {
      acc.push(node.id);
      collectExpandableIds(node.children, acc);
    }
  }
  return acc;
};

interface OrgChartContextValue {
  collapsed: Set<string>;
  toggle: (id: string) => void;
  onNodeClick?: (node: OrgNode) => void;
  renderNode?: (node: OrgNode) => ReactNode;
}

const OrgChartContext = createContext<OrgChartContextValue | null>(null);

const useOrgChart = (): OrgChartContextValue => {
  const context = useContext(OrgChartContext);
  if (!context) throw new Error("OrgChart components must be used inside AppOrgChart");
  return context;
};

const OrgNodeCard = ({ node, expanded }: { node: OrgNode; expanded: boolean }) => {
  const { toggle, onNodeClick, renderNode } = useOrgChart();
  const hasChildren = !!node.children?.length;
  const descendants = hasChildren ? countDescendants(node) : 0;

  return (
    <div
      className={`w-56 rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-dark-surface p-4 shadow-sm ${
        onNodeClick ? "cursor-pointer hover:shadow-md" : ""
      }`}
      role={onNodeClick ? "button" : undefined}
      tabIndex={onNodeClick ? 0 : undefined}
      aria-label={onNodeClick ? node.name : undefined}
      onClick={onNodeClick ? () => onNodeClick(node) : undefined}
      onKeyDown={(event) => {
        // Abaikan tombol yang ditekan di elemen lain di dalam kartu, mis. "Sembunyikan"
        if (!onNodeClick || event.target !== event.currentTarget) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onNodeClick(node);
      }}
    >
      {renderNode ? (
        renderNode(node)
      ) : (
        <div className="flex flex-col items-center gap-2 text-center">
          <BaseAvatar name={node.name} src={node.photo} size="lg" />
          <div className="font-semibold leading-tight text-gray-900 dark:text-gray-100 break-words">{node.name}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">{node.position}</div>
          {node.department && (
            <BaseBadge colorPalette={getDepartmentPalette(node.department)} variant="subtle" size="sm">
              {node.department}
            </BaseBadge>
          )}
        </div>
      )}

      {hasChildren && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={(event) => {
            event.stopPropagation();
            toggle(node.id);
          }}
          className="mt-3 mx-auto flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
        >
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {expanded ? "Sembunyikan" : `${descendants} bawahan`}
        </button>
      )}
    </div>
  );
};

const OrgItem = ({ node }: { node: OrgNode }) => {
  const { collapsed } = useOrgChart();
  const hasChildren = !!node.children?.length;
  const expanded = !collapsed.has(node.id);

  return (
    <li>
      <OrgNodeCard node={node} expanded={expanded} />
      {hasChildren && expanded && <OrgBranch nodes={node.children ?? []} />}
    </li>
  );
};

const OrgBranch = ({ nodes }: { nodes: OrgNode[] }) => (
  <ul>
    {nodes.map((node) => (
      <OrgItem key={node.id} node={node} />
    ))}
  </ul>
);

/**
 * Organism: bagan struktur organisasi. Setiap kartu menampilkan foto, nama,
 * jabatan, dan departemen. Cabang bisa dibuka/ditutup, dan kedalamannya tidak dibatasi.
 */
const AppOrgChart = ({
  data,
  defaultExpanded = true,
  onNodeClick,
  renderNode,
  className = "",
}: AppOrgChartProps) => {
  const expandableIds = useMemo(() => collectExpandableIds(data), [data]);
  const [collapsed, setCollapsed] = useState<Set<string>>(() =>
    defaultExpanded ? new Set() : new Set(expandableIds)
  );

  const toggle = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const contextValue = useMemo<OrgChartContextValue>(
    () => ({ collapsed, toggle, onNodeClick, renderNode }),
    [collapsed, toggle, onNodeClick, renderNode]
  );

  if (data.length === 0) {
    return <p className={`text-sm text-gray-500 dark:text-gray-400 ${className}`}>Belum ada data struktur organisasi</p>;
  }

  const allExpanded = collapsed.size === 0;
  const allCollapsed = expandableIds.length > 0 && collapsed.size === expandableIds.length;

  return (
    <OrgChartContext.Provider value={contextValue}>
      <div className={`flex flex-col gap-3 ${className}`}>
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => setCollapsed(new Set())} disabled={allExpanded}>
            Buka semua
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCollapsed(new Set(expandableIds))}
            disabled={allCollapsed || expandableIds.length === 0}
          >
            Tutup semua
          </Button>
        </div>

        <div
          className="org-chart overflow-auto rounded-lg border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 p-6"
          role="region"
          aria-label="Struktur organisasi"
        >
          <OrgBranch nodes={data} />
        </div>
      </div>
    </OrgChartContext.Provider>
  );
};

export default AppOrgChart;
