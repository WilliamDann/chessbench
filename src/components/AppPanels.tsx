import { useEffect, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";

import "./AppPanels.css";

export function ExportFilePanel() {
  return (
    <section className="app-info-panel" aria-label="Export PGN">
      <h2>Export PGN</h2>
      <p>Export the current games and annotations as PGN.</p>
    </section>
  );
}

export function PreferencesPanel({ onResetLayout }: { onResetLayout?: () => void }) {
  return (
    <section className="app-info-panel" aria-label="Preferences">
      <h2>Preferences</h2>
      <p>Configure application layout and workspace preferences.</p>
      {onResetLayout && (
        <button
          type="button"
          className="app-info-panel__action"
          onClick={onResetLayout}
        >
          Reset Layout
        </button>
      )}
    </section>
  );
}

export function AboutPanel() {
  const [version, setVersion] = useState("0.1.0");

  useEffect(() => {
    if (!isTauri()) return;
    let cancelled = false;
    void getVersion()
      .then((value) => {
        if (!cancelled) setVersion(value);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="app-info-panel" aria-label="About Chessbench">
      <h2>Chessbench</h2>
      <p>Desktop chess analysis and PGN workbench.</p>
      <dl className="app-info-panel__meta">
        <dt>Version</dt>
        <dd>{version}</dd>
      </dl>
    </section>
  );
}

export function ShortcutsPanel() {
  return (
    <section className="app-info-panel" aria-label="Keyboard Shortcuts">
      <h2>Keyboard Shortcuts</h2>
      <dl className="app-info-panel__meta">
        <dt>Arrow keys</dt>
        <dd>Navigate moves and menus</dd>
        <dt>Escape</dt>
        <dd>Close open menus</dd>
      </dl>
    </section>
  );
}
