import type { ChangeEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parsePgn } from "chessops/pgn";
import {
  DockviewDefaultTab,
  DockviewReact,
  themeLight,
  type DockviewApi,
  type DockviewReadyEvent,
  type IDockviewPanelHeaderProps,
  type IDockviewPanelProps,
  type SerializedDockview,
} from "dockview-react";

import "dockview-react/dist/styles/dockview.css";

import { ChessContext } from "./chess/Context";
import { useChessDispatch } from "./chess/hooks/useChessDispatch";
import { useChessState } from "./chess/hooks/useChessState";
import Chessboard from "./chess/components/Chessboard";
import GameSelector from "./chess/components/GameSelector";
import MoveTree from "./chess/components/MoveTree";
import { samplePgn } from "./chess/samplePgn";
import {
  AboutPanel,
  ExportFilePanel,
  PreferencesPanel,
  ShortcutsPanel,
} from "./components/AppPanels";
import TopBar, { type TopBarMenu } from "./components/TopBar";

import "./App.css";

const LAYOUT_STORAGE_KEY = "chessbench.layout.v2";
const CORE_PANEL_IDS = new Set(["board", "moveTree", "games"]);

function BoardPanel(_props: IDockviewPanelProps) {
  return (
    <section className="app-panel app-panel--board" aria-label="Chess board">
      <Chessboard />
    </section>
  );
}

function MoveTreePanel(_props: IDockviewPanelProps) {
  return (
    <section className="app-panel app-panel--move-tree" aria-label="Move tree">
      <MoveTree />
    </section>
  );
}

function GameSelectorPanel(_props: IDockviewPanelProps) {
  return (
    <section className="app-panel app-panel--games" aria-label="Games">
      <GameSelector />
    </section>
  );
}

function ExportFileDockPanel(_props: IDockviewPanelProps) {
  return (
    <div className="app-panel">
      <ExportFilePanel />
    </div>
  );
}

