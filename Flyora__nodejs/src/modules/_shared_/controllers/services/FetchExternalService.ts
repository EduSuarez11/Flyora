import { IResponseAPI } from '../../models/ResponseAPI';

export class FetchExternalService {

    private readonly cityApiUrl: string;
    private readonly keyCityApi: string;

    constructor(urlCityApi: string, urlKeyCityApi: string) {
        this.cityApiUrl = urlCityApi;
        this.keyCityApi = urlKeyCityApi;
    }

    private async requestToCityAPI({ url, method, body, accessToken, basicAuth }: any): Promise<IResponseAPI> {
        let headers: HeadersInit = {};

        if (method === 'POST') headers["Content-Type"] = `application/json`;
        if (accessToken && accessToken !== '') headers["Authorization"] = `Bearer ${accessToken}`;
        if (basicAuth) headers["x-basic-authorization"] = `Basic ${Buffer.from(basicAuth.clientId + ':' + basicAuth.clientSecret)}`;

        const response: Response = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : null });

        return await response.json() as IResponseAPI;
    }

    async getAllCities(accessToken?: string): Promise<IResponseAPI> {
        return await this.requestToCityAPI({ url: `${this.cityApiUrl}${this.keyCityApi}/AllCities`, method: 'GET', body: undefined, accessToken });
    }

    async getAccessToken(body: any, basicAuth: Object): Promise<IResponseAPI> {
        return await this.requestToCityAPI({url: `${this.cityApiUrl}${this.keyCityApi}/GetAccessToken`, method: 'POST', body, accessToken: null, basicAuth });
}

}
