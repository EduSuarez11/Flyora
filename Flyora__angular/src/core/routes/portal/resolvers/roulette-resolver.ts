import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { IResponseAPI } from '../../../../modules/_shared_/models/IResponseAPI';
import { RequestNodeService } from '../../../../modules/_shared_/controllers/services/request-node-service';
import { IRoulettePrize } from '../../../../modules/area_portal/roulette/models/IRoulettePrize';

export const rouletteResolver: ResolveFn<IRoulettePrize[]> = async () => {
  const requestNode: RequestNodeService = inject(RequestNodeService);
  const response: IResponseAPI = await lastValueFrom(requestNode.GetAllPrizes());
  return response.code === 0 ? (response.data as IRoulettePrize[]) ?? [] : [];
};
