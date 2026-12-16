import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, OnInit, signal, Signal, viewChild, WritableSignal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IHotel, IImage, IRoom } from '../../models/IHotel';
import { ModalAllImages } from './modal_all_images/modal-all-images';
import { ModalPerImage } from './modal_per_image/modal-per-image';
import { environment } from '../../../../../environments/environment.development';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Calendar } from '../../../../_shared_/views/components/_calendar/calendar';
import { IPeopleSelection, PeopleFilter } from '../../../../_shared_/views/components/_peopleFilter/people-filter';
import { Map as LeafletMap, Marker as LeafletMarker } from 'leaflet';

@Component({
  imports: [ModalAllImages, ModalPerImage, Calendar, DatePipe, PeopleFilter],
  selector: 'app-info-hotel',
  styleUrl: './info-hotel.css',
  templateUrl: './info-hotel.html',
})
export class InfoHotel {
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  url_image_hotelbeds: string = environment.URL_IMAGE_HOTELBEDS;
  typesImages: string[] = ['', 'HAB', 'TER', 'RES', 'BAR', 'PIS', 'GEN', 'COM', 'DEP'];
  private roomsPerPage: number = 9;

  // Mapa del hotel
  private destroyRef = inject(DestroyRef);
  private mapContainer = viewChild.required<ElementRef<HTMLDivElement>>('mapContainer');
  private leaflet?: typeof import('leaflet');
  private map?: LeafletMap;
  private marker?: LeafletMarker;
  mapError: WritableSignal<string> = signal<string>('');

  constructor() {
    effect(() => {
      if (this.leaflet) {
        this.showHotelUbication(this.hotel());
      }
    });

    afterNextRender({ mixedReadWrite: () => this.initializeMap() });

    this.destroyRef.onDestroy(() => {
      this.map?.remove();
      this.map = undefined;
      this.marker = undefined;
    });
  }

  hotel: Signal<IHotel> = toSignal(this.activatedRoute.data.pipe(map((data) => data['hotels'][0])), { initialValue: [] })
  
  roomsPage: Signal<number> = toSignal(this.activatedRoute.queryParamMap.pipe(map(params => Math.max(1, parseInt(params.get('pageRoom') ?? '') || 1))), { initialValue: 1 });
  totalPageRooms: Signal<number> = computed<number>(() => Math.ceil(this.hotel().rooms!.length / this.roomsPerPage));
  minRoomsForPage: Signal<number> = computed<number>(() => this.roomsPage() * this.roomsPerPage - this.roomsPerPage);
  maxRoomsForPage: Signal<number> = computed<number>(() => this.roomsPage() * this.roomsPerPage);
  positionImage = signal<number>(1);

  roomsFiltered: Signal<IRoom[]> = computed<IRoom[]>(
    () => this.hotel().rooms!.slice(this.minRoomsForPage(), this.maxRoomsForPage())
  );
  numOfPagesTotal: Signal<number[]> = computed<number[]>(() => {
    const pages: number[] = [];
    for (let i: number = 1; i <= this.totalPageRooms(); i++) {
      pages.push(i);
    }
    return pages;
  });

  today: Date = new Date();
  checkIn: WritableSignal<Date | null> = signal<Date | null>(null);
  checkOut: WritableSignal<Date | null> = signal<Date | null>(null);
  activeDateDropdown: WritableSignal<string | null> = signal<string | null>(null);
  activePeopleDropdown: WritableSignal<boolean> = signal<boolean>(false);
  selectedPeople: WritableSignal<IPeopleSelection> = signal<IPeopleSelection>({
    adults: 1,
    children: 0,
    babies: 0,
    rooms: 1,
    pet: false
  });

  togglePeopleDropdown(): void {
    this.activePeopleDropdown.update((abierto: boolean) => !abierto);
  }

  onSelectionChange(seleccion: IPeopleSelection): void {
    this.selectedPeople.set(seleccion);
  }

  buscarHabitaciones(): void {
    console.log('Entrada:', this.checkIn());
    console.log('Salida:', this.checkOut());
    console.log('Personas:', this.selectedPeople());
  }

  toggleDateDropdown(campo: 'entrada' | 'salida') {
    if (this.activeDateDropdown() === campo) {
      this.activeDateDropdown.set(null);
      return;
    }
    this.activeDateDropdown.set(campo);
  }



  allImagesIsOpen: WritableSignal<boolean> = signal<boolean>(false);
  selectedImage: WritableSignal<IImage | null> = signal<IImage | null>(null);

  coverPhotos: IImage[] = this.hotel().images.slice(1, 6);

  changePageRooms(page: number): void {
    const validada: number = Math.min(Math.max(1, page), Math.max(1, this.totalPageRooms()));
    this.router.navigate([`/Portal/${this.hotel().code}/Hotel`], { queryParams: { roomPage: page }, queryParamsHandling: 'merge' });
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


  private showHotelUbication(hotel: IHotel) {
    const L = this.leaflet;
    if (!this.leaflet) return;
    if (!hotel.coordinates || !Number.isFinite(hotel.coordinates.latitude) ||
      !Number.isFinite(hotel.coordinates.longitude) || hotel.coordinates.latitude < -90 ||
      hotel.coordinates.latitude > 90 || hotel.coordinates.longitude < -180 ||
      hotel.coordinates.longitude > 180
    ) {
      this.marker?.remove();
      this.marker = undefined;

      this.mapError.set(`El hotel ${hotel.name?.content} no dispone de coordenadas válidas`);
      return;
    }
    this.mapError.set('');

    if (!this.map) {
      const createdMap = L?.map(this.mapContainer()?.nativeElement, {
        center: [hotel.coordinates.latitude, hotel.coordinates.longitude],
        zoom: 18,
        minZoom: 3,
        maxZoom: 21,
        scrollWheelZoom: true
      });

      L?.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 21,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">' + 'OpenStreetMap</a> contributors'
      }).addTo(createdMap!);

      this.map = createdMap;
    } else {
      this.map.setView([hotel.coordinates.latitude, hotel.coordinates.longitude], 18);
    }
    this.marker?.remove();

    this.marker = L?.marker([hotel.coordinates.latitude, hotel.coordinates.longitude], {
      icon: L.icon({
        iconUrl: new URL('images_map/marker-icon.png', document.baseURI).toString(),
        // Icono para pantallas Retina.
        iconRetinaUrl: new URL('images_map/marker-icon-2x.png', document.baseURI).toString(),
        // Sombra del marcador.
        shadowUrl: new URL('images_map/marker-shadow.png', document.baseURI).toString(),
        // Dimensiones del marcador.
        iconSize: [25, 41],
        // Punto geográfico al que apunta el marcador.
        iconAnchor: [12, 41],
        // Posición de la ventana emergente.
        popupAnchor: [1, -34],
        // Sombra
        shadowSize: [41, 41]
      }),
      title: hotel.name?.content,
      alt: hotel.address.street
    }).addTo(this.map!);
  }


  private async initializeMap(): Promise<void> {
    try {
      const L = await import('leaflet');
      if (this.destroyRef.destroyed) {
        return;
      }
      this.leaflet = L;
      this.showHotelUbication(this.hotel());
    } catch (error) {
      console.log('Error al cargar leaflet: ', error);
      this.mapError.set('No se ha podido cargar el mapa.');
    }
  }

}
