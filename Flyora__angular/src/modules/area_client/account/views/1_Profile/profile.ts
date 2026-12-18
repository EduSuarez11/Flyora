import { Component, computed, inject, Signal } from '@angular/core';
import { StorageGlobal } from '../../../../_shared_/controllers/services/StorageGlobal';
import { IClient } from '../../../../_shared_/models/IClient';
import { environment } from '../../../../../environments/environment.development';
import { DatePipe } from '@angular/common';

interface MenuItem {
  label: string;
  icon: string;
  active?: boolean;
}

interface Reserva {
  tipo: 'vuelo' | 'hotel';
  titulo: string;
  fechas: string;
  detalle: string;
  imagen: string;
  estado: string;
}

interface Estadistica {
  valor: string;
  etiqueta: string;
  icon: string;
}

interface Actividad {
  icon: string;
  texto: string;
  fecha: string;
  estado: string;
}

@Component({
  imports: [DatePipe],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile {
  private storeGlobal = inject(StorageGlobal);
  client:Signal<IClient | null> = computed<IClient | null>(() => this.storeGlobal.GetDataClient()());
  url_image_hotelbeds: string = environment.URL_IMAGE_HOTELBEDS;

  readonly avatar: string = '/imagenes/profile-avatar.jpg';
  readonly heroImage: string = '/imagenes/profile-hero.jpg';
  readonly helpImage: string = '/imagenes/profile-ayuda.jpg';

  readonly userName: string = 'Edu Suarez';
  readonly userEmail: string = 'edu.suarez@example.com';

  readonly menuItems: MenuItem[] = [
    { label: 'Perfil', icon: 'profile', active: true },
    { label: 'Tickets de vuelos', icon: 'ticket' },
    { label: 'Hoteles reservados', icon: 'hotel' },
    { label: 'Logros', icon: 'medal' },
    { label: 'Área de administrador', icon: 'admin' },
  ];

  readonly reservas: Reserva[] = [
    {
      tipo: 'vuelo',
      titulo: 'Vuelo Madrid → París',
      fechas: '22 dic. 2026 – 26 dic. 2026',
      detalle: 'Air France · AF1445',
      imagen: '/imagenes/profile-vuelo.jpg',
      estado: 'Confirmado'
    },
    {
      tipo: 'hotel',
      titulo: 'Hotel Le Grand Paris',
      fechas: '22 dic. 2026 – 26 dic. 2026',
      detalle: '4 estrellas',
      imagen: '/imagenes/profile-hotel.jpg',
      estado: 'Confirmado'
    }
  ];

  readonly estadisticas: Estadistica[] = [
    { valor: '12', etiqueta: 'Vuelos', icon: 'flight' },
    { valor: '3', etiqueta: 'Hoteles', icon: 'hotel' },
    { valor: '4.6', etiqueta: 'Logros', icon: 'medal' },
  ];

  readonly actividad: Actividad[] = [
    { icon: 'flight', texto: 'Reserva de vuelo a París', fecha: '15/11/2026', estado: 'Confirmado' },
    { icon: 'hotel', texto: 'Reserva en Hotel Gran Vía', fecha: '02/10/2026', estado: 'Completada' },
    { icon: 'flight', texto: 'Reserva de vuelo a Roma', fecha: '20/08/2026', estado: 'Confirmado' },
  ];

  readonly logros: string[] = ['Miembro Premium', 'Viajero frecuente', 'Explorador'];
}
