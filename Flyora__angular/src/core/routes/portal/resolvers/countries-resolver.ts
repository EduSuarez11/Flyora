import { ResolveFn } from '@angular/router';
import { ICountry } from '../../../../modules/area_portal/_shared_/models/ICountry';
import { RequestNodeService } from '../../../../modules/_shared_/controllers/services/request-node-service';
import { inject } from '@angular/core';
import { lastValueFrom } from 'rxjs';

export const countriesResolver: ResolveFn<ICountry[]> = async (route, state) => {
  try {
    const requestNode = inject(RequestNodeService);
  
    const responseToken = await lastValueFrom(requestNode.GetAccessToken());

    if (responseToken.code === 0) {
      const {code, message, data} = await lastValueFrom(requestNode.GetAllCities(responseToken.data.accessToken));

      if (code !== 0) throw new Error(message);

      return data.countries as ICountry[];
    } else {
      throw new Error(responseToken.message);
    }
  } catch (error) {
    return [];
  }
};
