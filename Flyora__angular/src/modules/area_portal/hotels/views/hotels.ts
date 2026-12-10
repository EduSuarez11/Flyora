import { Component, inject } from '@angular/core';
import { IHotel } from '../models/IHotel';
import { hoteles, paginas } from '../models/HotelsData';
import { ActivatedRoute } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-hotels',
  styleUrl: './hotels.css',
  templateUrl: './hotels.html',
})
export class Hotels {
  private activatedRoute = inject(ActivatedRoute);

  

  readonly hoteles: IHotel[] = hoteles;
  readonly paginas: number[] = paginas;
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
