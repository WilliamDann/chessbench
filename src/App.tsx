import { useCallback, useEffect, useState } from "react";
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
import Chessboard from "./chess/components/Chessboard";
import GameSelector from "./chess/components/GameSelector";
import MoveTree from "./chess/components/MoveTree";
import { samplePgn } from "./chess/samplePgn";

import "./App.css";

const LAYOUT_STORAGE_KEY = "chessbench.layout.v2";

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

function PanelTab(props: IDockviewPanelHeaderProps) {
  return <DockviewDefaultTab {...props} hideClose />;
}

const panelComponents = {
  board: BoardPanel,
  moveTree: MoveTreePanel,
  games: GameSelectorPanel,
};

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
    return Object.keys(panelComponents).every((id) => Boolean(api.getPanel(id)));
  } catch {
    return false;
  }
}

function App() {
  const [api, setApi] = useState<DockviewApi | null>(null);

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

  return (
    <ChessContext pgn={samplePgn}>
      <main className="app-workbench">
        <DockviewReact
          theme={themeLight}
          components={panelComponents}
          defaultTabComponent={PanelTab}
          onReady={onReady}
        />
      </main>
    </ChessContext>
  );
}

export default App;
