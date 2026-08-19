"use client";

import { useState } from "react";
import type { PackageCustomization } from "@/lib/domain";
import type { Copy } from "@/lib/i18n";
import { CheckIcon } from "@/components/Icons";

function Toggle({ value, disabled, onChange }: { value: boolean; disabled?: boolean; onChange?: (value: boolean) => void }) {
  return <button type="button" className={`package-toggle${value ? " on" : ""}`} disabled={disabled} aria-pressed={value} onClick={() => onChange?.(!value)}><span /></button>;
}

export function CustomizeTripSheet({
  value,
  includeMadinah,
  text,
  busy,
  onApply,
  onClose,
}: {
  value: PackageCustomization;
  includeMadinah: boolean;
  text: Copy;
  busy: boolean;
  onApply: (value: PackageCustomization) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(value);
  const ziyaratOn = draft.ziyaratMakkah && (!includeMadinah || draft.ziyaratMadinah);

  return (
    <div className="package-sheet-overlay" role="dialog" aria-modal="true" aria-label={text.customizeTitle}>
      <button className="package-sheet-scrim" type="button" onClick={busy ? undefined : onClose} aria-label={text.close} />
      <section className="package-sheet customize-sheet">
        <div className="sheet-handle" />
        <header className="package-sheet-header">
          <div><small>IUMRAH JOURNEY</small><h2>{text.customizeTitle}</h2><p>{text.customizeSubtitle}</p></div>
          <button type="button" onClick={onClose} disabled={busy}>{text.close}</button>
        </header>

        <div className="customize-list">
          <div className="customize-row"><div><strong>{text.accompaniment}</strong><small>{text.accompanimentText}</small></div><Toggle value={draft.accompaniment} onChange={(accompaniment) => setDraft({ ...draft, accompaniment })} /></div>
          <div className="customize-row"><div><strong>{text.ziyarat}</strong><small>{text.ziyaratText}</small></div><Toggle value={ziyaratOn} onChange={(enabled) => setDraft({ ...draft, ziyaratMakkah: enabled, ziyaratMadinah: includeMadinah ? enabled : false })} /></div>
          <div className="customize-row"><div><strong>{text.meals}</strong><small>{text.mealsText}</small></div><Toggle value={draft.meals} onChange={(meals) => setDraft({ ...draft, meals })} /></div>
          <div className="customize-row"><div><strong>{text.esim}</strong><small>{text.esimText}</small></div><Toggle value={draft.esim} onChange={(esim) => setDraft({ ...draft, esim })} /></div>
          <div className="customize-row locked"><div><strong>{text.transfer}</strong><small>iumrah Journey</small></div><span className="locked-check"><CheckIcon /></span></div>
          <div className="customize-row locked"><div><strong>{text.care}</strong><small>{text.careText}</small></div><span className="locked-check"><CheckIcon /></span></div>
        </div>

        <button className="primary-button customize-apply" type="button" disabled={busy} onClick={() => onApply(draft)}>{busy ? <><span className="spinner" />{text.recalculating}</> : text.apply}</button>
      </section>
    </div>
  );
}
