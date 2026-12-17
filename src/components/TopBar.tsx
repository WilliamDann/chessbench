import type { KeyboardEvent } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";

import "./TopBar.css";

export type TopBarMenuItem = {
  id: string;
  label: string;
  onSelect: () => void;
};

export type TopBarMenu = {
  id: string;
  label: string;
  items: TopBarMenuItem[];
};

export type TopBarProps = {
  menus: TopBarMenu[];
  isMaximized?: boolean;
  onMinimize?: () => void;
  onToggleMaximize?: () => void;
  onClose?: () => void;
};

function MinimizeIcon() {
  return (
    <svg
      className="top-bar__window-icon"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      <path d="M2 6.5h8" />
    </svg>
  );
}

function MaximizeIcon() {
  return (
    <svg
      className="top-bar__window-icon"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      <rect x="2.25" y="2.25" width="7.5" height="7.5" rx="0.5" />
    </svg>
  );
}

function RestoreIcon() {
  return (
    <svg
      className="top-bar__window-icon"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      <path d="M4 3.75V2.25h5.75V8H8.25" />
      <rect x="2.25" y="4" width="5.75" height="5.75" rx="0.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="top-bar__window-icon"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
    </svg>
  );
}

export default function TopBar({
  menus,
  isMaximized: controlledMaximized,
  onMinimize,
  onToggleMaximize,
  onClose,
}: TopBarProps) {
  const idPrefix = useId();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [tauriMaximized, setTauriMaximized] = useState(false);
  const menubarRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pendingFocusRef = useRef<"first" | "last" | null>(null);

  const isMaximized = controlledMaximized ?? tauriMaximized;

  useEffect(() => {
    if (controlledMaximized !== undefined || !isTauri()) return;

    let cancelled = false;
    let unlisten: (() => void) | undefined;
    const appWindow = getCurrentWindow();

    const syncMaximized = () => {
      void appWindow
        .isMaximized()
        .then((value) => {
          if (!cancelled) setTauriMaximized(value);
        })
        .catch(() => {});
    };

    syncMaximized();

    void appWindow
      .onResized(() => {
        syncMaximized();
      })
      .then((dispose) => {
        if (cancelled) {
          dispose();
        } else {
          unlisten = dispose;
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, [controlledMaximized]);

  const closeMenu = useCallback((returnFocusTo?: string | null) => {
    setOpenMenuId(null);
    pendingFocusRef.current = null;
    if (returnFocusTo) {
      triggerRefs.current[returnFocusTo]?.focus();
    }
  }, []);

  useEffect(() => {
    if (!openMenuId) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!menubarRef.current?.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(openMenuId);
      }
    };

    const handleBlur = () => closeMenu();

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", handleBlur);
    };
  }, [openMenuId, closeMenu]);

  useEffect(() => {
    if (!openMenuId || !pendingFocusRef.current) return;

    const items = dropdownRef.current?.querySelectorAll<HTMLButtonElement>(
      '[role="menuitem"]:not(:disabled)',
    );
    if (!items || items.length === 0) return;

    const target =
      pendingFocusRef.current === "last" ? items[items.length - 1] : items[0];
    target?.focus();
    pendingFocusRef.current = null;
  }, [openMenuId]);

  const openAdjacentMenu = (currentIndex: number, offset: number) => {
    if (menus.length === 0) return;
    const nextIndex = (currentIndex + offset + menus.length) % menus.length;
    const nextMenu = menus[nextIndex];
    if (!nextMenu) return;

    if (openMenuId) {
      setOpenMenuId(nextMenu.id);
    }
    triggerRefs.current[nextMenu.id]?.focus();
  };

  const handleTriggerKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    menu: TopBarMenu,
    index: number,
  ) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      openAdjacentMenu(index, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      openAdjacentMenu(index, -1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      pendingFocusRef.current = "first";
      setOpenMenuId(menu.id);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      pendingFocusRef.current = "last";
      setOpenMenuId(menu.id);
    }
  };

  const handleDropdownKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    menuIndex: number,
  ) => {
    const items = Array.from(
      dropdownRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not(:disabled)',
      ) ?? [],
    );

    if (event.key === "ArrowRight") {
      event.preventDefault();
      pendingFocusRef.current = "first";
      const next = menus[(menuIndex + 1) % menus.length];
      if (next) setOpenMenuId(next.id);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      pendingFocusRef.current = "first";
      const prev = menus[(menuIndex - 1 + menus.length) % menus.length];
      if (prev) setOpenMenuId(prev.id);
      return;
    }

    if (items.length === 0) return;

    const currentIndex = items.indexOf(
      document.activeElement as HTMLButtonElement,
    );

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length;
      items[next]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
      items[prev]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const handleMinimize = () => {
    if (onMinimize) {
      onMinimize();
      return;
    }
    if (isTauri()) {
      void getCurrentWindow().minimize().catch(() => {});
    }
  };

  const handleToggleMaximize = () => {
    if (onToggleMaximize) {
      onToggleMaximize();
      return;
    }
    if (isTauri()) {
      void getCurrentWindow().toggleMaximize().catch(() => {});
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    if (isTauri()) {
      void getCurrentWindow().close().catch(() => {});
    }
  };

  return (
    <header className="top-bar">
      <div
        ref={menubarRef}
        className="top-bar__menus"
        role="menubar"
        aria-label="Application menu"
      >
        {menus.map((menu, index) => {
          const isOpen = openMenuId === menu.id;
          const dropdownId = `${idPrefix}-${menu.id}-menu`;
          return (
            <div key={menu.id} className="top-bar__menu" role="none">
              <button
                ref={(el) => {
                  triggerRefs.current[menu.id] = el;
                }}
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={isOpen ? dropdownId : undefined}
                className="top-bar__menu-trigger"
                onClick={() => setOpenMenuId(isOpen ? null : menu.id)}
                onMouseEnter={() => {
                  if (openMenuId && openMenuId !== menu.id) {
                    setOpenMenuId(menu.id);
                  }
                }}
                onKeyDown={(event) => handleTriggerKeyDown(event, menu, index)}
              >
                {menu.label}
              </button>

              {isOpen && (
                <div
                  ref={dropdownRef}
                  id={dropdownId}
                  role="menu"
                  aria-label={menu.label}
                  className="top-bar__dropdown"
                  onKeyDown={(event) => handleDropdownKeyDown(event, index)}
                >
                  {menu.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      className="top-bar__dropdown-item"
                      onClick={() => {
                        closeMenu();
                        item.onSelect();
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div
        className="top-bar__drag-region"
        data-tauri-drag-region
        onDoubleClick={!isTauri() ? handleToggleMaximize : undefined}
      />

      <div className="top-bar__window-controls" role="group" aria-label="Window controls">
        <button
          type="button"
          className="top-bar__window-button"
          aria-label="Minimize"
          title="Minimize"
          onClick={handleMinimize}
        >
          <MinimizeIcon />
        </button>
        <button
          type="button"
          className="top-bar__window-button"
          aria-label={isMaximized ? "Restore" : "Maximize"}
          title={isMaximized ? "Restore" : "Maximize"}
          onClick={handleToggleMaximize}
        >
          {isMaximized ? <RestoreIcon /> : <MaximizeIcon />}
        </button>
        <button
          type="button"
          className="top-bar__window-button top-bar__window-button--close"
          aria-label="Close"
          title="Close"
          onClick={handleClose}
        >
          <CloseIcon />
        </button>
      </div>
    </header>
  );
}
