import { useState } from "react";
import { Stack, Text } from "@chakra-ui/react";
import { RotateCcw, Save, Send, X } from "lucide-react";

import UIFormActions, { type UIFormActionsAlign } from "@/components/shared/molecules/UIFormActions";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const ALIGNS: UIFormActionsAlign[] = ["left", "center", "right", "between"];

const DocButtonActionButton = () => {
  // Hasil aksi ditampilkan di bawah contoh, bukan lewat alert()
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const save = () => {
    setIsSaving(true);
    setLastAction("Menyimpan...");
    window.setTimeout(() => {
      setIsSaving(false);
      setLastAction("Tersimpan");
    }, 1200);
  };

  const status = lastAction && (
    <Text fontSize="sm" color="fg.muted">
      Aksi terakhir: <code>{lastAction}</code>
    </Text>
  );

  return (
    <Stack gap={6}>
      <DocExample
        title="Align"
        description={
          <>
            Atur posisi grup tombol dengan <code>align</code>: <code>left</code>, <code>center</code>,{" "}
            <code>right</code> (default), atau <code>between</code>.
          </>
        }
        code={`import UIFormActions from "@/components/shared/molecules/UIFormActions";

<UIFormActions
  align="right"
  actions={[
    { label: "Batal", variant: "ghost", colorPalette: "gray", onClick: onCancel },
    { label: "Simpan", type: "submit", colorPalette: "primary" },
  ]}
/>`}
      >
        <Stack gap={4}>
          {ALIGNS.map((align) => (
            <div key={align}>
              <Text fontSize="xs" color="fg.muted" mb={1}>
                align="{align}"
              </Text>
              <UIFormActions
                align={align}
                actions={[
                  { label: "Batal", variant: "ghost", colorPalette: "gray", onClick: () => setLastAction(`Batal (${align})`) },
                  { label: "Simpan", colorPalette: "primary", onClick: () => setLastAction(`Simpan (${align})`) },
                ]}
              />
            </div>
          ))}
        </Stack>
        {status}
      </DocExample>

      <DocExample
        title="Variant dan color palette"
        description={
          <>
            Setiap tombol bisa punya <code>variant</code> dan <code>colorPalette</code> sendiri. Nilai default{" "}
            <code>colorPalette</code> adalah <code>primary</code>, mengikuti warna tema. Prop <code>colorScheme</code> masih diterima untuk kode lama.
          </>
        }
        code={`<UIFormActions
  actions={[
    { label: "Reset", type: "reset", variant: "ghost", colorPalette: "orange" },
    { label: "Draft", variant: "outline", colorPalette: "gray" },
    { label: "Publish", colorPalette: "green" },
  ]}
/>`}
      >
        <UIFormActions
          align="center"
          actions={[
            { label: "Reset", type: "reset", variant: "ghost", colorPalette: "orange", onClick: () => setLastAction("Reset") },
            { label: "Draft", variant: "outline", colorPalette: "gray", onClick: () => setLastAction("Draft") },
            { label: "Publish", colorPalette: "green", onClick: () => setLastAction("Publish") },
          ]}
        />
        {status}
      </DocExample>

      <DocExample
        title="Ikon"
        description={
          <>
            <code>leftIcon</code> dan <code>rightIcon</code> ditampilkan di kiri atau kanan label.
          </>
        }
        code={`import { Save, Send, X } from "lucide-react";

<UIFormActions
  actions={[
    { label: "Batal", variant: "ghost", leftIcon: <X /> },
    { label: "Simpan", leftIcon: <Save /> },
    { label: "Kirim", rightIcon: <Send /> },
  ]}
/>`}
      >
        <UIFormActions
          align="right"
          actions={[
            { label: "Batal", variant: "ghost", colorPalette: "gray", leftIcon: <X />, onClick: () => setLastAction("Batal") },
            { label: "Simpan", leftIcon: <Save />, onClick: () => setLastAction("Simpan") },
            { label: "Kirim", colorPalette: "teal", rightIcon: <Send />, onClick: () => setLastAction("Kirim") },
          ]}
        />
        {status}
      </DocExample>

      <DocExample
        title="Loading dan disabled"
        description={
          <>
            <code>isLoading</code> menampilkan spinner dengan teks <code>loadingText</code>. <code>isDisabled</code>{" "}
            menonaktifkan tombol. Klik <strong>Simpan</strong> untuk melihat status loading.
          </>
        }
        code={`const [isSaving, setIsSaving] = useState(false);

<UIFormActions
  actions={[
    { label: "Batal", variant: "ghost", colorPalette: "gray" },
    {
      label: "Simpan",
      type: "submit",
      leftIcon: <Save />,
      isLoading: isSaving,
      loadingText: "Menyimpan...",
      onClick: save,
    },
    { label: "Hapus", colorPalette: "red", isDisabled: true },
  ]}
/>`}
      >
        <UIFormActions
          align="right"
          actions={[
            { label: "Batal", variant: "ghost", colorPalette: "gray", onClick: () => setLastAction("Batal") },
            {
              label: "Simpan",
              type: "button",
              leftIcon: <Save />,
              isLoading: isSaving,
              loadingText: "Menyimpan...",
              onClick: save,
            },
            { label: "Hapus", colorPalette: "red", isDisabled: true },
          ]}
        />
        {status}
      </DocExample>

      <DocExample
        title="Form dengan submit dan reset"
        description={
          <>
            Tombol dengan <code>type="submit"</code> dan <code>type="reset"</code> bekerja seperti tombol form biasa
            di dalam elemen <code>form</code>.
          </>
        }
        code={`<form onSubmit={handleSubmit} onReset={handleReset}>
  {/* field form */}
  <UIFormActions
    actions={[
      { label: "Reset", type: "reset", variant: "ghost", colorPalette: "orange", leftIcon: <RotateCcw /> },
      { label: "Simpan", type: "submit", leftIcon: <Save /> },
    ]}
  />
</form>`}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setLastAction("Form dikirim");
          }}
          onReset={() => setLastAction("Form direset")}
        >
          <UIFormActions
            align="between"
            actions={[
              { label: "Reset", type: "reset", variant: "ghost", colorPalette: "orange", leftIcon: <RotateCcw /> },
              { label: "Simpan", type: "submit", leftIcon: <Save /> },
            ]}
          />
        </form>
        {status}
      </DocExample>
    </Stack>
  );
};

export default DocButtonActionButton;
