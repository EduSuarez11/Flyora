import { Component, computed, inject, OnInit, Signal } from '@angular/core';
import { IHotel } from '../models/IHotel';
import { hoteles, paginas } from '../models/HotelsData';
import { ActivatedRoute } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-hotels',
  styleUrl: './hotels.css',
  templateUrl: './hotels.html',
})
export class Hotels implements OnInit{
  ngOnInit(): void {
    console.log(this.hoteles());
  }
  private activatedRoute = inject(ActivatedRoute);

  hoteles: Signal<IHotel[] | null> = computed<IHotel[] | null>(() => this.activatedRoute.snapshot.data['hotels'] || []);
  

  //readonly hoteles: IHotel[] = hoteles;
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
