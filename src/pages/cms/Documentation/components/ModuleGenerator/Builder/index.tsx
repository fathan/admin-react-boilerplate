import { useSearchParams } from "react-router-dom";

import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import { readModules } from "./command";
import { AddFieldBuilder } from "./components/AddFieldBuilder";
import { NewModuleBuilder } from "./components/NewModuleBuilder";

const MODULES = readModules(
  import.meta.glob<string>("/src/pages/cms/**/module.json", { eager: true, query: "?raw", import: "default" })
);

/** Susun perintah make:module atau add:field lewat form. Tidak menjalankan apa pun; hasilnya disalin ke terminal. */
const CommandBuilder = ({ modules = MODULES }) => {
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "add" ? "add" : "new";

  return (
    <div className="space-y-6">
      <BaseSegmentedControl
        ariaLabel="Jenis perintah"
        options={[
          { label: "Modul baru", value: "new" },
          { label: "Tambah field ke modul", value: "add" },
        ]}
        value={mode}
        onChange={(value) => setParams(value === "add" ? { mode: "add" } : {}, { replace: true, preventScrollReset: true })}
      />
      {/* Keduanya tetap terpasang, supaya isiannya tidak hilang saat berpindah */}
      <div hidden={mode !== "new"}>
        <NewModuleBuilder />
      </div>
      <div hidden={mode !== "add"}>
        <AddFieldBuilder modules={modules} />
      </div>
    </div>
  );
};

export default CommandBuilder;
