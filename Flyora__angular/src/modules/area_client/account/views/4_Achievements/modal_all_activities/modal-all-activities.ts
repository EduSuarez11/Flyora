import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IRecentActivity } from '../achievements';

@Component({
  imports: [DatePipe],
  selector: 'app-modal-all-activities',
  styleUrl: './modal-all-activities.css',
  templateUrl: './modal-all-activities.html',
})
export class ModalAllActivities {
  readonly activities = input<IRecentActivity[]>([]);
}
