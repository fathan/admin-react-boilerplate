import { useState, type SyntheticEvent } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import UICodeSnippet from "@/components/shared/molecules/UICodeSnippet";

import { EMAIL_TEMPLATES, type EmailTemplate } from "./templates";

const DEVICE_OPTIONS = [
  { label: "Desktop", value: "desktop" },
  { label: "Mobile", value: "mobile" },
];

const MOBILE_WIDTH = 375;

/** Link di preview dibuka ke tab baru, lalu diblokir `sandbox`, jadi preview tidak pernah berpindah halaman. */
const toPreviewHtml = (html: string) => html.replace("<head>", '<head><base target="_blank">');

const EmailPreview = ({ template, isMobile }: { template: EmailTemplate; isMobile: boolean }) => {
  const [height, setHeight] = useState<number>();

  const fitToContent = (event: SyntheticEvent<HTMLIFrameElement>) => {
    setHeight(event.currentTarget.contentDocument?.documentElement.scrollHeight);
  };

  return (
    <iframe
      title={`Preview email ${template.name}`}
      srcDoc={toPreviewHtml(template.html)}
      // Hanya untuk membaca tinggi isi. Script tetap tidak bisa jalan.
      sandbox="allow-same-origin"
      onLoad={fitToContent}
      className="mx-auto block w-full rounded-lg border border-gray-200 dark:border-white/10"
      style={{ height, maxWidth: isMobile ? MOBILE_WIDTH : undefined }}
    />
  );
};

export default function DocEmailTemplate() {
  const [template, setTemplate] = useState<EmailTemplate>(EMAIL_TEMPLATES[0]);
  const [device, setDevice] = useState("desktop");

  return (
    <Stack gap={6}>
      <Card.Root>
        <Card.Header>
          <Card.Title>Email Template</Card.Title>
          <Card.Description>
            Sepuluh contoh email dari table HTML dan style inline, tanpa library. Pilih template, salin HTML-nya, lalu
            ganti nama aplikasi, isi, dan link dengan data dari backend.
          </Card.Description>
        </Card.Header>
        <Card.Body>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih template email">
            {EMAIL_TEMPLATES.map((item) => {
              const isActive = item.id === template.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setTemplate(item)}
                  className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                    isActive
                      ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
                      : "border-gray-200 hover:bg-gray-100 dark:border-white/10 dark:hover:bg-white/10"
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Card.Title>{template.name}</Card.Title>
              <Card.Description>{template.usage}</Card.Description>
            </div>
            <BaseSegmentedControl size="sm" options={DEVICE_OPTIONS} value={device} onChange={setDevice} />
          </div>
        </Card.Header>
        <Card.Body>
          {/* `key` memuat ulang iframe supaya tingginya dihitung lagi */}
          <EmailPreview key={`${template.id}-${device}`} template={template} isMobile={device === "mobile"} />
        </Card.Body>
      </Card.Root>

      <Card.Root>
        <Card.Header>
          <Card.Title>Kode HTML</Card.Title>
        </Card.Header>
        <Card.Body>
          {/* `key` mengembalikan posisi scroll dan tombol salin saat template diganti */}
          <UICodeSnippet
            key={template.id}
            code={template.html}
            language="markup"
            fileName={`templates/${template.id}.html`}
            maxHeight="32rem"
          />
        </Card.Body>
      </Card.Root>
    </Stack>
  );
}
