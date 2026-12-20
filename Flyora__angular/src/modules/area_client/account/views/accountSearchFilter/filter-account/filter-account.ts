import { Component, input, output, signal, WritableSignal } from '@angular/core';

interface FilterTab {
  key: string;
  label: string;
}

@Component({
  imports: [],
  selector: 'app-filter-account',
  styleUrl: './filter-account.css',
  templateUrl: './filter-account.html',
})
export class FilterAccount {
  readonly total = input<number>(0);
  readonly active = input<number>(0);
  readonly expired = input<number>(0);

  readonly tabChange = output<string>();
  readonly searchChange = output<string>();

  readonly tabs: FilterTab[] = [
    { key: 'all', label: 'Todas' },
    { key: 'active', label: 'Activas' },
    { key: 'expired', label: 'Caducadas' },
  ];

  readonly activeTab: WritableSignal<string> = signal<string>('all');
  readonly searchText: WritableSignal<string> = signal<string>('');

  selectTab(key: string): void {
    this.activeTab.set(key);
    this.tabChange.emit(key);
  }

  onSearch(event: Event): void {
    const value: string = (event.target as HTMLInputElement).value;
    this.searchText.set(value);
    this.searchChange.emit(value);
  }

  countFor(key: string): number {
    if (key === 'active') return this.active();
    if (key === 'expired') return this.expired();
    return this.total();
  }
}
