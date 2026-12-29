import { Component, input } from '@angular/core';
import { IRoulettePrize } from '../../models/IRoulettePrize';

@Component({
  imports: [],
  selector: 'app-modal-info-prizes',
  styleUrl: './modal-info-prizes.css',
  templateUrl: './modal-info-prizes.html',
})
export class ModalInfoPrizes {
  prizes = input<IRoulettePrize[]>([]);
  wonPrizeId = input<string>('');
}
