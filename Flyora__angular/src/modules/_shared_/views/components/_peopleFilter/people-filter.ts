import { Component, computed, input, output, signal, Signal, WritableSignal } from '@angular/core';

export interface IPeopleSelection {
  adults: number;
  children: number;
  babies: number;
  rooms: number;
  pet: boolean;
}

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
export class PeopleFilter {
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

  adults: WritableSignal<number> = signal<number>(1);
  children: WritableSignal<number> = signal<number>(0);
  babies: WritableSignal<number> = signal<number>(0);
  rooms: WritableSignal<number> = signal<number>(1);
  pet: WritableSignal<boolean> = signal<boolean>(false);

  totalPasajeros: Signal<number> = computed<number>(
    () => this.adults() + this.children() + this.babies()
  );

  summary: Signal<string> = computed<string>(() => {
    if (this.mode() === 'hoteles') {
      const habitaciones: string = `${this.rooms()} ${this.rooms() === 1 ? 'habitación' : 'habitaciones'}`;
      return `${this.adults() + this.children()} huésped/es · ${habitaciones}`;
    }
    return `${this.totalPasajeros()} pasajero/s${this.pet() ? ' + mascota' : ''}`;
  });

  passingValue(key: string): number {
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
    return 0;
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

    switch (key) {
      case 'adultos':
        this.adults.update((valor: number) => valor + delta);
        break;
      case 'ninos':
        this.children.update((valor: number) => valor + delta);
        break;
      case 'bebes':
        this.babies.update((valor: number) => valor + delta);
        break;
      case 'habitaciones':
        this.rooms.update((valor: number) => valor + delta);
        break;
    }

    this.selectionEmit();
  }

  togglePet(event: Event): void {
    this.pet.set((event.target as HTMLInputElement).checked);
    this.selectionEmit();
  }

  toggle(): void {
    this.toggled.emit();
  }

  close(): void {
    this.closed.emit();
  }

  private selectionEmit(): void {
    const isHotels: boolean = this.mode() === 'hoteles';
    const selection: IPeopleSelection = {
      adults: this.adults(),
      children: this.children(),
      babies: isHotels ? 0 : this.babies(),
      rooms: isHotels ? this.rooms() : 0,
      pet: isHotels ? false : this.pet()
    };
    this.selectionChange.emit(selection);
  }
}
