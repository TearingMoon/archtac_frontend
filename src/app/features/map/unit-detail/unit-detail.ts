import { affiliations } from '../../../shared/affiliations';
import { Component, input, output } from '@angular/core';
import { LucideSquarePen, LucideX } from '@lucide/angular';
import { Unit, states } from '../../../services/operations';
import { UnitSymbol } from '../../../shared/components/unit-symbol/unit-symbol';
@Component({
  selector: 'app-unit-detail',
  imports: [UnitSymbol, LucideSquarePen, LucideX],
  templateUrl: './unit-detail.html',
})
export class UnitDetail {
  readonly affiliations = affiliations;
  readonly states = states;
  readonly unit = input.required<Unit>();
  readonly remove = output<void>();
  readonly edit = output<void>();
  readonly close = output<void>();
}
