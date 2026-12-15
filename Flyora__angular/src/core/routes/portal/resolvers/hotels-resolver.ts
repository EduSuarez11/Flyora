import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { RequestNodeService } from '../../../../modules/_shared_/controllers/services/request-node-service';
import { lastValueFrom } from 'rxjs';
import { IHotel } from '../../../../modules/area_portal/hotels/models/IHotel';

export const hotelsResolver: ResolveFn<IHotel[]> = async (route, state) => {
  try {
    const requestNode = inject(RequestNodeService);
    const country = route.queryParamMap.get('country');
    //console.log('QueryParam: ', country);
    if (country) {
      const { code, message, data } = await lastValueFrom(requestNode.GetHotelByCountry(country));

      if (code !== 0) throw new Error(message);
      return data.hotels as IHotel[];
    }
    return [];
  } catch (error) {
    return [];
  }
};

export const hotelInfoResolve: ResolveFn<IHotel[]> = async (route, state) => {
  try {
    const requestNode = inject(RequestNodeService);

    const country = route.queryParamMap.get('country');
    const code = route.paramMap.get('code');

    if (country && code) {
      const { code: codeResp, message, data } = await lastValueFrom(requestNode.GetHotelByCode(country, code));

      console.log('Hotel info: ', data);

      if (codeResp !== 0) throw new Error(message);

      return data.hotels as IHotel[];
    }

    return [];
  } catch (error) {
    return [];
  }
}
