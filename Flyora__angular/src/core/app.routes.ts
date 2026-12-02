import { Routes } from '@angular/router';
import { portalRoutes } from './routes/portal/RouterObjectPortal';
import { clientRoutes } from './routes/client/RouterObjectClient';

export const routes: Routes = [...clientRoutes, ...portalRoutes];
