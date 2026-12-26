import { Component, input } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';

@Component({
  imports: [DatePipe, DecimalPipe],
  selector: 'app-modal-info-plane-ticket',
  styleUrl: './modal-info-plane-ticket.css',
  templateUrl: './modal-info-plane-ticket.html',
})
export class ModalInfoPlaneTicket {
  ticket = input<any | null>(null);

  formatDuration(minutes: number): string {
    const total: number = Number(minutes ?? 0);
    const hours: number = Math.floor(total / 60);
    const rest: number = total % 60;
    return hours > 0 ? `${hours}h ${rest}min` : `${rest}min`;
  }
}
