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

    GetAccessToken(): Observable<IResponseAPI> {
        return this.httpClient.post<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_CLIENT}/GetAccessToken`, {request: 'accessToken'});
    }

    GetHotelByCountry(countryParam: string): Observable<IResponseAPI> {
        return this.httpClient.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_PORTAL}/HotelBedsAPI/getHotelByCountry?country=${countryParam}`);
    }
}
