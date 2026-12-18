import { Injectable, signal } from '@angular/core';

export type ToastType = 'error' | 'success' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

const TOAST_DURATION_MS = 5000;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toastList = signal<Toast[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 1;

  readonly toasts = this.toastList.asReadonly();

  show(message: string, type: ToastType = 'info'): void {
    const toast: Toast = { id: this.nextId++, type, message };
    this.toastList.update((toasts) => [...toasts, toast]);
    this.timers.set(toast.id, setTimeout(() => this.dismiss(toast.id), TOAST_DURATION_MS));
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }

    this.toastList.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }
}