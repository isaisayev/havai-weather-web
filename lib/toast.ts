import { Toast } from "@base-ui/react/toast";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastData {
  title: string;
  description?: string;
  type: ToastType;
}

export const toastManager = Toast.createToastManager<ToastData>();

function show(title: string, type: ToastType, description?: string) {
  toastManager.add({ data: { title, description, type }, timeout: 4000 });
}

export const toast = {
  success: (title: string, description?: string) => show(title, "success", description),
  error:   (title: string, description?: string) => show(title, "error",   description),
  warning: (title: string, description?: string) => show(title, "warning", description),
  info:    (title: string, description?: string) => show(title, "info",    description),
};
