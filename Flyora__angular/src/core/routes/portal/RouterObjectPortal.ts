import { Routes } from "@angular/router";
import { Home } from "../../../modules/area_portal/home/views/home";
import { citiesResolver } from "./resolvers/cities-resolver";
import { countriesResolver, limitCountriesResolver } from "./resolvers/countries-resolver";
import { hotelInfoResolve, hotelsResolver } from "./resolvers/hotels-resolver";
import { flightsResolver } from "./resolvers/flights-resolver";
import { rouletteGuard } from "./guards/roulette-guard";
import { rouletteResolver } from "./resolvers/roulette-resolver";

export const portalRoutes: Routes = [
    { path: '', redirectTo: 'Portal/Home', pathMatch: 'full'},
    {
        path: 'Portal', children: [
            { path: 'Home', component: Home, resolve: {cities: citiesResolver, countries: countriesResolver, flightsCheap: flightsResolver} },
            { path: 'Hotels', loadComponent: () => import ('../../../modules/area_portal/hotels/views/hotels').then(m => m.Hotels), resolve: {hotels: hotelsResolver}  },
            { path: ':code/Hotel', loadComponent: () => import('../../../modules/area_portal/hotels/views/info_hotel/info-hotel').then(m => m.InfoHotel), resolve: {hotels: hotelInfoResolve} },
            { path: 'FlightSearch', loadComponent: () => import('../../../modules/area_portal/flights/views/search-flights').then(m => m.SearchFlights), resolve: {cities: citiesResolver, countriesLimit: limitCountriesResolver}},
            { path: 'Roulette', loadComponent: () => import('../../../modules/area_portal/roulette/views/roulette').then(m => m.Roulette), canActivate: [rouletteGuard], resolve: { prizes: rouletteResolver } }

        ]
    }
]