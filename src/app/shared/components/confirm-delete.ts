import { Component, ElementRef, input, output, viewChild } from '@angular/core';
@Component({
  selector: 'app-confirm-delete',
  template: `<dialog
    #modal
    class="panel editor m-auto text-ink wrap-anywhere backdrop:bg-overlay"
    (cancel)="$event.preventDefault(); !busy() && cancel.emit()"
  >
    <h1>¿Eliminar {{ label() }}?</h1>
    <p>Esta acción no se puede deshacer.</p>
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
    <div class="flex justify-between">
      <button class="px-3.5 py-[9px]" [disabled]="busy()" (click)="cancel.emit()">Cancelar</button>
      <button
        class="bg-[#93423e] text-white px-3.5 py-[9px]"
        [disabled]="busy()"
        (click)="confirm.emit()"
      >
        Eliminar
      </button>
    </div>
  </dialog>`,
})
export class ConfirmDelete {
  readonly label = input.required<string>();
  readonly busy = input(false);
  readonly error = input('');
  readonly cancel = output<void>();
  readonly confirm = output<void>();
  private modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  ngAfterViewInit() {
    this.modal().nativeElement.showModal();
  }
}
