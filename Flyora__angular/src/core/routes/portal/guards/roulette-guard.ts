import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { StorageGlobal } from '../../../../modules/_shared_/controllers/services/StorageGlobal';

export const rouletteGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const storage: StorageGlobal = inject(StorageGlobal);
  const router: Router = inject(Router);
  const hasSession: boolean = storage.GetLoginSession() || Boolean(storage.GetTokens()().accessToken);

  return hasSession ? true : router.createUrlTree(['/auth/Login'], { queryParams: { returnUrl: state.url } });
};
