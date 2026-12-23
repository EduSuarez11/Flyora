import { Component, computed, inject, signal, Signal, WritableSignal } from '@angular/core';
import { StorageGlobal } from '../../../../_shared_/controllers/services/StorageGlobal';
import { IClient } from '../../../../_shared_/models/IClient';
import { FilterAccount } from '../accountSearchFilter/filter-account/filter-account';
import { ModalInfoHotel } from './modal_info_hotel/modal-info-hotel';
import { environment } from '../../../../../environments/environment.development';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { map } from 'rxjs';
import { DatePipe } from '@angular/common';

@Component({
  imports: [FilterAccount, DatePipe, ModalInfoHotel],
  selector: 'app-hotels-booked',
  styleUrl: './hotels-booked.css',
  templateUrl: './hotels-booked.html',
})
export class HotelsBooked {
  private storage = inject(StorageGlobal);
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  url_image_hotelbeds: string = environment.URL_IMAGE_HOTELBEDS;

  client: Signal<IClient | null> = computed<IClient | null>(() => this.storage.GetDataClient()());

  activeTab: WritableSignal<string> = signal<string>('all');
  searchText: WritableSignal<string> = signal<string>('');

  activeCount: Signal<number> = computed<number>(() => this.client()!.hotelesReservados!.filter((hotel: any) => hotel.status !== 'CONFIRMED').length);
  expiredCount: Signal<number> = computed<number>(() => this.client()!.hotelesReservados!.filter((hotel: any) => hotel.status === 'FINALIZED').length);

  private hotelsByTab: Signal<any[]> = computed<any[]>(() => {
    const tab: string = this.activeTab();

    if (tab === 'active') {
      return this.client()!.hotelesReservados!.filter((hotel: any) => hotel.status !== 'FINALIZED');
    }

    if (tab === 'expired') {
      return this.client()!.hotelesReservados!.filter((hotel: any) => hotel.estado === 'CONFIRMED');
    }

    return this.client()!.hotelesReservados!;
  });

  hotelsFiltered: Signal<any[]> = computed<any[]>(() => {
    const search: string = this.searchText().trim().toLowerCase();

    if (search.length === 0) return this.hotelsByTab();

    return this.hotelsByTab().filter((hotel: any) =>
      String(hotel.nombre ?? '').toLowerCase().includes(search) ||
      String(hotel.ciudad ?? '').toLowerCase().includes(search) ||
      String(hotel.pais ?? '').toLowerCase().includes(search)
    );
  });

  hotelsPerPage: number = 6;
  page: Signal<number> = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map((params: ParamMap) => Math.max(1, parseInt(params.get('pageHotel') ?? ''))),
    ), { initialValue: 1 }
  );

  totalPages: Signal<number> = computed<number>(() => Math.max(1, Math.ceil(this.hotelsFiltered().length / this.hotelsPerPage)));
  pageNumbers: Signal<number[]> = computed<number[]>(() => {
    const pages: number[] = [];
    for (let indice: number = 1; indice <= this.totalPages(); indice++) {
      pages.push(indice);
    }
    return pages;
  });

  minHotel: Signal<number> = computed<number>(() => (this.page() - 1) * this.hotelsPerPage);
  maxHotel: Signal<number> = computed<number>(() => this.page() * this.hotelsPerPage);

  hotelsVisible: Signal<any[]> = computed<any[]>(() => this.hotelsFiltered().slice(this.minHotel(), this.maxHotel()));
  from: Signal<number> = computed<number>(() => this.minHotel() + 1);
  to: Signal<number> = computed<number>(() => Math.min(this.maxHotel(), this.hotelsFiltered().length));

  selectedHotel: WritableSignal<any | null> = signal<any | null>(null);

  openDetails(hotel: any) {
    this.selectedHotel.set(hotel);
  }

  changeTab(tab: string): void {
    this.activeTab.set(tab);
  }

  changeSearch(text: string): void {
    this.searchText.set(text);
  }

  changePage(page: number): void {
    const validate: number = Math.min(Math.max(1, page), this.totalPages());
    this.router.navigate(['/Account/MyReservatedHotels'], { queryParams: { pageReservated: validate }, queryParamsHandling: 'merge' });
  }
}
