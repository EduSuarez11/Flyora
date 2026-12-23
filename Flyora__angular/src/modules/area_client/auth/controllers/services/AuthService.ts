import { HttpClient, httpResource } from "@angular/common/http";
import { IResponseAPI } from "../../../../_shared_/models/IResponseAPI";
import { inject, Service } from "@angular/core";
import { firstValueFrom, Observable } from "rxjs";
import { environment } from "../../../../../environments/environment.development";

@Service()
export class AuthService {

    private readonly http = inject(HttpClient);

    async requestToAuth(action: string, body: any): Promise<IResponseAPI> {
        return await firstValueFrom(this.http.post<IResponseAPI>(`http://localhost:3000/api/Client/${action}`, body, { responseType: 'json' }));
    }

    requestToSetProfile(action: string, body: any): Observable<IResponseAPI> {
        return this.http.post<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_CLIENT}/Profile/${action}`, body);
    }

    requestToGetAllAchievements(): Observable<IResponseAPI> {
        return this.http.get<IResponseAPI>(`${environment.API_URL}${environment.API_BASE_CLIENT}/Achievements/GetAllAchievements`);
    }
}