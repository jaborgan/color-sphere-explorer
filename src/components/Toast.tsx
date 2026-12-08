import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";

interface ToastMsg {
  id: number;
  title: string;
  swatch?: string;
}

const ToastCtx = createContext<(title: string, swatch?: string) => void>(() => {});

export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const notify = useCallback((title: string, swatch?: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, title, swatch }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  return (
    <ToastCtx.Provider value={notify}>
      {children}
      <ToastPrimitive.Provider swipeDirection="right">
        {toasts.map((t) => (
          <ToastPrimitive.Root key={t.id} duration={2600} className="z-50">
            <div className="glass flex items-center gap-3 rounded-xl px-4 py-3 shadow-2xl shadow-black/50">
              {t.swatch && (
                <span
                  className="h-5 w-5 shrink-0 rounded-md border border-white/25"
                  style={{ background: t.swatch }}
                />
              )}
              <ToastPrimitive.Title className="text-sm font-medium text-white">
                {t.title}
              </ToastPrimitive.Title>
            </div>
          </ToastPrimitive.Root>
        ))}
        <ToastPrimitive.Viewport className="fixed bottom-6 right-6 z-50 flex w-72 flex-col gap-2 outline-none" />
      </ToastPrimitive.Provider>
    </ToastCtx.Provider>
  );
}
