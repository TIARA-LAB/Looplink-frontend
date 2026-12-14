"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type IconName =
  | "grid"
  | "market"
  | "box"
  | "target"
  | "offer"
  | "transaction"
  | "truck"
  | "trace"
  | "building"
  | "team"
  | "chart"
  | "settings"
  | "chevron"
  | "arrow"
  | "plus"
  | "search"
  | "bell"
  | "help"
  | "leaf"
  | "close"
  | "check"
  | "download"
  | "calendar"
  | "pin"
  | "more"
  | "logout"
  | "menu";

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const paths: Record<IconName, ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    market: (
      <>
        <path d="m3 9 2-6h14l2 6M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v9h14v-9M9 21v-7h6v7" />
      </>
    ),
    box: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5ZM3 8v10l9 5 9-5V8M12 13v10M7 5.8l9 5" />
      </>
    ),
    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
    offer: (
      <>
        <path d="M20 13 11 22 2 13V3h10l8 8a1.5 1.5 0 0 1 0 2Z" />
        <circle cx="7" cy="8" r="1.3" />
      </>
    ),
    transaction: (
      <>
        <path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4" />
      </>
    ),
    truck: (
      <>
        <path d="M2 5h12v12H2zM14 9h4l4 5v3h-8" />
        <circle cx="6" cy="18" r="2.5" />
        <circle cx="18" cy="18" r="2.5" />
      </>
    ),
    trace: (
      <>
        <circle cx="6" cy="5" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="M6 7.5v7a4.5 4.5 0 0 0 4.5 4.5H15M9 5h5a4 4 0 0 1 0 8h-3" />
      </>
    ),
    building: (
      <>
        <path d="M4 21V3h12v18M16 10h4v11M2 21h20M8 7h4M8 11h4M8 15h4M9 21v-3h3v3" />
      </>
    ),
    team: (
      <>
        <circle cx="9" cy="7" r="3.5" />
        <path d="M2 21v-3a7 7 0 0 1 14 0v3M17 4a3.5 3.5 0 0 1 0 7M18 14a5 5 0 0 1 4 5v2" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h19M7 16v-5M12 16V7M17 16v-8" />
      </>
    ),
    settings: (
      <>
        <path d="m10 3-.6 3-2 .9-2.7-1L2.8 9l2.2 2v2l-2.2 2 1.9 3.1 2.7-1 2 .9.6 3h4l.6-3 2-.9 2.7 1 1.9-3.1-2.2-2v-2l2.2-2-1.9-3.1-2.7 1-2-.9-.6-3Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    chevron: <path d="m8 10 4 4 4-4" />,
    arrow: (
      <>
        <path d="M4 12h16m-6-6 6 6-6 6" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1.5-1.5 3M12 17h.01" />
      </>
    ),
    leaf: (
      <>
        <path d="M20 3C9 1 2 7 5 15c7 8 17 1 15-12ZM3 21 15 9M8 16v-5M8 16h5" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    check: <path d="m5 12 4 4L19 6" />,
    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 2v6M17 2v6M3 11h18" />
      </>
    ),
    pin: (
      <>
        <path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    more: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    logout: (
      <>
        <path d="M10 3H4v18h6M10 12h11m-4-4 4 4-4 4" />
      </>
    ),
    menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}

function useEscapeKey(
  onEscape: () => void,
  deps: any[] = []
) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onEscape();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, onEscape ? [onEscape, ...deps] : deps);
}

type ModalProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  close: () => void;
};

export function Modal({ title, subtitle, children, close }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("button, input, select, textarea")?.focus();
    function keydown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", keydown);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", keydown);
      previous?.focus();
    };
  }, [close]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={(e: React.MouseEvent) => {
        if ((e.target as HTMLElement).closest(".modal-content")) return;
        close();
      }}
    >
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={(e: React.MouseEvent) => {
          if ((e.target as HTMLElement).closest(".modal-content")) return;
          close();
        }}
      ></div>

      <div
        ref={overlayRef}
        className="relative transform overflow-hidden rounded-2xl bg-white shadow-2xl transform transition-all duration-300 ease-out"
        style={{
          transform: "scale(0.9)",
        }}
      >
        {ref.current && (
          <div
            ref={ref}
            className="modal-content w-full max-w-2xl mx-4 sm:mx-6 md:mx-8 lg:mx-10"
          >
            <div className="modal-header flex items-start justify-between gap-4 pb-6 border-b border-border">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-forest">{title}</h2>
                {subtitle && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                onClick={close}
                className="icon-button w-9 h-9 rounded-full flex items-center justify-center"
                aria-label="Close modal"
              >
                <Icon name="close" />
              </button>
            </div>

            <div className="modal-body">{children}</div>

            <div className="modal-footer flex justify-end pt-6 border-t border-border gap-3">
              <button onClick={close} className="px-4 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                Cancel
              </button>
              <button
                onClick={close}
                className="px-4 py-2 text-sm font-medium text-forest bg-forest-100 hover:bg-forest-200"
              >
                {title === "Create listing" ? "Publish listing" : "Submit"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function useModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTitle, setCurrentTitle] = useState("");

  const open = (title: string) => {
    setIsOpen(true);
    setCurrentTitle(title);
  };

  const close = () => setIsOpen(false);

  return { isOpen, open, close, currentTitle };
}