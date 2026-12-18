import { TestBed } from '@angular/core/testing';
import { ModalService } from './modal.service';

describe('ModalService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('opens a modal with default action labels and variant', () => {
    const service = TestBed.inject(ModalService);

    service.open({ title: 'Eliminar', message: '¿Continuar?' });

    expect(service.modal()).toEqual({
      title: 'Eliminar',
      message: '¿Continuar?',
      confirmLabel: 'Confirmar',
      cancelLabel: 'Cancelar',
      variant: 'default',
    });
  });

  it('closes the modal before running its confirmation action', () => {
    const service = TestBed.inject(ModalService);
    const onConfirm = vi.fn(() => expect(service.modal()).toBeNull());
    service.open({ title: 'Eliminar', message: '¿Continuar?', onConfirm });

    service.confirm();

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(service.modal()).toBeNull();
  });

  it('runs the cancellation action and clears the active modal', () => {
    const service = TestBed.inject(ModalService);
    const onCancel = vi.fn();
    service.open({ title: 'Confirmar', message: '¿Continuar?', onCancel });

    service.cancel();

    expect(onCancel).toHaveBeenCalledOnce();
    expect(service.modal()).toBeNull();
  });
});
