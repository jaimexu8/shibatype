import { createContext, ReactNode } from "react";

export type ToastType = "success" | "info" | "warning" | "error";

export const ToastContext = createContext<{
  showToast: (
    message: string | ReactNode,
    type?: ToastType,
    duration?: number
  ) => void;
}>({
  showToast: () => {},
});
