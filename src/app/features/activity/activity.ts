import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Operations } from '../../services/operations';
@Component({
  providers: [Operations],
  imports: [DatePipe],
  templateUrl: './activity.html',
  styleUrl: './activity.css',
})
export class Activity {
  ops = inject(Operations);
  constructor() {
    void this.ops.load(true);
  }
}
