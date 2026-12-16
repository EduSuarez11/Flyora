import { Component, computed, input, output, signal, Signal, WritableSignal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-calendar',
  styleUrl: './calendar.css',
  templateUrl: './calendar.html',
})
export class Calendar {
  selectedDate = input<Date | null>(null);
  minDate = input<Date | null>(null);
  mode = input<'entrada' | 'salida'>('entrada');

  dateSelected = output<Date>();
  closed = output<void>();

  private meses: string[] = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
  ];
  diasSemana: string[] = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  yearView: WritableSignal<number> = signal<number>( (this.selectedDate() ?? new Date()).getFullYear() );
  monthView: WritableSignal<number> = signal<number>( (this.selectedDate() ?? new Date()).getMonth() );

  dayOfTheMonth: Signal<number[]> = computed<number[]>(() => {
    const total: number = new Date(this.yearView(), this.monthView() + 1, 0).getDate();
    return Array.from({ length: total }, (_, indice: number) => indice + 1);
  });

  emptyBoxes: Signal<number[]> = computed<number[]>(() => {
    const total: number = (new Date(this.yearView(), this.monthView(), 1).getDay() + 6) % 7;
    return Array.from({ length: total }, (_, indice: number) => indice);
  });

  monthVisible: Signal<string> = computed<string>( () => `${this.meses[this.monthView()]} ${this.yearView()}` );

  minAvailableDate: Signal<Date> = computed<Date>(() => {
    const min: Date = this.minDate() ?? new Date();
    return new Date(min.getFullYear(), min.getMonth(), min.getDate());
  });

  monthHasSelectableDays: Signal<boolean> = computed<boolean>(() => {
    const lastDay: Date = new Date(this.yearView(), this.monthView() + 1, 0);
    return lastDay >= this.minAvailableDate();
  });

  previousMonth(): void {
    if (!this.monthHasSelectableDays()) {
      return;
    }

    if (this.monthView() === 0) {
      this.monthView.set(11);
      this.yearView.update((year: number) => year - 1);
      return;
    }

    this.monthView.update((month: number) => month - 1);
  }

  nextMonth(): void {
    if (this.monthView() === 11) {
      this.monthView.set(0);
      this.yearView.update((year: number) => year + 1);
      return;
    }

    this.monthView.update((month: number) => month + 1);
  }

  dayDisabled(day: number): boolean {
    const _date: Date = new Date(this.yearView(), this.monthView(), day);
    return _date < this.minAvailableDate();
  }

  selectDay(day: number): void {
    if (this.dayDisabled(day)) {
      return;
    }

    this.dateSelected.emit(new Date(this.yearView(), this.monthView(), day));
  }

  close(): void {
    this.closed.emit();
  }
}
