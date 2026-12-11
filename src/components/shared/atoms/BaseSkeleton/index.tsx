import { Skeleton, Stack } from "@chakra-ui/react";

export interface BaseSkeletonProps {
  /** "text" renders `lines` bars, "circle" a round avatar, "rect" a block. */
  variant?: "text" | "circle" | "rect";
  /** Number of text lines (variant "text" only). */
  lines?: number;
  width?: string | number;
  height?: string | number;
}

/**
 * Atom: loading placeholder that matches the shape of the content it replaces.
 */
const BaseSkeleton = ({
  variant = "text",
  lines = 3,
  width,
  height,
}: BaseSkeletonProps) => {
  if (variant === "circle") {
    const size = width ?? height ?? 10;
    return <Skeleton borderRadius="full" width={size} height={size} />;
  }

  if (variant === "rect") {
    return <Skeleton width={width ?? "full"} height={height ?? 32} borderRadius="md" />;
  }

  return (
    <Stack gap={2} width={width ?? "full"}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          height={4}
          width={index === lines - 1 ? "60%" : "full"}
        />
      ))}
    </Stack>
  );
};

export default BaseSkeleton;
