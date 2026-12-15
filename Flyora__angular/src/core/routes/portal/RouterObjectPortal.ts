import { Routes } from "@angular/router";
import { Home } from "../../../modules/area_portal/home/views/home";
import { citiesResolver } from "./resolvers/cities-resolver";
import { countriesResolver } from "./resolvers/countries-resolver";
import { hotelInfoResolve, hotelsResolver } from "./resolvers/hotels-resolver";

export const portalRoutes: Routes = [
    { path: '', redirectTo: 'Portal/Home', pathMatch: 'full'},
    {
        path: 'Portal', children: [
            { path: 'Home', component: Home, resolve: {cities: citiesResolver, countries: countriesResolver} },
            { path: 'Hotels', loadComponent: () => import ('../../../modules/area_portal/hotels/views/hotels').then(m => m.Hotels), resolve: {hotels: hotelsResolver}  },
            { path: ':code/Hotel', loadComponent: () => import('../../../modules/area_portal/hotels/views/info_hotel/info-hotel').then(m => m.InfoHotel), resolve: {hotels: hotelInfoResolve} }
        ]
    }
]