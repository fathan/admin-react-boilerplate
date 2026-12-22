import { useId, useState, type FormEvent } from "react";
import { Ban, Check, Clock, X } from "lucide-react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseBadge, { type BaseBadgeProps } from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseRelativeTime from "@/components/shared/atoms/BaseRelativeTime";
import type { RelativeTimeInput } from "@/components/shared/atoms/BaseRelativeTime/utils";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import BaseTimeline, { type BaseTimelineStatus } from "@/components/shared/atoms/BaseTimeline";
import UIFormField from "@/components/shared/molecules/UIFormField";
import AppDialog from "@/components/shared/organisms/AppDialog";

import { getStepStates, type ApprovalDecision, type ApprovalStepState } from "./utils";

export type { ApprovalDecision, ApprovalStepState } from "./utils";

export interface ApprovalStep {
  id: string;
  /** Nama langkah, mis. "Manajer Keuangan". */
  title: string;
  approver: { name: string; avatar?: string };
  /** Kosong jika belum diputuskan. */
  decision?: ApprovalDecision;
  decidedAt?: RelativeTimeInput;
  note?: string;
}

export interface AppApprovalFlowProps {
  /** Langkah sesuai urutan persetujuan. */
  steps: ApprovalStep[];
  /** Apakah pengguna ini boleh memutuskan langkah yang aktif. Izin tetap harus dicek di server. Default: `false`. */
  canDecide?: boolean;
  /** Boleh async: dialog tetap terbuka sampai selesai, dan menampilkan pesan jika gagal. */
  onDecide?: (stepId: string, decision: ApprovalDecision, note: string) => void | Promise<void>;
  /** Default: `true`. */
  requireRejectNote?: boolean;
  className?: string;
}

const STATE_META: Record<
  ApprovalStepState,
  { label: string; status: BaseTimelineStatus; palette: BaseBadgeProps["colorPalette"]; Icon: typeof Check }
> = {
  approved: { label: "Disetujui", status: "success", palette: "green", Icon: Check },
  rejected: { label: "Ditolak", status: "error", palette: "red", Icon: X },
  current: { label: "Menunggu persetujuan", status: "info", palette: "blue", Icon: Clock },
  waiting: { label: "Belum giliran", status: "default", palette: "gray", Icon: Clock },
  skipped: { label: "Tidak dilanjutkan", status: "default", palette: "gray", Icon: Ban },
};

/**
 * Organism: alur persetujuan bertingkat dengan tombol setuju dan tolak.
 * Data dipegang pemakainya: perbarui `steps` setelah `onDecide` selesai.
 */
const AppApprovalFlow = ({
  steps,
  canDecide = false,
  onDecide,
  requireRejectNote = true,
  className,
}: AppApprovalFlowProps) => {
  const formId = useId();
  // `decision` tetap terisi saat dialog menutup supaya isinya tidak berganti di tengah animasi
  const [decision, setDecision] = useState<ApprovalDecision>("approved");
  const [stepId, setStepId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [errorText, setErrorText] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const states = getStepStates(steps);
  const isReject = decision === "rejected";
  const isNoteRequired = isReject && requireRejectNote;

  const openDialog = (id: string, nextDecision: ApprovalDecision) => {
    setStepId(id);
    setDecision(nextDecision);
    setNote("");
    setErrorText("");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!stepId || isSaving) return;

    if (isNoteRequired && !note.trim()) {
      setErrorText("Alasan penolakan wajib diisi");
      return;
    }

    setIsSaving(true);
    setErrorText("");
    try {
      await onDecide?.(stepId, decision, note.trim());
      setStepId(null);
    } catch {
      setErrorText("Keputusan gagal disimpan. Coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  const items = steps.map((step, index) => {
    const state = states[index] ?? "waiting";
    const { label, status, palette, Icon } = STATE_META[state];
    const isDecided = state === "approved" || state === "rejected";

    return {
      id: step.id,
      status,
      icon: <Icon aria-hidden="true" className="h-3.5 w-3.5" />,
      title: (
        <span className="flex flex-wrap items-center gap-2">
          {step.title}
          <BaseBadge colorPalette={palette}>{label}</BaseBadge>
        </span>
      ),
      content: (
        <div className="flex flex-col gap-3 pb-2">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <BaseAvatar name={step.approver.name} src={step.approver.avatar} size={24} className="text-[10px]" />
            <span>{step.approver.name}</span>
            {isDecided && step.decidedAt && (
              <BaseRelativeTime date={step.decidedAt} textStyle="xs" color="fg.muted" />
            )}
          </div>

          {isDecided && step.note && (
            <p className="whitespace-pre-wrap break-words rounded-md bg-gray-100 px-3 py-2 text-sm dark:bg-white/5">
              {step.note}
            </p>
          )}

          {state === "current" && canDecide && onDecide && (
            <div className="flex gap-2">
              <BaseButton size="sm" colorPalette="green" onClick={() => openDialog(step.id, "approved")}>
                Setujui
              </BaseButton>
              <BaseButton
                size="sm"
                variant="outline"
                colorPalette="red"
                onClick={() => openDialog(step.id, "rejected")}
              >
                Tolak
              </BaseButton>
            </div>
          )}
        </div>
      ),
    };
  });

  return (
    <>
      <BaseTimeline items={items} className={className} />

      <AppDialog
        mode="form"
        formId={formId}
        open={!!stepId}
        onOpenChange={(open) => {
          if (!open && !isSaving) setStepId(null);
        }}
        variant={isReject ? "warning" : "success"}
        title={isReject ? "Tolak pengajuan?" : "Setujui pengajuan?"}
        description={
          isReject ? "Langkah berikutnya tidak akan dilanjutkan." : "Pengajuan diteruskan ke langkah berikutnya, jika ada."
        }
        confirmText={isReject ? "Tolak" : "Setujui"}
        cancelText="Batal"
        isLoading={isSaving}
      >
        <form id={formId} noValidate onSubmit={(event) => void handleSubmit(event)}>
          <UIFormField
            label={isReject ? "Alasan penolakan" : "Catatan (opsional)"}
            isRequired={isNoteRequired}
            error={errorText}
          >
            <BaseTextArea
              name="approval-note"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </UIFormField>
        </form>
      </AppDialog>
    </>
  );
};

export default AppApprovalFlow;
