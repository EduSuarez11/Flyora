import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { RequestNodeService } from '../../../../modules/_shared_/controllers/services/request-node-service';
import { IFlight } from '../../../../modules/area_portal/flights/models/IFlight';
import { lastValueFrom } from 'rxjs';

export const flightsResolver: ResolveFn<IFlight[]> = async (route, state) => {
  try {
    const requestNode = inject(RequestNodeService);
    const dataResponse = await lastValueFrom(requestNode.GetAccessToken('GetAccessTokenFlightApi'));

    if (dataResponse.code !== 0) throw new Error(dataResponse.message);

    const {code, message, data} = await lastValueFrom(requestNode.GetFlightsMoreCheap(dataResponse.data.accessToken));

    if (code !== 0) throw new Error(message);

    return data as IFlight[];
  } catch (error) {
    console.log('Resolver flight error: ', error);
    return [];
  }
};
