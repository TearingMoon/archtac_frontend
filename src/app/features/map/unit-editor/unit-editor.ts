import { affiliationOptions } from '../../../shared/affiliations';
import { UnitSymbol } from '../../../shared/components/unit-symbol/unit-symbol';
import { ElementRef, viewChild, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideCrosshair } from '@lucide/angular';
import { Unit, states } from '../../../services/operations';
@Component({
  selector: 'app-unit-editor',
  imports: [UnitSymbol, FormsModule, LucideCrosshair],
  templateUrl: './unit-editor.html',
})
export class UnitEditor {
  private nameField = viewChild.required<ElementRef<HTMLInputElement>>('nameField');
  ngAfterViewInit() {
    this.nameField().nativeElement.focus({ preventScroll: true });
  }
  readonly types = [
    'Infantería',
    'Blindados',
    'Artillería',
    'Reconocimiento',
    'Sanidad',
    'Logística',
  ];
  readonly affiliationOptions = affiliationOptions;
  readonly states = states;
  readonly unit = input.required<Unit>();
  readonly saving = input(false);
  readonly error = input('');
  readonly save = output<Unit>();
  readonly pick = output<void>();
  readonly cancel = output<void>();
}
