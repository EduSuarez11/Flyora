import { Component, computed, input, Signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { environment } from '../../../../../../environments/environment.development';

interface IHotelInfoView {
  nombre: string;
  ciudad: string;
  pais: string;
  estrellas: number[];
  imagen: string;
  direccion: string;
  descripcion: string;
  checkIn: number;
  checkOut: number;
  estado: string;
  codigoReserva: number;
  habitacion: string;
  adultos: number;
  ninos: number;
  codigoHabitacion: string;
  descuento: number;
  precioHabitacion: number;
  precioTotal: number;
  moneda: string;
  mapsUrl: string;
}

@Component({
  imports: [DatePipe, DecimalPipe],
  selector: 'app-modal-info-hotel',
  styleUrl: './modal-info-hotel.css',
  templateUrl: './modal-info-hotel.html',
})
export class ModalInfoHotel {
  constructor() {
    console.log(`Hotel escogido: ${this.hotel()}`)
  }
  hotel = input<any | null>(null);
  imageBaseUrl: string = environment.URL_IMAGE_HOTELBEDS;

  numberOfStars: number[] = Array.from<number>({length: parseInt(this.hotel()?.categoryCode.split('')[0])});
  noches: Signal<number> = computed<number>(() => this.hotel()?.checkIn > 0 && this.hotel()?.checkOut > this.hotel()?.checkIn ? Math.max(1, Math.round((this.hotel()?.checkOut - this.hotel()?.checkIn) / (1000 * 60 * 60 * 24))) : 1);

  latitud: Signal<string> = computed<string>(() => String(this.hotel()?.coordinates?.latitude ?? ''));
  longitud: Signal<string> = computed<string>(() => String(this.hotel()?.coordinates?.longitude ?? ''));
  urlGoogleMaps: Signal<string> = computed<string>(() => `https://www.google.com/maps?q=${this.latitud()},${this.longitud()}`)

}
