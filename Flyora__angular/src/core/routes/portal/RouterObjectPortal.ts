import { Routes } from "@angular/router";
import { Home } from "../../home/views/home";

export const portalRoutes: Routes = [
    { path: '', redirectTo: 'Portal', pathMatch: 'full'},
    {
        path: 'Portal', component: Home, children: [
            
        ]
    }
]