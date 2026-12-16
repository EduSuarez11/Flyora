import { Component, computed, input, model, output, signal, Signal, WritableSignal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';

@Component({
  imports: [],
  selector: 'app-calendar',
  styleUrl: './calendar.css',
  templateUrl: './calendar.html',
})
export class Calendar implements FormValueControl<Date | null> {
  readonly value = model<Date | null>(null);
  readonly touched = model<boolean>(false);

  readonly selectedDate = input<Date | null>(null);
  readonly minDate = input<Date | null>(null);
  readonly mode = input<'entrada' | 'salida'>('entrada');

  readonly dateSelected = output<Date>();
  readonly closed = output<void>();

  private readonly meses: readonly string[] = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
  ];
  readonly diasSemana: readonly string[] = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  private readonly fechaInicial: Date = this.value() ?? this.selectedDate() ?? new Date();
  readonly yearView: WritableSignal<number> = signal<number>(this.fechaInicial.getFullYear());
  readonly monthView: WritableSignal<number> = signal<number>(this.fechaInicial.getMonth());

  readonly dayOfTheMonth: Signal<number[]> = computed<number[]>(() => {
    const total: number = new Date(this.yearView(), this.monthView() + 1, 0).getDate();
    return Array.from({ length: total }, (_, indice: number) => indice + 1);
  });

  readonly emptyBoxes: Signal<number[]> = computed<number[]>(() => {
    const total: number = (new Date(this.yearView(), this.monthView(), 1).getDay() + 6) % 7;
    return Array.from({ length: total }, (_, indice: number) => indice);
  });

  readonly monthVisible: Signal<string> = computed<string>(
    () => `${this.meses[this.monthView()]} ${this.yearView()}`
  );

  readonly minAvailableDate: Signal<Date> = computed<Date>(() => {
    const minimo: Date = this.minDate() ?? new Date();
    return new Date(minimo.getFullYear(), minimo.getMonth(), minimo.getDate());
  });

  readonly monthHasSelectableDays: Signal<boolean> = computed<boolean>(() => {
    const ultimoDia: Date = new Date(this.yearView(), this.monthView() + 1, 0);
    return ultimoDia >= this.minAvailableDate();
  });

  previousMonth(): void {
    if (!this.monthHasSelectableDays()) {
      return;
    }

    if (this.monthView() === 0) {
      this.monthView.set(11);
      this.yearView.update((anio: number) => anio - 1);
      return;
    }

    this.monthView.update((mes: number) => mes - 1);
  }

  nextMonth(): void {
    if (this.monthView() === 11) {
      this.monthView.set(0);
      this.yearView.update((anio: number) => anio + 1);
      return;
    }

    this.monthView.update((mes: number) => mes + 1);
  }

  dayDisabled(day: number): boolean {
    const fecha: Date = new Date(this.yearView(), this.monthView(), day);
    return fecha < this.minAvailableDate();
  }

  selectDay(day: number): void {
    if (this.dayDisabled(day)) {
      return;
    }

    const fecha: Date = new Date(this.yearView(), this.monthView(), day);
    this.value.set(fecha);
    this.touched.set(true);
    this.dateSelected.emit(fecha);
  }

  close(): void {
    this.closed.emit();
  }
}
