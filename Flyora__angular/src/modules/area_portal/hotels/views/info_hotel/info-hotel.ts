import { Component, computed, inject, OnInit, signal, Signal, WritableSignal } from '@angular/core';
import { IHotel, IImage, IRoom } from '../../models/IHotel';
import { ModalAllImages } from './modal_all_images/modal-all-images';
import { ModalPerImage } from './modal_per_image/modal-per-image';
import { environment } from '../../../../../environments/environment.development';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, pipe } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';

const imagen = (tipo: string, numero: number, ruta: string): IImage => ({
  imageTypeCode: tipo,
  path: ruta,
  roomCode: '',
  roomType: '',
  characteristicCode: '',
  order: numero,
  visualOrder: numero
});

@Component({
  imports: [ModalAllImages, ModalPerImage],
  selector: 'app-info-hotel',
  styleUrl: './info-hotel.css',
  templateUrl: './info-hotel.html',
})
export class InfoHotel implements OnInit {
  ngOnInit(): void {
    console.log('Hotel - info: ', this.roomsFiltered());
  }
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  hotel: Signal<IHotel> = toSignal(this.activatedRoute.data.pipe(map((data) => data['hotels'][0])))

  url_image_hotelbeds: string = environment.URL_IMAGE_HOTELBEDS;
  typesImages: string[] = ['', 'HAB', 'TER', 'RES', 'BAR', 'PIS', 'GEN', 'COM', 'DEP'];
  private roomsPerPage: number = 9;
  roomsPage: Signal<number> = toSignal(this.activatedRoute.queryParamMap.pipe( map(params => Math.max(1, parseInt(params.get('pageRoom') ?? '') || 1)) ), {initialValue: 1} );
  totalPageRooms: Signal<number> = computed<number>(() => Math.ceil(this.hotel().rooms!.length / this.roomsPerPage));
  minRoomsForPage: Signal<number> = computed<number>(() => this.roomsPage() * this.roomsPerPage - this.roomsPerPage);
  maxRoomsForPage: Signal<number> = computed<number>(() => this.roomsPage() * this.roomsPerPage);
  positionImage = signal<number>(1);

  roomsFiltered: Signal<IRoom[]> = computed<IRoom[]>(
    () =>  this.hotel().rooms!.slice(this.minRoomsForPage(), this.maxRoomsForPage())
  );
  numOfPagesTotal: Signal<number[]> = computed<number[]>(() => {
    const pages: number[] = [];
    for (let i: number = 1; i <= this.totalPageRooms(); i++) {
      pages.push(i);
    }
    return pages;
  });

  allImagesIsOpen: WritableSignal<boolean> = signal<boolean>(false);
  selectedImage: WritableSignal<IImage | null> = signal<IImage | null>(null);

  coverPhotos: IImage[] = this.hotel().images.slice(1, 6);

  changePageRooms(page: number): void {
    const validada: number = Math.min(Math.max(1, page), Math.max(1, this.totalPageRooms()));
    this.router.navigate([`/Portal/${this.hotel().code}/Hotel`], { queryParams: {roomPage: page}, queryParamsHandling: 'merge' });
  }

  openAllImages() {
    this.allImagesIsOpen.set(true);
  }

  closeAllImages() {
    this.allImagesIsOpen.set(false);
  }

  openImage(image: IImage) {
    this.selectedImage.set(image);
    this.positionImage.set(this.hotel().images.findIndex(img => img.visualOrder === image.visualOrder));
  }

  closeImage() {
    this.selectedImage.set(null);
  }
}
