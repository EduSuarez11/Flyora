import { inject, Signal } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { RequestNodeService } from '../../../../modules/_shared_/controllers/services/request-node-service';
import { toSignal } from '@angular/core/rxjs-interop';
import { IResponseAPI } from '../../../../modules/_shared_/models/IResponseAPI';
import { ICity } from '../../../../modules/area_portal/home/models/ICity';
import { lastValueFrom } from 'rxjs';

export const citiesResolver: ResolveFn<ICity[]> = async (route, state) => {
  const requestNode = inject(RequestNodeService);
  //const getTokenResponse: Signal<IResponseAPI | undefined> = toSignal<IResponseAPI>(requestNode.GetAccessToken());

  const { code, message, data } = await lastValueFrom(requestNode.GetAccessToken());
  if (code === 0) {
    console.log(data);
    // const citiesResponse: Signal<IResponseAPI | undefined> = toSignal<IResponseAPI>(requestNode.GetAllCities(getTokenResponse()?.data.accessToken));
    const citiesResponse = await lastValueFrom(requestNode.GetAllCities(data.accessToken));
    console.log(citiesResponse.code, ' | ', citiesResponse.data);
    if (citiesResponse.code === 0) {
      return citiesResponse?.data as ICity[];
    }
    
  }
  return [];
};
