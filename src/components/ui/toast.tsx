"use client";

import { useState, useEffect } from "react";
import { Icon } from "@/components/ui/icon";

export function Toast({
  title,
  description,
  duration = 4500,
}: {
  title: string;
  description?: string;
  duration?: number;
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timeout);
  }, [duration]);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-lg shadow-xl border border-border px-6 py-4 flex items-center gap-4 max-w-md z-50"
      role="alert"
    >
      <div className="flex-shrink-0">
        <Icon name="check" size={20} className="text-forest-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-forest-800">{title}</p>
        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
        )}
      </div>
      <button
        onClick={() => setVisible(false)}
        className="ml-4 text-forest-400 hover:text-forest-600 transition-colors"
        aria-label="Dismiss toast"
      >
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState({
    show: false,
    title: "",
    description: "",
  });

  const show = (opts: { title: string; description?: string; duration?: number }) => {
    setToast({ show: true, title: opts.title, description: opts.description ?? "" });
  };

  const hide = () => setToast((t) => ({ ...t, show: false }));

  return { toast, show, hide };
}