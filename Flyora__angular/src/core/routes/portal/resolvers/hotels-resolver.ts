import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { RequestNodeService } from '../../../../modules/_shared_/controllers/services/request-node-service';
import { toSignal } from '@angular/core/rxjs-interop';
import { IResponseAPI } from '../../../../modules/_shared_/models/IResponseAPI';
import { lastValueFrom } from 'rxjs';
import { Hotels } from '../../../../modules/area_portal/hotels/views/hotels';
import { IHotel } from '../../../../modules/area_portal/hotels/models/IHotel';

export const hotelsResolver: ResolveFn<IHotel[]> = async (route, state) => {
  try {
    const requestNode = inject(RequestNodeService);
    const country = route.queryParamMap.get('country');
    //console.log('QueryParam: ', country);
    if (country) {
      const {code, message, data} = await lastValueFrom(requestNode.GetHotelByCountry(country));
      
      if (code !== 0) throw new Error(message);
      return data.hotels as IHotel[];
    }
    return [];
  } catch (error) {
    return [];
  }
};
