import { Injectable, signal } from '@angular/core';

export type ModalVariant = 'default' | 'danger';

export interface ModalOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ModalVariant;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface ActiveModal extends ModalOptions {
  confirmLabel: string;
  cancelLabel: string;
  variant: ModalVariant;
}

@Injectable({ providedIn: 'root' })
export class ModalService {
  private readonly activeModal = signal<ActiveModal | null>(null);

  readonly modal = this.activeModal.asReadonly();

  open(options: ModalOptions): void {
    this.activeModal.set({
      ...options,
      confirmLabel: options.confirmLabel ?? 'Confirmar',
      cancelLabel: options.cancelLabel ?? 'Cancelar',
      variant: options.variant ?? 'default',
    });
  }

  confirm(): void {
    const modal = this.activeModal();
    this.activeModal.set(null);
    modal?.onConfirm?.();
  }

  cancel(): void {
    const modal = this.activeModal();
    this.activeModal.set(null);
    modal?.onCancel?.();
  }

  close(): void {
    this.activeModal.set(null);
  }
}