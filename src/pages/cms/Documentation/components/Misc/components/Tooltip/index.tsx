import { IconButton, Stack } from "@chakra-ui/react";
import { Info, Save, Trash2 } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseTooltip, { type BaseTooltipPlacement } from "@/components/shared/atoms/BaseTooltip";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const PLACEMENTS: BaseTooltipPlacement[] = ["top", "bottom", "left", "right"];

const DocMiscTooltip = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseTooltip</code> menampilkan keterangan saat elemen disorot atau difokus. Trigger harus berupa satu
            elemen yang menerima <code>ref</code>, misalnya tombol.
          </>
        }
        code={`import BaseTooltip from "@/components/shared/atoms/BaseTooltip";
import BaseButton from "@/components/shared/atoms/BaseButton";

<BaseTooltip content="Simpan perubahan">
  <BaseButton>Simpan</BaseButton>
</BaseTooltip>`}
      >
        <BaseTooltip content="Simpan perubahan">
          <BaseButton>Simpan</BaseButton>
        </BaseTooltip>
      </DocExample>

      <DocExample
        title="2. Posisi"
        description={
          <>
            <code>placement</code> mengatur posisi tooltip. Ada dua belas pilihan, termasuk varian <code>-start</code>{" "}
            dan <code>-end</code>. Default-nya <code>top</code>.
          </>
        }
        code={`<BaseTooltip content="Di atas" placement="top"><BaseButton>Top</BaseButton></BaseTooltip>
<BaseTooltip content="Di kanan" placement="right"><BaseButton>Right</BaseButton></BaseTooltip>`}
      >
        <div className="flex flex-wrap gap-3">
          {PLACEMENTS.map((placement) => (
            <BaseTooltip key={placement} content={`placement="${placement}"`} placement={placement}>
              <BaseButton variant="outline" size="sm">
                {placement}
              </BaseButton>
            </BaseTooltip>
          ))}
        </div>
      </DocExample>

      <DocExample
        title="3. Dengan panah"
        description={
          <>
            <code>showArrow</code> menampilkan panah kecil yang mengarah ke trigger.
          </>
        }
        code={`<BaseTooltip content="Tooltip dengan panah" showArrow placement="right">
  <BaseButton variant="outline">Hover saya</BaseButton>
</BaseTooltip>`}
      >
        <BaseTooltip content="Tooltip dengan panah" showArrow placement="right">
          <BaseButton variant="outline">Hover saya</BaseButton>
        </BaseTooltip>
      </DocExample>

      <DocExample
        title="4. Tombol ikon"
        description={
          <>
            Tooltip paling sering dipakai untuk tombol ikon yang tidak punya label teks.
          </>
        }
        code={`<BaseTooltip content="Info">
  <IconButton aria-label="Info" variant="ghost"><Info /></IconButton>
</BaseTooltip>

<BaseTooltip content="Hapus data" placement="bottom" showArrow>
  <IconButton aria-label="Hapus" colorPalette="red" variant="ghost"><Trash2 /></IconButton>
</BaseTooltip>`}
      >
        <div className="flex gap-2">
          <BaseTooltip content="Info">
            <IconButton aria-label="Info" variant="ghost">
              <Info />
            </IconButton>
          </BaseTooltip>
          <BaseTooltip content="Simpan" placement="bottom" showArrow>
            <IconButton aria-label="Simpan" variant="ghost">
              <Save />
            </IconButton>
          </BaseTooltip>
          <BaseTooltip content="Hapus data" placement="bottom" showArrow>
            <IconButton aria-label="Hapus" colorPalette="red" variant="ghost">
              <Trash2 />
            </IconButton>
          </BaseTooltip>
        </div>
      </DocExample>

      <DocExample
        title="5. Props"
        description="Ringkasan props BaseTooltip."
        code={`interface BaseTooltipProps {
  content: ReactNode;
  children: ReactNode;          // satu elemen yang menerima ref
  placement?: BaseTooltipPlacement;  // default "top"
  showArrow?: boolean;          // default false
  openDelay?: number;
  closeDelay?: number;
  disabled?: boolean;           // tooltip tidak muncul saat true
  portalled?: boolean;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>children</code> jangan berupa string atau fragment langsung. Bungkus dengan elemen seperti tombol atau span.</li>
          <li><code>disabled</code> berguna untuk mematikan tooltip sementara tanpa menghapus pembungkusnya.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscTooltip;
