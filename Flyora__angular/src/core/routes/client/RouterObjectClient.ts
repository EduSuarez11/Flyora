import { Routes } from "@angular/router";
import { accountResolver } from "./resolvers/account-resolver";


export const clientRoutes: Routes = [
    {
        path: 'auth', children: [
            { path: 'Login', loadComponent: () => import('../../../modules/area_client/auth/views/Login/login').then(m => m.Login) },
            { path: 'Register', loadComponent: () => import('../../../modules/area_client/auth/views/Registro/registro').then(m => m.Registro) },
        ]
    },
    {
        path: 'Account', loadComponent: () => import('../../../modules/area_client/account/views/panel-account').then(m => m.PanelAccount), children: [
            { path: 'Profile', loadComponent: () => import('../../../modules/area_client/account/views/1_Profile/profile').then(m => m.Profile) },
            { path: 'MyTickets', loadComponent: () => import('../../../modules/area_client/account/views/2_PlaneTickets/plane-tickets').then(m => m.PlaneTickets) },
            { path: 'MyReservatedHotels', loadComponent: () => import('../../../modules/area_client/account/views/3_HotelsBooked/hotels-booked').then(m => m.HotelsBooked) },
            { path: 'Achievements', loadComponent: () => import('../../../modules/area_client/account/views/4_Achievements/achievements').then(m => m.Achievements), resolve: { achievements: accountResolver } }
        ]
    }
]