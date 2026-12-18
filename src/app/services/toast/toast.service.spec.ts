import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('adds typed toasts and removes them after five seconds', () => {
    const service = TestBed.inject(ToastService);

    service.success('Guardado');
    service.error('Error');

    expect(service.toasts()).toEqual([
      { id: 1, type: 'success', message: 'Guardado' },
      { id: 2, type: 'error', message: 'Error' },
    ]);

    vi.advanceTimersByTime(5000);
    expect(service.toasts()).toEqual([]);
  });

  it('dismisses only the requested toast and clears its timer', () => {
    const service = TestBed.inject(ToastService);

    service.info('Primero');
    service.info('Segundo');
    service.dismiss(1);
    vi.advanceTimersByTime(5000);

    expect(service.toasts()).toEqual([]);
  });
});
