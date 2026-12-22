export type ApprovalDecision = "approved" | "rejected";

/** `current` sedang menunggu keputusan, `waiting` belum gilirannya, `skipped` terhenti karena ada penolakan. */
export type ApprovalStepState = ApprovalDecision | "current" | "waiting" | "skipped";

/**
 * Tentukan keadaan tiap langkah dari keputusannya. Langkah berjalan berurutan:
 * hanya langkah pertama yang belum diputuskan yang aktif.
 */
export const getStepStates = (steps: { decision?: ApprovalDecision }[]): ApprovalStepState[] => {
  let isRejected = false;
  let hasCurrent = false;

  return steps.map(({ decision }) => {
    if (isRejected) return "skipped";
    if (hasCurrent) return "waiting";
    if (decision) {
      isRejected = decision === "rejected";
      return decision;
    }
    hasCurrent = true;
    return "current";
  });
};
