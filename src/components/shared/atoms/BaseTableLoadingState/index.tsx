import BaseSkeleton from "@/components/shared/atoms/BaseSkeleton";

interface BaseTableLoadingStateProps {
  colSpan: number;
  rows?: number;
}

const WIDTHS = ["80%", "60%", "90%", "70%"];

const BaseTableLoadingState = ({ colSpan, rows = 5 }: BaseTableLoadingStateProps) => (
  <>
    {Array.from({ length: rows }, (_, row) => (
      <tr key={row} className="border-b border-gray-100 dark:border-white/10">
        {Array.from({ length: colSpan }, (_, column) => (
          <td key={column} className="px-3 py-3">
            <BaseSkeleton variant="rect" height={4} width={WIDTHS[(row + column) % WIDTHS.length]} />
          </td>
        ))}
      </tr>
    ))}
  </>
);

export default BaseTableLoadingState;
