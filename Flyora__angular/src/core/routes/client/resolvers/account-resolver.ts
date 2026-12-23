import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot } from '@angular/router';
import { IAchievement } from '../../../../modules/area_client/account/models/IAchievement';
import { inject } from '@angular/core';
import { AuthService } from '../../../../modules/area_client/auth/controllers/services/AuthService';
import { lastValueFrom } from 'rxjs';

export const accountResolver: ResolveFn<IAchievement[]> = async (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  try {
    const authService = inject(AuthService);
    const {code, message, data} = await lastValueFrom(authService.requestToGetAllAchievements());

    if (code !== 0) throw new Error(message);

    return data as IAchievement[];
  } catch (error) {
    return [];  
  }
};


