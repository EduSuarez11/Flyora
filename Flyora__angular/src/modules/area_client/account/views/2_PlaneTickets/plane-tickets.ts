import { Component, computed, inject, signal, Signal, WritableSignal } from '@angular/core';
import { StorageGlobal } from '../../../../_shared_/controllers/services/StorageGlobal';
import { IClient } from '../../../../_shared_/models/IClient';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { map } from 'rxjs';
import { environment } from '../../../../../environments/environment.development';

@Component({
  imports: [],
  selector: 'app-plane-tickets',
  styleUrl: './plane-tickets.css',
  templateUrl: './plane-tickets.html',
})
export class PlaneTickets {
  private storage = inject(StorageGlobal);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  url_image_hotelbeds: string = environment.URL_IMAGE_HOTELBEDS;

  client: Signal<IClient | null> = computed<IClient | null>(() => this.storage.GetDataClient()());

  ticketsPerPage: number = 6;
  page: Signal<number> = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map((params: ParamMap) => Math.max(1, parseInt(params.get('pageFlight') ?? '') || 1))
    ), { initialValue: 1 }
  );

  totalPages: Signal<number> = computed<number>(() => Math.max(1, Math.ceil(this.client()!.ticketsComprados!.length / this.ticketsPerPage)));

  pageNumbers: Signal<number[]> = computed<number[]>(() => {
    const pages: number[] = [];
    for (let index: number = 1; index <= this.totalPages(); index++) {
      pages.push(index);
    }
    return pages;
  });

  minTicket: Signal<number> = computed<number>(() => (this.page() - 1) * this.ticketsPerPage);
  maxTicket: Signal<number> = computed<number>(() => this.page() * this.ticketsPerPage);

  ticketsVisibles: Signal<any[]> = computed<any[]>(() => this.client()!.ticketsComprados!.slice(this.minTicket(), this.maxTicket()));

  from: Signal<number> = computed<number>(() => this.minTicket() + 1);
  to: Signal<number> = computed<number>(() => Math.min(this.maxTicket(), this.client()!.ticketsComprados!.length));

  changePage(page: number) {
    const validatePage: number = Math.min(Math.max(1, page), this.totalPages());
    this.router.navigate(['Account/MyTickets'], { queryParams: { pageFlight: validatePage }, queryParamsHandling: 'merge' });
  }
}
