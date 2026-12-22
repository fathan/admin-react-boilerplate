export interface TransferItem {
  value: string;
  label: string;
  description?: string;
  /** Item terkunci di sisinya, mis. permission wajib. */
  disabled?: boolean;
}
