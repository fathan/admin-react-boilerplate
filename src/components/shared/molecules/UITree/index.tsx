import { useMemo, type ReactNode } from "react";
import { Checkmark, Text, TreeView, createTreeCollection, type TreeViewRootProps } from "@chakra-ui/react";
import { LuChevronRight, LuFile, LuFolder } from "react-icons/lu";

export interface UITreeNode {
  /** Harus unik di seluruh tree. */
  value: string;
  label: string;
  /** Mengganti ikon folder/berkas bawaan. */
  icon?: ReactNode;
  disabled?: boolean;
  children?: UITreeNode[];
}

export interface UITreeProps
  extends Pick<TreeViewRootProps, "size" | "variant" | "colorPalette" | "selectionMode" | "expandOnClick" | "className"> {
  nodes: UITreeNode[];
  /** Nama tree untuk pembaca layar, mis. `"Struktur folder"`. */
  ariaLabel: string;
  /** Node terpilih, terkontrol. */
  value?: string[];
  /** Node terpilih di awal untuk mode tidak terkontrol. */
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Cabang yang terbuka, terkontrol. */
  expandedValue?: string[];
  /** Cabang yang terbuka di awal. */
  defaultExpandedValue?: string[];
  /** Buka semua cabang di awal. Default: `false`. */
  defaultExpandAll?: boolean;
  onExpandedChange?: (value: string[]) => void;
  /** Tampilkan checkbox. Mencentang cabang ikut mencentang semua isinya. Default: `false`. */
  isCheckable?: boolean;
  /** Node yang dicentang, terkontrol. Hanya berisi node paling bawah. */
  checkedValue?: string[];
  /** Node yang dicentang di awal. */
  defaultCheckedValue?: string[];
  onCheckedChange?: (value: string[]) => void;
  /** Tampilkan ikon folder/berkas. Default: `true`. */
  showIcons?: boolean;
  /** Tampilkan garis bantu tingkat. Default: `true`. */
  showIndentGuide?: boolean;
}

const getBranchValues = (nodes: UITreeNode[]): string[] =>
  nodes.flatMap((node) => (node.children ? [node.value, ...getBranchValues(node.children)] : []));

/** Molecule: daftar bertingkat yang bisa dibuka, dipilih, dan dicentang, mis. folder atau hak akses. */
const UITree = ({
  nodes,
  ariaLabel,
  value,
  defaultValue,
  onChange,
  expandedValue,
  defaultExpandedValue,
  defaultExpandAll = false,
  onExpandedChange,
  isCheckable = false,
  checkedValue,
  defaultCheckedValue,
  onCheckedChange,
  showIcons = true,
  showIndentGuide = true,
  ...rest
}: UITreeProps) => {
  const collection = useMemo(
    () =>
      createTreeCollection<UITreeNode>({
        nodeToValue: (node) => node.value,
        nodeToString: (node) => node.label,
        rootNode: { value: "__root__", label: "", children: nodes },
      }),
    [nodes]
  );

  if (nodes.length === 0) {
    return (
      <Text color="fg.muted" textStyle="sm">
        Tidak ada data
      </Text>
    );
  }

  return (
    <TreeView.Root
      {...rest}
      collection={collection}
      translations={{ treeLabel: ariaLabel }}
      selectedValue={value}
      defaultSelectedValue={defaultValue}
      onSelectionChange={(details) => onChange?.(details.selectedValue)}
      expandedValue={expandedValue}
      defaultExpandedValue={defaultExpandAll ? getBranchValues(nodes) : defaultExpandedValue}
      onExpandedChange={(details) => onExpandedChange?.(details.expandedValue)}
      checkedValue={checkedValue}
      defaultCheckedValue={defaultCheckedValue}
      onCheckedChange={(details) => onCheckedChange?.(details.checkedValue)}
    >
      <TreeView.Tree>
        <TreeView.Node<UITreeNode>
          indentGuide={showIndentGuide ? <TreeView.BranchIndentGuide /> : undefined}
          render={({ node, nodeState }) => {
            const checkbox = isCheckable && (
              <TreeView.NodeCheckbox aria-label={`Pilih ${node.label}`}>
                <Checkmark
                  size="sm"
                  checked={nodeState.checked === true}
                  indeterminate={nodeState.checked === "indeterminate"}
                />
              </TreeView.NodeCheckbox>
            );

            return nodeState.isBranch ? (
              <TreeView.BranchControl cursor="pointer">
                <TreeView.BranchIndicator>
                  <LuChevronRight />
                </TreeView.BranchIndicator>
                {checkbox}
                {showIcons && (node.icon ?? <LuFolder />)}
                <TreeView.BranchText>{node.label}</TreeView.BranchText>
              </TreeView.BranchControl>
            ) : (
              <TreeView.Item cursor="pointer">
                {checkbox}
                {showIcons && (node.icon ?? <LuFile />)}
                <TreeView.ItemText>{node.label}</TreeView.ItemText>
              </TreeView.Item>
            );
          }}
        />
      </TreeView.Tree>
    </TreeView.Root>
  );
};

export default UITree;
