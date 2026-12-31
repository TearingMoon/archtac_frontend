import { UnitSymbol } from '../../../shared/components/unit-symbol/unit-symbol';
import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideCrosshair } from '@lucide/angular';
import { Unit, states } from '../../../services/operations';
@Component({
  selector: 'app-unit-editor',
  imports: [UnitSymbol, FormsModule, LucideCrosshair],
  templateUrl: './unit-editor.html',
  styleUrl: './unit-editor.css',
})
export class UnitEditor {
  readonly types = [
    'Infantería',
    'Blindados',
    'Artillería',
    'Reconocimiento',
    'Sanidad',
    'Logística',
  ];
  readonly states = states;
  readonly unit = input.required<Unit>();
  readonly saving = input(false);
  readonly error = input('');
  readonly save = output<Unit>();
  readonly pick = output<void>();
  readonly cancel = output<void>();
}
