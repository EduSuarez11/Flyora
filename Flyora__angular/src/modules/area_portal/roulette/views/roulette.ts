import { DatePipe } from '@angular/common';
import { Component, computed, ElementRef, inject, Signal, signal, viewChild, WritableSignal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { IResponseAPI } from '../../../_shared_/models/IResponseAPI';
import { StorageGlobal } from '../../../_shared_/controllers/services/StorageGlobal';
import { RequestNodeService } from '../../../_shared_/controllers/services/request-node-service';
import { IClient } from '../../../_shared_/models/IClient';
import { IRuletaHistoryItem } from '../../../area_client/_shared_/models/IAccount';
import { IRoulettePrize, IRouletteThrowResult } from '../models/IRoulettePrize';
import { buildWheelGradient, getNextSpinDate } from '../models/roulette-data';
import { ModalInfoPrizes } from './modal_info_prizes/modal-info-prizes';

@Component({
  imports: [DatePipe, ModalInfoPrizes],
  selector: 'app-roulette',
  styleUrl: './roulette.css',
  templateUrl: './roulette.html',
})
export class Roulette {
  private activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  private storage: StorageGlobal = inject(StorageGlobal);
  private requestNode: RequestNodeService = inject(RequestNodeService);
  private wheel = viewChild<ElementRef<HTMLDivElement>>('wheel');

  client: Signal<IClient | null> = computed<IClient | null>(() => this.storage.GetDataClient()());
  nextSpinDate: Signal<Date | null> = computed<Date | null>(() =>
    getNextSpinDate(Number(this.client()?.cuenta.ruleta?.fechaUltimaTirada ?? 0))
  );

  prizes: Signal<IRoulettePrize[]> = computed<IRoulettePrize[]>(() =>
    ((this.activatedRoute.snapshot.data['prizes'] as IRoulettePrize[]) ?? [])
      .slice()
      .sort((a: IRoulettePrize, b: IRoulettePrize) => Number(a.index) - Number(b.index))
  );
  segmentAngle: Signal<number> = computed<number>(() =>
    this.prizes().length > 0 ? 360 / this.prizes().length : 0
  );
  wheelGradient: Signal<string> = computed<string>(() => buildWheelGradient(this.prizes()));

  ruletaHistorial: Signal<IRuletaHistoryItem[]> = computed<IRuletaHistoryItem[]>(() =>
    (this.client()?.cuenta.ruleta?.historial ?? []).slice(0, 3)
  );
  lastPrize: Signal<IRoulettePrize | null> = computed<IRoulettePrize | null>(() => {
    const latest: IRuletaHistoryItem | undefined = this.ruletaHistorial()[0];
    return latest ? this.prizes().find((prize: IRoulettePrize) => prize._id === latest._id) ?? null : null;
  });
  visiblePrizes: Signal<IRoulettePrize[]> = computed<IRoulettePrize[]>(() => this.prizes().slice(0, 3));
  wonPrizeId: Signal<string> = computed<string>(() => this.lastPrize()?._id ?? '');

  isSpinning: WritableSignal<boolean> = signal<boolean>(false);
  rotationDeg: WritableSignal<number> = signal<number>(0);
  errorMessage: WritableSignal<string> = signal<string>('');

  private pendingResult: IRouletteThrowResult | null = null;
  private spinsBeforeResult: number = 4;
  private extraSpinsAfterResult: number = 2;

  segmentTransform(index: number): string {
    const angle: number = index * this.segmentAngle();
    return `rotate(${angle}deg) translateY(-106px) rotate(${-angle}deg)`;
  }

  prizeColor(idPrize: string): string {
    return this.prizes().find((prize: IRoulettePrize) => prize._id === idPrize)?.color ?? '#6366F1';
  }

  async spin(): Promise<void> {
    if (this.isSpinning()) return;
    this.errorMessage.set('');
    this.isSpinning.set(true);

    const provisionalRotation: number = this.rotationDeg() + 360 * this.spinsBeforeResult;
    this.rotationDeg.set(provisionalRotation);

    const token: string = this.storage.GetTokens()().accessToken;
    try {
      const response: IResponseAPI = await firstValueFrom(this.requestNode.ThrowRoulette(token));
      if (response.code !== 0 || !response.data) {
        throw new Error(response.message || 'No se pudo realizar la tirada.');
      }

      const result: IRouletteThrowResult = response.data as IRouletteThrowResult;
      const segmentAngle: number = this.segmentAngle();
      const targetMod: number = (360 - result.index * segmentAngle + 360) % 360;
      const currentMod: number = ((provisionalRotation % 360) + 360) % 360;
      const offset: number = (Math.random() * 2 - 1) * segmentAngle * 0.3;
      const delta: number = ((targetMod - currentMod + 360) % 360) + offset;

      this.rotationDeg.set(provisionalRotation + 360 * this.extraSpinsAfterResult + delta);
      this.pendingResult = result;
    } catch (error: unknown) {
      this.stopSpin();
      this.errorMessage.set(this.getErrorMessage(error));
    }
  }

  onSpinEnd(event: TransitionEvent): void {
    if (event.propertyName !== 'transform' || !this.pendingResult) return;

    const result: IRouletteThrowResult = this.pendingResult;
    this.pendingResult = null;
    this.saveThrowResult(result);
    this.isSpinning.set(false);
  }

  private saveThrowResult(result: IRouletteThrowResult): void {
    const currentClient: IClient | null = this.client();
    if (!currentClient) return;

    const updatedClient: IClient = {
      ...currentClient,
      cuenta: {
        ...currentClient.cuenta,
        ruleta: result.ruleta ?? {
          ...currentClient.cuenta.ruleta,
          historial: [...currentClient.cuenta.ruleta.historial, result.historial],
          fechaUltimaTirada: Number(result.fechaUltimaTirada ?? Date.now())
        }
      },
      misCuponesDescuento: result.misCuponesDescuento ?? currentClient.misCuponesDescuento ?? []
    };
    this.storage.SetDataClient(updatedClient);
  }

  private stopSpin(): void {
    const wheel: HTMLDivElement | undefined = this.wheel()?.nativeElement;
    const currentAngle: number = wheel ? this.getCurrentAngle(wheel) : this.rotationDeg() % 360;
    this.isSpinning.set(false);
    this.rotationDeg.set(currentAngle);
    this.pendingResult = null;
  }

  private getCurrentAngle(wheel: HTMLDivElement): number {
    const transform: string = getComputedStyle(wheel).transform;
    if (!transform || transform === 'none') return this.rotationDeg() % 360;
    const matrix: DOMMatrixReadOnly = new DOMMatrixReadOnly(transform);
    return Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    return 'No se pudo realizar la tirada. Inténtalo de nuevo.';
  }
}
