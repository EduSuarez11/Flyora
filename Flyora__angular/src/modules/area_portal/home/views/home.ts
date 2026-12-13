import { Component, computed, inject, OnInit, Signal, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ICity } from '../models/ICity';
import { IFieldDashboard } from '../models/IFieldDashboard';
import { fieldsOfDashboard } from '../models/DataFields';
import { ICountry } from '../../_shared_/models/ICountry';

interface OpcionPasajero {
  clave: string;
  nombre: string;
  detalle: string;
}

@Component({
  imports: [],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  ngOnInit(): void {
    console.log('Cities: ', this.cities())
    console.log('Countries: ', this.countries())
  }
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  cities: Signal<ICity[]> = computed<ICity[]>( () => this.activatedRoute.snapshot.data['cities'] as ICity[] || [] );
  typeSearch = signal<string>('vuelos');

  countries: Signal<ICountry[]> = computed<ICountry[]>(() => this.activatedRoute.snapshot.data['countries'] as ICountry[] || []);
  country: WritableSignal<ICountry> = signal<ICountry>({nameEN: '', nameES: '', iso2: '', iso3: '', phoneCode: ''});

  fieldsDashboard: IFieldDashboard[] = fieldsOfDashboard;
  private meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  dias_semana = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  tiposPasajeros: OpcionPasajero[] = [
    { clave: 'adultos', nombre: 'Adultos', detalle: 'A partir de 12 años' },
    { clave: 'ninos', nombre: 'Niños', detalle: 'De 2 a 11 años' },
    { clave: 'bebes', nombre: 'Bebés', detalle: 'Menos de 2 años' },
  ];

  from: WritableSignal<string | null> = signal<string | null>(null);
  to: WritableSignal<string | null> = signal<string | null>(null);
  exit: WritableSignal<Date | null> = signal<Date | null>(null);
  _return: WritableSignal<Date | null> = signal<Date | null>(null);

  activeDropdown: WritableSignal<string | null> = signal<string | null>(null);
  yearView: WritableSignal<number> = signal<number>(new Date().getFullYear());
  monthView: WritableSignal<number> = signal<number>(new Date().getMonth());

  adults: WritableSignal<number> = signal<number>(1);
  children: WritableSignal<number> = signal<number>(0);
  babies: WritableSignal<number> = signal<number>(0);
  pet: WritableSignal<boolean> = signal<boolean>(false);

  citiesFrom: Signal<ICity[]> = computed<ICity[]>(() => this.filterCities(this.from()!));
  citiesTo: Signal<ICity[]> = computed<ICity[]>(() => this.filterCities(this.to()!));

  filteredCountries: Signal<ICountry[]> = computed<ICountry[]>(() => {
    const inputSearch: string = this.country().nameES.trim().toLowerCase();

    if (inputSearch.length === 0) return [];
    return this.countries().filter((country: ICountry) => country.nameES.toLowerCase().includes(inputSearch) || country.iso3.toLowerCase().includes(inputSearch));
  });

  passengerSummary: Signal<number> = computed<number>(() => this.adults() + this.children() + this.babies());

  readonly dayOfTheMonth: Signal<number[]> = computed<number[]>(() => {
    const total = new Date(this.yearView(), this.monthView() + 1, 0).getDate();
    return Array.from({ length: total }, (_, indice) => indice + 1);
  });

  readonly emptyBoxes: Signal<number[]> = computed<number[]>(() => {
    const total = (new Date(this.yearView(), this.monthView(), 1).getDay() + 6) % 7;
    return Array.from({ length: total }, (_, indice) => indice);
  });

  readonly monthVisible: Signal<string> = computed<string>(() => `${this.meses[this.monthView()]} ${this.yearView()}`);
  readonly textExit: Signal<string> = computed<string>(() => this.formatDate(this.exit()));
  readonly textReturn: Signal<string> = computed<string>(() => this.formatDate(this._return()));

  

  private filterCities(text: string): ICity[] {
    const search = text.trim().toLowerCase();

    if (search.length === 0) return this.cities();

    return this.cities().filter((ciudad) =>
      ciudad.city.toLowerCase().includes(search) ||
      ciudad.city_ascii.toLowerCase().includes(search) ||
      ciudad.iso3.toLowerCase().includes(search)
    );
  }

  private formatDate(date: Date | null): string {
    if (date === null) return 'Elige fecha';
    return `${date.getDate()} ${this.meses[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
  }

  onCityInput(field: 'desde' | 'hasta', event: Event): void {
    const value = (event.target as HTMLInputElement).value;

    if (field === 'desde') {
      this.from.set(value);
    } else {
      this.to.set(value);
    }
    this.activeDropdown.set(value.trim() ? field : null);
  }

  openCityDropdown(field: 'desde' | 'hasta'): void {
    const value = field === 'desde' ? this.from() : this.to();
    this.activeDropdown.set(value?.trim() ? field : null);
  }

  onCountryInput(event: Event): void {
    const value: string = (event.target as HTMLInputElement).value;
    this.country.update((oldData: ICountry) => ({...oldData, nameES: value}));
    this.activeDropdown.set(value.trim() ? 'pais' : null);
  }

  chooseCountry(country: ICountry): void {
    this.country.set(country);
    this.close();
  }

  search(event: Event): void {
    event.preventDefault();

    switch (this.typeSearch()) {
      case 'hoteles': {
        if (this.country().nameES.trim() !== '') {
          this.router.navigate(
            ['/Portal/Hotels'], 
            { 
              queryParams: { 
                country: this.country().iso2, 
                page: 1,
                
              } 
            }
          );
        }
        break;
      }
      case 'vuelos':
      case 'paquetes':
      default:
        break;
    }
  }

  chooseCity(field: 'desde' | 'hasta', cityInterface: ICity): void {
    const text = `${cityInterface.city} (${cityInterface.iso3})`;

    if (field === 'desde') {
      this.from.set(text);
    } else {
      this.to.set(text);
    }

    this.close();
  }

  openDropdown(field: string): void {
    if (this.activeDropdown() === field) {
      this.close();
      return;
    }

    if (field === 'salida' || field === 'regreso') {
      const date = field === 'salida' ? this.exit() : this._return();
      const reference = date ?? new Date();
      this.yearView.set(reference.getFullYear());
      this.monthView.set(reference.getMonth());
    }

    this.activeDropdown.set(field);
  }

  close(): void {
    this.activeDropdown.set(null);
  }

  previousMonth() {
    if (this.monthView() === 0) {
      this.monthView.set(11);
      this.yearView.update((year) => year - 1);
      return;
    }

    this.monthView.update((mes) => mes - 1);
  }

  nextMonth(): void {
    if (this.monthView() === 11) {
      this.monthView.set(0);
      this.yearView.update((year) => year + 1);
      return;
    }

    this.monthView.update((month) => month + 1);
  }

  selectDay(day: number) {
    const date = new Date(this.yearView(), this.monthView(), day);

    if (this.activeDropdown() === 'regreso') {
      this._return.set(date);
    } else {
      this.exit.set(date);
    }

    this.close();
  }

  dayDisabled(day: number): boolean {
    if (this.activeDropdown() !== 'regreso') return false;
    if (this.exit() === null) return false;

    return new Date(this.yearView(), this.monthView(), day) < this.exit()!;
  }

  passingValue(key: string): number | undefined {
    switch (key) {
      case 'adultos':
        return this.adults();

      case 'ninos':
        return this.children();

      case 'bebes':
        return this.babies();
    }
    return undefined;
  }

  canChange(key: string, delta: number): boolean {
    const value = this.passingValue(key)! + delta;
    const min = key === 'adultos' ? 1 : 0;
    return value >= min && value <= 9;
  }

  changePassengers(key: string, delta: number) {
    if (!this.canChange(key, delta)) return;
    
    switch (key) {
      case 'adultos':
         this.adults.update((valor) => valor + delta);
         break;

      case 'ninos':
        this.children.update((valor) => valor + delta);
        break;

      case 'bebes':
        this.babies.update((valor) => valor + delta);
        break;
    }
  }
}
