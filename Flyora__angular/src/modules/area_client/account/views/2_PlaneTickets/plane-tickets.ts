import { Component, computed, inject, signal, Signal, WritableSignal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { map } from 'rxjs';
import { StorageGlobal } from '../../../../_shared_/controllers/services/StorageGlobal';
import { IClient } from '../../../../_shared_/models/IClient';
import { ModalInfoPlaneTicket } from './modal_info_planeTicket/modal-info-plane-ticket';

@Component({
  imports: [DatePipe, ModalInfoPlaneTicket, DecimalPipe],
  selector: 'app-plane-tickets',
  styleUrl: './plane-tickets.css',
  templateUrl: './plane-tickets.html',
})
export class PlaneTickets {
  private storage = inject(StorageGlobal);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  client: Signal<IClient | null> = computed<IClient | null>(() => this.storage.GetDataClient()());
  ticketsPerPage: number = 6;

  page: Signal<number> = toSignal<number, 1>(
    this.activatedRoute.queryParamMap.pipe(
      map((params: ParamMap) => Math.max(1, parseInt(params.get('pageFlight') ?? '') || 1))
    ), { initialValue: 1 }
  );

  totalPages: Signal<number> = computed<number>(() => Math.max(1, Math.ceil((this.client()?.ticketsComprados ?? []).length / this.ticketsPerPage)));

  pageNumbers: Signal<number[]> = computed<number[]>(() => {
    const pages: number[] = [];
    for (let index: number = 1; index <= this.totalPages(); index++) {
      pages.push(index);
    }
    return pages;
  });

  minTicket: Signal<number> = computed<number>(() => (this.page() - 1) * this.ticketsPerPage);
  maxTicket: Signal<number> = computed<number>(() => this.page() * this.ticketsPerPage);

  ticketsVisibles: Signal<any[]> = computed<any[]>(() => (this.client()?.ticketsComprados ?? []).slice(this.minTicket(), this.maxTicket()));

  from: Signal<number> = computed<number>(() => this.minTicket() + 1);
  to: Signal<number> = computed<number>(() => Math.min(this.maxTicket(), (this.client()?.ticketsComprados ?? []).length));

  selectedTicket: WritableSignal<any | null> = signal<any | null>(null);

  openDetails(ticket: any): void {
    this.selectedTicket.set(ticket);
  }

  formatDuration(minutes: number): string {
    const hours: number = Math.floor(minutes / 60);
    const rest: number = minutes % 60;
    return hours > 0 ? `${hours}h ${rest}min` : `${rest}min`;
  }

  changePage(page: number): void {
    const validatedPage: number = Math.min(Math.max(1, page), this.totalPages());
    this.router.navigate(['Account/MyTickets'], {
      queryParams: { pageFlight: validatedPage },
      queryParamsHandling: 'merge'
    });
  }
}
