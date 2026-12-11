import { useState } from "react"

import AppAccordion from "@/components/shared/organisms/AppAccordion"

const items = [
  { value: "a", title: "First Item", body: "Some value 1..." },
  { value: "b", title: "Second Item", body: "Some value 2..." },
  { value: "c", title: "Third Item", body: "Some value 3..." },
]

function Demo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>
      {children}
    </div>
  )
}

export default function DocPanelAccordion() {
  const [controlled, setControlled] = useState<string[]>(["a"])

  return (
    <div className="flex flex-col gap-8">
      <Demo label="Single (default, collapsible)">
        <AppAccordion>
          {items.map((item) => (
            <AppAccordion.Item key={item.value} value={item.value}>
              <AppAccordion.Header>{item.title}</AppAccordion.Header>
              <AppAccordion.Content>{item.body}</AppAccordion.Content>
            </AppAccordion.Item>
          ))}
        </AppAccordion>
      </Demo>

      <Demo label="Single, not collapsible">
        <AppAccordion collapsible={false} defaultValue="a">
          {items.map((item) => (
            <AppAccordion.Item key={item.value} value={item.value}>
              <AppAccordion.Header>{item.title}</AppAccordion.Header>
              <AppAccordion.Content>{item.body}</AppAccordion.Content>
            </AppAccordion.Item>
          ))}
        </AppAccordion>
      </Demo>

      <Demo label="Multiple">
        <AppAccordion type="multiple" defaultValue={["a", "b"]}>
          {items.map((item) => (
            <AppAccordion.Item key={item.value} value={item.value}>
              <AppAccordion.Header>{item.title}</AppAccordion.Header>
              <AppAccordion.Content>{item.body}</AppAccordion.Content>
            </AppAccordion.Item>
          ))}
        </AppAccordion>
      </Demo>

      <Demo label="Variant: separated">
        <AppAccordion variant="separated">
          {items.map((item) => (
            <AppAccordion.Item key={item.value} value={item.value}>
              <AppAccordion.Header>{item.title}</AppAccordion.Header>
              <AppAccordion.Content>{item.body}</AppAccordion.Content>
            </AppAccordion.Item>
          ))}
        </AppAccordion>
      </Demo>

      <Demo label="Variant: ghost">
        <AppAccordion variant="ghost">
          {items.map((item) => (
            <AppAccordion.Item key={item.value} value={item.value}>
              <AppAccordion.Header>{item.title}</AppAccordion.Header>
              <AppAccordion.Content>{item.body}</AppAccordion.Content>
            </AppAccordion.Item>
          ))}
        </AppAccordion>
      </Demo>

      <Demo label="Variant: flat (tanpa card)">
        <AppAccordion variant="flat">
          {items.map((item) => (
            <AppAccordion.Item key={item.value} value={item.value}>
              <AppAccordion.Header>{item.title}</AppAccordion.Header>
              <AppAccordion.Content>{item.body}</AppAccordion.Content>
            </AppAccordion.Item>
          ))}
        </AppAccordion>
      </Demo>

      <Demo label="Variant: filled">
        <AppAccordion variant="filled" type="multiple">
          {items.map((item) => (
            <AppAccordion.Item key={item.value} value={item.value}>
              <AppAccordion.Header>{item.title}</AppAccordion.Header>
              <AppAccordion.Content>{item.body}</AppAccordion.Content>
            </AppAccordion.Item>
          ))}
        </AppAccordion>
      </Demo>

      <Demo label="Size: sm / lg and icon position start">
        <div className="flex flex-col gap-4">
          <AppAccordion size="sm" iconPosition="start">
            {items.map((item) => (
              <AppAccordion.Item key={item.value} value={item.value}>
                <AppAccordion.Header>{item.title}</AppAccordion.Header>
                <AppAccordion.Content>{item.body}</AppAccordion.Content>
              </AppAccordion.Item>
            ))}
          </AppAccordion>
          <AppAccordion size="lg">
            {items.map((item) => (
              <AppAccordion.Item key={item.value} value={item.value}>
                <AppAccordion.Header>{item.title}</AppAccordion.Header>
                <AppAccordion.Content>{item.body}</AppAccordion.Content>
              </AppAccordion.Item>
            ))}
          </AppAccordion>
        </div>
      </Demo>

      <Demo label="Disabled item">
        <AppAccordion>
          <AppAccordion.Item value="a">
            <AppAccordion.Header>Enabled Item</AppAccordion.Header>
            <AppAccordion.Content>Some value 1...</AppAccordion.Content>
          </AppAccordion.Item>
          <AppAccordion.Item value="b" disabled>
            <AppAccordion.Header>Disabled Item</AppAccordion.Header>
            <AppAccordion.Content>Tidak bisa dibuka</AppAccordion.Content>
          </AppAccordion.Item>
        </AppAccordion>
      </Demo>

      <Demo label="Controlled">
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded border px-2 py-1 text-sm"
              onClick={() => setControlled(["a", "b", "c"])}
            >
              Open all
            </button>
            <button
              type="button"
              className="rounded border px-2 py-1 text-sm"
              onClick={() => setControlled([])}
            >
              Close all
            </button>
          </div>
          <AppAccordion
            type="multiple"
            value={controlled}
            onValueChange={setControlled}
          >
            {items.map((item) => (
              <AppAccordion.Item key={item.value} value={item.value}>
                <AppAccordion.Header>{item.title}</AppAccordion.Header>
                <AppAccordion.Content>{item.body}</AppAccordion.Content>
              </AppAccordion.Item>
            ))}
          </AppAccordion>
        </div>
      </Demo>
    </div>
  )
}
