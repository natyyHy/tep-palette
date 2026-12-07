"use client";

import { Download, Upload } from "lucide-react";
import { useRef } from "react";
import { buttonStyles } from "@/components/ui/button-styles";

interface Props {
  /** Texto do kit pronto para baixar; null quando ainda não há kit completo. */
  exportJson: string | null;
  onImport: (json: string) => void;
}

// Importar / Exportar kit (RF15). A validação do arquivo fica em lib/kit-file.ts.
export function KitFileButtons({ exportJson, onImport }: Props) {
  const input = useRef<HTMLInputElement>(null);

  function download() {
    if (!exportJson) return;
    const url = URL.createObjectURL(
      new Blob([exportJson], { type: "application/json" }),
    );
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: "kit-palette-ai.json",
    });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex justify-end gap-15">
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // permite importar o mesmo arquivo de novo
          if (file) onImport(await file.text());
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className={`${buttonStyles.import} w-158`}
      >
        Importar <Upload className="size-16" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={download}
        disabled={!exportJson}
        className={`${buttonStyles.export} w-141`}
      >
        Exportar <Download className="size-16" aria-hidden="true" />
      </button>
    </div>
  );
}
