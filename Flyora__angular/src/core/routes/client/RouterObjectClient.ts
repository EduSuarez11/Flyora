import { Routes } from "@angular/router";

export const clientRoutes: Routes = [
    {
        path: 'auth', children: [
            { path: 'Login', loadComponent: () => import ('../../../modules/area_client/auth/views/Login/login').then(m => m.Login) },
            { path: 'Register', loadComponent: () => import('../../../modules/area_client/auth/views/Registro/registro').then(m => m.Registro) }
        ]
    },
]