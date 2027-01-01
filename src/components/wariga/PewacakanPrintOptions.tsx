import * as Dialog from "@radix-ui/react-dialog";
import { Printer } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Language } from "./civil-date";

export type PrintOptions = { owner: string; mode: "full" | "compact"; includePenebusan?: boolean; includePetemon: boolean };

export function PewacakanPrintOptions({ lang, hasPetemon, onPrint }: {
  lang: Language;
  hasPetemon: boolean;
  onPrint: (options: PrintOptions) => void;
}) {
  const [open, setOpen] = useState(false);
  const [owner, setOwner] = useState("");
  const [mode, setMode] = useState<PrintOptions["mode"]>("full");
  const [includePenebusan, setIncludePenebusan] = useState(false);
  const [includePetemon, setIncludePetemon] = useState(false);
  const t = (id: string, en: string) => lang === "id" ? id : en;
  const title = t("Cetak / Simpan PDF", "Print / Save as PDF");
  const canInclude = hasPetemon && mode === "full";

  return <Dialog.Root open={open} onOpenChange={(next) => {
    if (next) {
      setOwner("");
      setMode("full");
      setIncludePenebusan(false);
      setIncludePetemon(hasPetemon);
    }
    setOpen(next);
  }}>
    <Dialog.Trigger asChild>
      <Button type="button"><Printer size={16} aria-hidden />{title}</Button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="pewacakan-print-overlay print:hidden!" />
      <Dialog.Content className="pewacakan-print-dialog print:hidden!">
        <div className="sheet-heading"><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="sm:hidden" aria-label={t("Tutup", "Close")}>×</Dialog.Close></div>
        <Dialog.Description>{t("Pilih isi laporan A4.", "Choose what to include in the A4 report.")}</Dialog.Description>
        <form onSubmit={(event) => {
          event.preventDefault();
          setOpen(false);
          onPrint({ owner: owner.trim(), mode, includePenebusan: mode === "full" && includePenebusan, includePetemon: canInclude && includePetemon });
        }}>
          <label className="ui-field">
            {t("Nama Pemilik Profil", "Profile owner name")}
            <input className="ui-input" value={owner} maxLength={100} onChange={(event) => setOwner(event.target.value)} />
          </label>
          <fieldset>
            <legend>{t("Tata letak", "Layout")}</legend>
            <label><input type="radio" name="print-layout" checked={mode === "full"} onChange={() => setMode("full")} />
              {t("Lengkap (2 Halaman A4)", "Full (2 A4 pages)")}</label>
            <label><input type="radio" name="print-layout" checked={mode === "compact"} onChange={() => setMode("compact")} />
              {t("Ringkas (1 Halaman A4)", "Compact (1 A4 page)")}</label>
          </fieldset>
          <div>
            <label><input type="checkbox" checked={canInclude && includePetemon} disabled={!canInclude}
              aria-describedby={canInclude ? undefined : "print-petemon-help"}
              onChange={(event) => setIncludePetemon(event.target.checked)} />
              {t("Sertakan Analisis Petemon", "Include Petemon analysis")}</label>
            {!canInclude && <p id="print-petemon-help">{hasPetemon
              ? t("Petemon tersedia dalam tata letak Lengkap.", "Petemon is available in the Full layout.")
              : t("Hitung Petemon untuk profil ini dengan tanggal lahir kedua di tab Petemon.", "Evaluate a second birth date for this profile in the Petemon tab.")}</p>}
          </div>
          <label><input type="checkbox" disabled={mode !== "full"} checked={mode === "full" && includePenebusan}
            onChange={event => setIncludePenebusan(event.target.checked)} />
            {t("Sertakan Rincian Penebusan Wrhaspati Kalpa", "Include Wrhaspati Kalpa Penebusan details")}</label>
          <div className="pewacakan-print-dialog-actions">
            <Dialog.Close asChild><Button type="button">{t("Batal", "Cancel")}</Button></Dialog.Close>
            <Button type="submit" variant="primary">{title}</Button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
