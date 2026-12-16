import { Component, computed, inject, OnInit, Signal, signal, WritableSignal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ICity } from '../models/ICity';
import { IFieldDashboard } from '../models/IFieldDashboard';
import { fieldsOfDashboard } from '../models/DataFields';
import { ICountry } from '../../_shared_/models/ICountry';
import { Calendar } from '../../../_shared_/views/components/_calendar/calendar';
import { PeopleFilter } from '../../../_shared_/views/components/_peopleFilter/people-filter';

@Component({
  imports: [Calendar, PeopleFilter],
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
  readonly today: Date = new Date();

  fieldsDashboard: IFieldDashboard[] = fieldsOfDashboard;
  private meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  from: WritableSignal<string | null> = signal<string | null>(null);
  to: WritableSignal<string | null> = signal<string | null>(null);
  exit: WritableSignal<Date | null> = signal<Date | null>(null);
  _return: WritableSignal<Date | null> = signal<Date | null>(null);

  activeDropdown: WritableSignal<string | null> = signal<string | null>(null);

  citiesFrom: Signal<ICity[]> = computed<ICity[]>(() => this.filterCities(this.from()!));
  citiesTo: Signal<ICity[]> = computed<ICity[]>(() => this.filterCities(this.to()!));

  filteredCountries: Signal<ICountry[]> = computed<ICountry[]>(() => {
    const inputSearch: string = this.country().nameES.trim().toLowerCase();

    if (inputSearch.length === 0) return [];
    return this.countries().filter((country: ICountry) => country.nameES.toLowerCase().includes(inputSearch) || country.iso3.toLowerCase().includes(inputSearch));
  });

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

    this.activeDropdown.set(field);
  }

  close(): void {
    this.activeDropdown.set(null);
  }

}
