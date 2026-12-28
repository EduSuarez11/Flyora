import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { IResponseAPI } from '../../models/IResponseAPI';
import { environment } from '../../../../environments/environment.development';

@Service()
export class RequestNodeService {

    private httpClient: HttpClient = inject(HttpClient);

    GetAllCities(token: string): Observable<IResponseAPI> {
        return this.httpClient.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/getAllCities`, { headers: {'Authorization': `Bearer ${token}`} } );
    }

    GetAccessToken(direction_microservice: string): Observable<IResponseAPI> {
        return this.httpClient.post<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_CLIENT}/${direction_microservice}`, {request: 'accessToken'});
    }

    GetLimitCountries(token: string): Observable<IResponseAPI> {
        return this.httpClient.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/GetLimitCountries`, { headers: {'Authorization': `Bearer ${token}`}} );
    }

    GetAllCountries(token: string): Observable<IResponseAPI> {
        return this.httpClient.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/GetAllCountries`, { headers: {'Authorization': `Bearer ${token}`}} );
    }

    GetFlightsMoreCheap(token: string): Observable<IResponseAPI> {
        return this.httpClient.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/FlightAPI/GetCheapestFlights`, { headers: {'Authorization': `Bearer ${token}`}} );
    }

    GetHotelByCountry(countryParam: string): Observable<IResponseAPI> {
        return this.httpClient.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/HotelBedsAPI/getHotelByCountry?country=${countryParam}`);
    }

    GetHotelByCode(countryParam: string, code: string): Observable<IResponseAPI> {
        return this.httpClient.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/HotelBedsAPI/getHotelByCode/${code}?country=${countryParam}`);
    }

    GetRoomsByCodeHotel(body: any): Observable<IResponseAPI> {
        return this.httpClient.post<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/HotelBedsAPI/getRoomsByCode`, body);
    }

    GetAllPrizes(): Observable<IResponseAPI> {
        return this.httpClient.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/roulette/getAllPrizes`);
    }

    ThrowRoulette(token: string): Observable<IResponseAPI> {
        return this.httpClient.post<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/roulette/throwRoulette`, {}, { headers: {'Authorization': `Bearer ${token}`} } );
    }

}
