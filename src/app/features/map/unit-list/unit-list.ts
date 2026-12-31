import { affiliationOptions } from '../../../shared/affiliations';
import { Component, input, output } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { Unit, states } from '../../../services/operations';
import { UnitSymbol } from '../../../shared/components/unit-symbol/unit-symbol';
@Component({
  selector: 'app-unit-list',
  imports: [UnitSymbol, LucideX],
  templateUrl: './unit-list.html',
})
export class UnitList {
  readonly affiliationOptions = affiliationOptions;
  readonly states = states;
  readonly units = input.required<Unit[]>();
  readonly selected = input<Unit>();
  readonly filter = input.required<number>();
  readonly changeFilter = output<number>();
  readonly zoomTo = output<Unit>();
  readonly choose = output<Unit>();
  readonly create = output<void>();
  readonly affiliation = input('');
  readonly filterAffiliation = output<string>();
  readonly close = output<void>();
}