function PreferencesDockPanel(props: IDockviewPanelProps) {
  const handleResetLayout = () => {
    try {
      window.localStorage.removeItem(LAYOUT_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    props.containerApi.clear();
    createDefaultLayout(props.containerApi);
  };

  return (
    <div className="app-panel">
      <PreferencesPanel onResetLayout={handleResetLayout} />
    </div>
  );
}

function AboutDockPanel(_props: IDockviewPanelProps) {
  return (
    <div className="app-panel">
      <AboutPanel />
    </div>
  );
}

function ShortcutsDockPanel(_props: IDockviewPanelProps) {
  return (
    <div className="app-panel">
      <ShortcutsPanel />
    </div>
  );
}

function PanelTab(props: IDockviewPanelHeaderProps) {
  return <DockviewDefaultTab {...props} hideClose={CORE_PANEL_IDS.has(props.api.id)} />;
}

const panelComponents = {
  board: BoardPanel,
  moveTree: MoveTreePanel,
  games: GameSelectorPanel,
  exportFile: ExportFileDockPanel,
  preferences: PreferencesDockPanel,
  about: AboutDockPanel,
  shortcuts: ShortcutsDockPanel,
};

type PanelComponentId = keyof typeof panelComponents;

function createDefaultLayout(api: DockviewApi) {
  const isNarrow = api.width > 0 && api.width < 700;
  const board = api.addPanel({
    id: "board",
    component: "board",
    title: "Board",
    minimumWidth: 220,
    minimumHeight: 220,
  });

  const moveTree = api.addPanel({
    id: "moveTree",
    component: "moveTree",
    title: "Move Tree",
    minimumWidth: 220,
    minimumHeight: 160,
    position: {
      referencePanel: board,
      direction: isNarrow ? "below" : "right",
    },
  });

  const games = api.addPanel({
    id: "games",
    component: "games",
    title: "Games",
    minimumWidth: 180,
    minimumHeight: 140,
    position: {
      referencePanel: isNarrow ? moveTree : board,
      direction: isNarrow ? "below" : "left",
    },
  });

  if (!isNarrow && api.width > 0) {
    games.api.setSize({ width: Math.max(200, Math.round(api.width * 0.22)) });
    board.api.setSize({ width: Math.round(api.width * 0.46) });
  }

  board.api.setActive();
}

function restoreLayout(api: DockviewApi): boolean {
  try {
    const saved = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!saved) return false;

    api.fromJSON(JSON.parse(saved) as SerializedDockview);
    return Array.from(CORE_PANEL_IDS).every((id) => Boolean(api.getPanel(id)));
  } catch {
    return false;
  }
}

function AppWorkbench() {
  const [api, setApi] = useState<DockviewApi | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chessState = useChessState();
  const dispatch = useChessDispatch();

  const onReady = useCallback((event: DockviewReadyEvent) => {
    if (!restoreLayout(event.api)) {
      event.api.clear();
      createDefaultLayout(event.api);
    }
    setApi(event.api);
  }, []);

  useEffect(() => {
    if (!api) return;

    const disposable = api.onDidLayoutChange(() => {
      try {
        window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(api.toJSON()));
      } catch {
        // Ignore storage errors (e.g. privacy mode or quota exceeded).
      }
    });

    return () => disposable.dispose();
  }, [api]);

  const openPanel = useCallback(
    (id: PanelComponentId, title: string) => {
      if (!api) return;

      const existing = api.getPanel(id);
      if (existing) {
        existing.api.setActive();
        return;
      }

      const referencePanel = api.activePanel ?? api.getPanel("board");
      api.addPanel({
        id,
        component: id,
        title,
        minimumWidth: 220,
        minimumHeight: 160,
        ...(referencePanel
          ? { position: { referencePanel, direction: "within" } }
          : {}),
      });
    },
    [api],
  );

  const handleOpenPgnClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handlePgnFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;

      const text = await file.text();
      const games = parsePgn(text);
      if (games.length === 0) return;

      const existingCount = chessState.pgn.length;
      dispatch({ action: "addGames", games });
      for (let i = 0; i < existingCount; i += 1) {
        dispatch({ action: "removeGame", gameIndex: 0 });
      }
    },
    [chessState.pgn.length, dispatch],
  );

  const menus = useMemo<TopBarMenu[]>(
    () => [
      {
        id: "file",
        label: "File",
        items: [
          {
            id: "open-pgn",
            label: "Open PGN…",
            onSelect: handleOpenPgnClick,
          },
          {
            id: "export-pgn",
            label: "Export PGN",
            onSelect: () => openPanel("exportFile", "Export PGN"),
          },
        ],
      },
      {
        id: "edit",
        label: "Edit",
        items: [
          {
            id: "preferences",
            label: "Preferences",
            onSelect: () => openPanel("preferences", "Preferences"),
          },
        ],
      },
      {
        id: "about",
        label: "About",
        items: [
          {
            id: "about-chessbench",
            label: "About Chessbench",
            onSelect: () => openPanel("about", "About Chessbench"),
          },
          {
            id: "shortcuts",
            label: "Keyboard Shortcuts",
            onSelect: () => openPanel("shortcuts", "Keyboard Shortcuts"),
          },
        ],
      },
    ],
    [handleOpenPgnClick, openPanel],
  );

  return (
    <div className="app-shell">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pgn,text/plain"
        hidden
        onChange={handlePgnFileChange}
      />
      <TopBar menus={menus} />
      <main className="app-workbench">
        <DockviewReact
          theme={themeLight}
          components={panelComponents}
          defaultTabComponent={PanelTab}
          onReady={onReady}
        />
      </main>
    </div>
  );
}

function App() {
  return (
    <ChessContext pgn={samplePgn}>
      <AppWorkbench />
    </ChessContext>
  );
}

export default App;
