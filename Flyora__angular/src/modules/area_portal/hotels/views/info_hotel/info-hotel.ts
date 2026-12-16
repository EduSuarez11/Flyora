import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, OnInit, signal, Signal, viewChild, WritableSignal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IHotel, IImage, IRoom } from '../../models/IHotel';
import { ModalAllImages } from './modal_all_images/modal-all-images';
import { ModalPerImage } from './modal_per_image/modal-per-image';
import { environment } from '../../../../../environments/environment.development';
import { toSignal } from '@angular/core/rxjs-interop';
import { lastValueFrom, map } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Calendar } from '../../../../_shared_/views/components/_calendar/calendar';
import { PeopleFilter } from '../../../../_shared_/views/components/_peopleFilter/people-filter';
import { Map as LeafletMap, Marker as LeafletMarker } from 'leaflet';
import { IPeopleSelection } from '../../../_shared_/models/IPeopleSelection';
import { ISearchRoomForm } from '../../models/ISearchRoomForm';
import { form, FormField, max, maxDate, min, minDate, required, validate, FormRoot, FieldTree, TreeValidationResult } from '@angular/forms/signals';
import { RequestNodeService } from '../../../../_shared_/controllers/services/request-node-service';
import { IRoomData } from '../../models/IRoomData';

@Component({
  imports: [ModalAllImages, ModalPerImage, Calendar, DatePipe, PeopleFilter, FormField, FormRoot],
  selector: 'app-info-hotel',
  styleUrl: './info-hotel.css',
  templateUrl: './info-hotel.html',
})
export class InfoHotel {
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  private requestNode = inject(RequestNodeService);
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
  rooms: WritableSignal<IRoomData[]> = signal<IRoomData[]>([{ code: '', name: '', rates: [] }]);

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

  private formatDate(date: Date): string {
    const year: number = date.getFullYear();
    const month: string = String(date.getMonth() + 1).padStart(2, '0');
    const day: string = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  searchModel = signal<ISearchRoomForm>({
    checkIn: null,
    checkOut: null,
    people: { adults: 1, children: 0, babies: 0, rooms: 1, pet: false }
  });

  searchRoomForm = form(
    this.searchModel,
    (schema) => {
      required(schema.checkIn, { message: 'Selecciona la fecha de entrada.' });
      minDate(schema.checkIn, this.today, { message: 'La entrada no puede ser anterior a hoy.' });

      required(schema.checkOut, { message: 'Selecciona la fecha de salida.' });
      validate(schema.checkOut, ({ value, valueOf }) => {
        const exit: Date | null = value();
        const entry: Date | null = valueOf(schema.checkIn);

        if (exit === null || entry === null) {
          return null;
        }

        if (exit <= entry) {
          return { kind: 'subsequentExit', message: 'La salida debe ser posterior a la entrada.' };
        }

        return null;
      });

      min(schema.people.adults, 1, { message: 'Debe haber al menos 1 adulto.' });
      max(schema.people.adults, 9, { message: 'Máximo 9 adultos.' });
      min(schema.people.rooms, 1, { message: 'Debe haber al menos 1 habitación.' });
      max(schema.people.rooms, 9, { message: 'Máximo 9 habitaciones.' });
      validate(schema.people, ({ value }) => {
        const persons: IPeopleSelection = value();
        const total: number = persons.adults + persons.children + persons.babies;

        if (total > 10) {
          return { kind: 'maxPeople', message: 'Máximo 10 personas.' };
        }

        return null;
      });
    },
    {
      submission: {
        action: async (
          field: FieldTree<ISearchRoomForm, string | number, "writable">,
          detail: {
            root: FieldTree<ISearchRoomForm, string | number, "writable">,
            submitted: FieldTree<unknown, string | number, "writable">
          }
        ): Promise<TreeValidationResult> => {
          //console.log(this.searchModel());
          const checkIn: Date | null = field.checkIn().value();
          const checkOut: Date | null = field.checkOut().value();

          if (checkIn === null || checkOut === null) {
            return { kind: 'missingDates', message: 'Debes seleccionar las fechas.' };
          }

          const { code, message, data } = await lastValueFrom(this.requestNode.GetRoomsByCodeHotel({
            stay: {
              checkIn: this.formatDate(checkIn),
              checkOut: this.formatDate(checkOut)
            },
            occupancies: [
              {
                adults: field.people.adults().value(),
                children: field.people.children().value(),
                rooms: field.people.rooms().value()
              }
            ],
            hotels: {
              hotel: [this.hotel().code]
            }
          }));

           console.log('Rooms del hotel: ', data);
          if (code !== 0) return { kind: 'errorGetRooms', message };
        
          this.rooms.set(data.hotels);
          return null;
        },
      }
    }
  );

  activeDateDropdown: WritableSignal<string | null> = signal<string | null>(null);
  activePeopleDropdown: WritableSignal<boolean> = signal<boolean>(false);

  togglePeopleDropdown(): void {
    this.activePeopleDropdown.update((abierto: boolean) => !abierto);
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
