import { IResponseAPI } from '../../models/ResponseAPI';

export class FetchExternalService {

    private readonly cityApiUrl: string;
    private readonly keyCityApi: string;

    constructor(urlCityApi: string, urlKeyCityApi: string) {
        this.cityApiUrl = urlCityApi;
        this.keyCityApi = urlKeyCityApi;
    }

    private async requestToCityAPI(url: string, method: string, body: any = undefined, accessToken: string = ''): Promise<IResponseAPI> {
        const response: Response = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: body ? JSON.stringify(body) : null
        });

        return await response.json() as IResponseAPI;
    }

    async getAllCities(accessToken?: string): Promise<IResponseAPI> {
        return await this.requestToCityAPI(`${this.cityApiUrl}${this.keyCityApi}/AllCities`, 'GET', undefined , accessToken);
    }

    async getAccessToken(body: any): Promise<IResponseAPI> {
        return await this.requestToCityAPI(`${this.cityApiUrl}${this.keyCityApi}/GetAccessToken`, 'POST', body);
    }

}
