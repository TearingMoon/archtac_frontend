import { Component, ElementRef, input, output, viewChild } from '@angular/core';
@Component({
  selector: 'app-confirm-delete',
  template: `<dialog
    #modal
    class="panel editor"
    (cancel)="$event.preventDefault(); !busy() && cancel.emit()"
  >
    <h1>¿Eliminar {{ label() }}?</h1>
    <p>Esta acción no se puede deshacer.</p>
    @if (error()) {
      <p role="alert">{{ error() }}</p>
    }
    <div>
      <button [disabled]="busy()" (click)="cancel.emit()">Cancelar</button>
      <button class="danger" [disabled]="busy()" (click)="confirm.emit()">Eliminar</button>
    </div>
  </dialog>`,
  styles: [
    'dialog{margin:auto;color:var(--ink);overflow-wrap:anywhere}dialog::backdrop{background:#080b0ec4}div{display:flex;justify-content:space-between}button{padding:9px 14px}.danger{background:#93423e;color:white}',
  ],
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
