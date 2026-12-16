import { Component, computed, input, model, ModelSignal, output, Signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { IPeopleSelection } from '../../../../area_portal/_shared_/models/IPeopleSelection';

interface OpcionPasajero {
  clave: 'adultos' | 'ninos' | 'bebes';
  nombre: string;
  detalle: string;
}

@Component({
  imports: [],
  selector: 'app-people-filter',
  styleUrl: './people-filter.css',
  templateUrl: './people-filter.html',
})
export class PeopleFilter implements FormValueControl<IPeopleSelection> {
  value: ModelSignal<IPeopleSelection> = model<IPeopleSelection>({
    adults: 1,
    children: 0,
    babies: 0,
    rooms: 1,
    pet: false
  });
  touched: ModelSignal<boolean> = model<boolean>(false);

  mode = input<string>('vuelos');
  active = input<boolean>(false);

  toggled = output<void>();
  closed = output<void>();
  selectionChange = output<IPeopleSelection>();

  tiposPasajeros: OpcionPasajero[] = [
    { clave: 'adultos', nombre: 'Adultos', detalle: 'A partir de 12 años' },
    { clave: 'ninos', nombre: 'Niños', detalle: 'De 2 a 11 años' },
    { clave: 'bebes', nombre: 'Bebés', detalle: 'Menos de 2 años' },
  ];

  adults: Signal<number> = computed<number>(() => this.value().adults);
  children: Signal<number> = computed<number>(() => this.value().children);
  babies: Signal<number> = computed<number>(() => this.value().babies);
  rooms: Signal<number> = computed<number>(() => this.value().rooms);
  pet: Signal<boolean> = computed<boolean>(() => this.value().pet);

  totalPassengers: Signal<number> = computed<number>(
    () => this.adults() + this.children() + this.babies()
  );

  summary: Signal<string> = computed<string>(() => {
    if (this.mode() === 'hoteles') {
      const rooms: string = `${this.rooms()} ${this.rooms() === 1 ? 'habitación' : 'habitaciones'}`;
      return `${this.totalPassengers()} huésped/es · ${rooms}`;
    }
    return `${this.totalPassengers()} pasajero/s${this.pet() ? ' + mascota' : ''}`;
  });

  passingValue(key: 'adultos' | 'ninos' | 'bebes' | 'habitaciones'): number {
    switch (key) {
      case 'adultos':
        return this.adults();
      case 'ninos':
        return this.children();
      case 'bebes':
        return this.babies();
      case 'habitaciones':
        return this.rooms();
    }
  }

  canChange(key: 'adultos' | 'ninos' | 'bebes' | 'habitaciones', delta: number): boolean {
    const valor: number = this.passingValue(key) + delta;
    const minimo: number = key === 'adultos' || key === 'habitaciones' ? 1 : 0;
    return valor >= minimo && valor <= 9;
  }

  changePeople(key: 'adultos' | 'ninos' | 'bebes' | 'habitaciones', delta: number): void {
    if (!this.canChange(key, delta)) {
      return;
    }

    const selection: IPeopleSelection = { ...this.value() };

    switch (key) {
      case 'adultos':
        selection.adults += delta;
        break;
      case 'ninos':
        selection.children += delta;
        break;
      case 'bebes':
        selection.babies += delta;
        break;
      case 'habitaciones':
        selection.rooms += delta;
        break;
    }

    this.value.set(selection);
    this.touched.set(true);
    this.selectionChange.emit(selection);
  }

  togglePet(event: Event): void {
    const selection: IPeopleSelection = {
      ...this.value(),
      pet: (event.target as HTMLInputElement).checked
    };
    this.value.set(selection);
    this.touched.set(true);
    this.selectionChange.emit(selection);
  }

  toggle(): void {
    this.toggled.emit();
  }

  close(): void {
    this.closed.emit();
  }
}
