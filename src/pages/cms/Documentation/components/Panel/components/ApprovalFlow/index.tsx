import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import AppApprovalFlow, { type ApprovalStep } from "@/components/shared/organisms/AppApprovalFlow";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "steps", type: "ApprovalStep[]", note: "Langkah sesuai urutan. Langkah aktif adalah yang pertama tanpa decision." },
  { name: "canDecide", type: "boolean", defaultValue: "false", note: "Tampilkan tombol di langkah aktif. Izin tetap harus dicek di server." },
  { name: "onDecide", type: "(stepId, decision, note) => void | Promise", note: "Dipanggil setelah pengguna mengonfirmasi di dialog." },
  { name: "requireRejectNote", type: "boolean", defaultValue: "true", note: "Alasan wajib diisi saat menolak." },
];

const HOUR = 3_600_000;
const hoursAgo = (hours: number) => new Date(Date.now() - hours * HOUR);

const createSteps = (): ApprovalStep[] => [
  {
    id: "supervisor",
    title: "Atasan langsung",
    approver: { name: "Dimas Pratama" },
    decision: "approved",
    decidedAt: hoursAgo(26),
    note: "Sesuai anggaran tim.",
  },
  { id: "finance", title: "Keuangan", approver: { name: "Lia Marlina" } },
  { id: "director", title: "Direktur", approver: { name: "Sari Wijaya" } },
];

const createRejectedSteps = (): ApprovalStep[] => [
  {
    id: "supervisor",
    title: "Atasan langsung",
    approver: { name: "Dimas Pratama" },
    decision: "rejected",
    decidedAt: hoursAgo(3),
    note: "Lampirkan penawaran dari dua vendor, lalu ajukan lagi.",
  },
  { id: "finance", title: "Keuangan", approver: { name: "Lia Marlina" } },
];

const InteractiveDemo = () => {
  const [steps, setSteps] = useState(createSteps);

  return (
    <>
      <AppApprovalFlow
        steps={steps}
        canDecide
        onDecide={(stepId, decision, note) =>
          setSteps((current) =>
            current.map((step) => (step.id === stepId ? { ...step, decision, note, decidedAt: new Date() } : step))
          )
        }
      />
      <BaseButton size="sm" variant="outline" onClick={() => setSteps(createSteps())}>
        Ulangi demo
      </BaseButton>
    </>
  );
};

const DocPanelApprovalFlow = () => {
  const [rejectedSteps] = useState(createRejectedSteps);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppApprovalFlow</code> menampilkan persetujuan berurutan. Tombol hanya muncul di langkah yang aktif,
            dan setiap keputusan dikonfirmasi lewat dialog.
          </>
        }
        code={`import AppApprovalFlow, { type ApprovalStep } from "@/components/shared/organisms/AppApprovalFlow";

const steps: ApprovalStep[] = [
  {
    id: "supervisor",
    title: "Atasan langsung",
    approver: { name: "Dimas Pratama" },
    decision: "approved",
    decidedAt: "2026-12-21T09:00:00+07:00",
    note: "Sesuai anggaran tim.",
  },
  { id: "finance", title: "Keuangan", approver: { name: "Lia Marlina" } },
  { id: "director", title: "Direktur", approver: { name: "Sari Wijaya" } },
];

<AppApprovalFlow
  steps={steps}
  canDecide={currentApproverId === user.id}
  onDecide={(stepId, decision, note) => decide.mutateAsync({ stepId, decision, note })}
/>`}
      >
        <InteractiveDemo />
      </DocExample>

      <DocExample
        title="2. Ditolak"
        description="Setelah ada penolakan, langkah berikutnya ditandai tidak dilanjutkan."
        code={`<AppApprovalFlow
  steps={[
    { id: "supervisor", title: "Atasan langsung", approver, decision: "rejected", decidedAt, note },
    { id: "finance", title: "Keuangan", approver },
  ]}
/>`}
      >
        <AppApprovalFlow steps={rejectedSteps} />
      </DocExample>

      <DocExample
        title="3. Props"
        description="Jika onDecide gagal, dialog tetap terbuka dan catatan yang ditulis tidak hilang."
        code={`interface ApprovalStep {
  id: string;
  title: string;
  approver: { name: string; avatar?: string };
  decision?: "approved" | "rejected"; // kosong = belum diputuskan
  decidedAt?: Date | string | number;
  note?: string;
}`}
      >
        <DocPropsTable caption="AppApprovalFlow" rows={PROPS} />
      </DocExample>
    </Stack>
  );
};

export default DocPanelApprovalFlow;
