import { Routes } from "@angular/router";
import { Home } from "../../../modules/area_portal/home/views/home";

export const portalRoutes: Routes = [
    { path: '', redirectTo: 'Portal', pathMatch: 'full'},
    {
        path: 'Portal', component: Home, children: [
            
        ]
    }
]