import { Component, computed, inject, OnInit, signal, Signal, WritableSignal } from '@angular/core';
import { IHotel } from '../models/IHotel';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment.development';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  imports: [],
  selector: 'app-hotels',
  styleUrl: './hotels.css',
  templateUrl: './hotels.html',
})
export class Hotels implements OnInit{
  ngOnInit(): void {
    console.log(this.hotelsFilteredByPage());
  }
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  url_image_hotelbeds: string = environment.URL_IMAGE_HOTELBEDS;

  hotels: Signal<IHotel[]> = toSignal(
    this.activatedRoute.data.pipe( map((data) => (data['hotels'] ?? []) as IHotel[]) ),
    { initialValue: [] }
  );

  rawPage: Signal<number> = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map((params) => Math.max(1, parseInt(params.get('page') ?? '') || 1))
    ),
    {initialValue: 1}
  );

  hotelsPerPage: Signal<number> = signal<number>(25);
  limitMinHotelsForPage: Signal<number> = computed<number>(() => this.page() * this.hotelsPerPage() - this.hotelsPerPage());
  limitMaxHotelsForPage: Signal<number> = computed<number>(() => this.page() * this.hotelsPerPage());

  totalPages: Signal<number> = computed<number>(() => Math.ceil(this.hotels().length / this.hotelsPerPage()));
  page: Signal<number> = computed<number>(() => Math.min(this.rawPage(), Math.max(1, this.totalPages())));
  pageNumbers: Signal<number[]> = computed<number[]>(() => {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages(); i++) {
      pages.push(i);
    }
    return pages;
  });
  
  hotelsFilteredByPage: Signal<IHotel[]> = computed<IHotel[]>(() => this.hotels().slice(this.limitMinHotelsForPage(), this.limitMaxHotelsForPage()));

  onChangePage(page: number) {
    this.router.navigate(['/Portal/Hotels'], {queryParams: {page}, queryParamsHandling: 'merge'});
  }

  previousPage() {
    if (this.page() > 1) {
      this.router.navigate(['/Portal/Hotels'], {queryParams: {page: this.page() - 1}, queryParamsHandling: 'merge'});
    }
  }

  nextPage() {
    if (this.page() < this.totalPages()) {
      this.router.navigate(['/Portal/Hotels'], {queryParams: {page: this.page() + 1}, queryParamsHandling: 'merge'});
    }
  }

  goToHotel(code: number | undefined, countryCode: string) {
    this.router.navigate([`/Portal/${code as unknown as string}/Hotel`],  {queryParams: {country: countryCode, pageRoom: 1} });
  }
  
  //  readonly paginas: number[] = paginas;
  readonly estrellas: number[] = [4, 3, 2];
  readonly filtrosPopulares: string[] = [
    'Cancelación gratis',
    'Piscina',
    'Parking',
    'Desayuno incluido',
    'Recompensas',
  ];
  readonly opcionesOrden: string[] = [
    'Mejor coincidencia',
    'Mejor valorados',
    'Precio más bajo',
    'Distancia',
    'Ofertas',
  ];
}
