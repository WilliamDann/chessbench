import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent, within } from "storybook/test";

import TopBar, { type TopBarMenu, type TopBarProps } from "./TopBar";

const createSampleMenus = (onOpenPanel: (panel: string) => void): TopBarMenu[] => [
  {
    id: "file",
    label: "File",
    items: [
      { id: "open-pgn", label: "Open PGN…", onSelect: () => onOpenPanel("Open PGN…") },
      { id: "export-pgn", label: "Export PGN", onSelect: () => onOpenPanel("Export PGN") },
    ],
  },
  {
    id: "edit",
    label: "Edit",
    items: [
      { id: "preferences", label: "Preferences", onSelect: () => onOpenPanel("Preferences") },
    ],
  },
  {
    id: "about",
    label: "About",
    items: [
      {
        id: "about-chessbench",
        label: "About Chessbench",
        onSelect: () => onOpenPanel("About Chessbench"),
      },
      {
        id: "shortcuts",
        label: "Keyboard Shortcuts",
        onSelect: () => onOpenPanel("Keyboard Shortcuts"),
      },
    ],
  },
];

type TopBarStoryArgs = Omit<TopBarProps, "menus"> & {
  onOpenPanel?: (panel: string) => void;
};

function TopBarDemo({
  isMaximized: initialMaximized = false,
  onMinimize,
  onToggleMaximize,
  onClose,
  onOpenPanel,
}: TopBarStoryArgs) {
  const [maximized, setMaximized] = useState(initialMaximized);
  const [openedPanel, setOpenedPanel] = useState<string | null>(null);

  const menus = createSampleMenus((panel) => {
    setOpenedPanel(panel);
    onOpenPanel?.(panel);
  });

  return (
    <div style={{ minHeight: "10rem", background: "#ffffff" }}>
      <TopBar
        menus={menus}
        isMaximized={maximized}
        onMinimize={onMinimize}
        onToggleMaximize={() => {
          setMaximized((prev) => !prev);
          onToggleMaximize?.();
        }}
        onClose={onClose}
      />
      <div style={{ padding: "1rem", fontSize: "0.875rem", color: "#555" }}>
        {openedPanel ? `Opened panel: ${openedPanel}` : "Select a menu item to open a panel."}
      </div>
    </div>
  );
}

const meta = {
  title: "App/TopBar",
  component: TopBarDemo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof TopBarDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isMaximized: false,
    onMinimize: fn(),
    onToggleMaximize: fn(),
    onClose: fn(),
    onOpenPanel: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    const fileTrigger = canvas.getByRole("menuitem", { name: "File" });
    const editTrigger = canvas.getByRole("menuitem", { name: "Edit" });
    const aboutTrigger = canvas.getByRole("menuitem", { name: "About" });

    // Open File dropdown and select Open PGN
    fireEvent.click(fileTrigger);
    await expect(fileTrigger).toHaveAttribute("aria-expanded", "true");
    const openPgnItem = canvas.getByRole("menuitem", { name: "Open PGN…" });
    fireEvent.click(openPgnItem);
    await expect(args.onOpenPanel).toHaveBeenCalledWith("Open PGN…");
    await expect(fileTrigger).toHaveAttribute("aria-expanded", "false");

    // Open Edit dropdown and switch via hover to About dropdown
    fireEvent.click(editTrigger);
    await expect(canvas.getByRole("menuitem", { name: "Preferences" })).toBeVisible();
    await userEvent.hover(aboutTrigger);
    await expect(canvas.getByRole("menuitem", { name: "About Chessbench" })).toBeVisible();

    // Close open dropdown with Escape
    fireEvent.keyDown(document, { key: "Escape" });
    await expect(aboutTrigger).toHaveAttribute("aria-expanded", "false");

    // Window control buttons
    fireEvent.click(canvas.getByRole("button", { name: "Minimize" }));
    await expect(args.onMinimize).toHaveBeenCalledTimes(1);

    const maxButton = canvas.getByRole("button", { name: "Maximize" });
    fireEvent.click(maxButton);
    await expect(args.onToggleMaximize).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("button", { name: "Restore" })).toBeVisible();

    fireEvent.click(canvas.getByRole("button", { name: "Close" }));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

export const Maximized: Story = {
  args: {
    isMaximized: true,
    onMinimize: fn(),
    onToggleMaximize: fn(),
    onClose: fn(),
    onOpenPanel: fn(),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Restore" })).toBeVisible();
  },
};
