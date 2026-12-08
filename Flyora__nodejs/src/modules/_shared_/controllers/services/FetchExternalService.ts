import { createHash } from 'crypto';
import { IResponseAPI } from '../../models/ResponseAPI';
import { ResponseAPI } from '../../models/ResponseAPI';
import { errorMessage } from '../../models/Errors';
import { IFetchExternalServiceConfig } from '../../models/interfaces/IFetchExternalServiceConfig';
import { IRequestOptions } from '../../models/interfaces/IRequestOptions';
import { IAuth } from '../../../area_client/auth/models/IAuth';

export class FetchExternalService {

    private readonly cityApiUrl: string;
    private readonly keyCityApi: string;
    private readonly hotelBedsUrl: string;
    private readonly hotelBedsApiKey: string;
    private readonly hotelBedsSecretKey: string;

    constructor(config: IFetchExternalServiceConfig) {
        this.cityApiUrl = config.urlCityApi || '';
        this.keyCityApi = config.keyCityApi || '';
        this.hotelBedsUrl = config.hotelsBedsUrl || '';
        this.hotelBedsApiKey = config.hotelsBedsApiKey || '';
        this.hotelBedsSecretKey = config.hotelsBedsSecretKey || '';
    }

    private async requestToCityAPI(options: IRequestOptions): Promise<IResponseAPI> {
        const headers: HeadersInit = {};

        if (options.method === 'POST') headers["Content-Type"] = `application/json`;
        if (options.accessToken && options.accessToken !== '') headers["Authorization"] = `Bearer ${options.accessToken}`;
        if (options.auth?.clientId && options.auth?.clientSecret) {
            headers["x-basic-authorization"] = `Basic ${Buffer.from(options.auth.clientId + ':' + options.auth.clientSecret).toString('base64')}`;
        }

        const response: Response = await fetch(options.url, {
            method: options.method,
            headers,
            body: options.body ? JSON.stringify(options.body) : null
        });

        return await response.json() as IResponseAPI;
    }

    async getAllCities(accessToken?: string): Promise<IResponseAPI> {
        return await this.requestToCityAPI({ url: `${this.cityApiUrl}${this.keyCityApi}/AllCities`, method: 'GET', accessToken });
    }

    async getAccessToken(body: object, auth: IAuth): Promise<IResponseAPI> {
        return await this.requestToCityAPI({
            url: `${this.cityApiUrl}${this.keyCityApi}/GetAccessToken`,
            method: 'POST',
            body,
            accessToken: null,
            auth
        });
    }

    private async requestToHotelBeds(options: IRequestOptions): Promise<IResponseAPI> {
        try {
            const timestamp: number = Math.floor(Date.now() / 1000);
            const signature: string = createHash('sha256')
                .update(`${this.hotelBedsApiKey}${this.hotelBedsSecretKey}${timestamp}`)
                .digest('hex');

            const headers: HeadersInit = {
                'Content-Type': 'application/json',
                'Api-key': this.hotelBedsApiKey,
                'X-Signature': signature
            };

            const response: Response = await fetch(this.hotelBedsUrl, { method: options.method, headers });

            if (!response.ok) {
                return new ResponseAPI(1, `Error en la petición a HotelBeds (${response.status}).`, null).toPrimitives();
            }

            const data: unknown = await response.json();
            return new ResponseAPI(0, 'Hoteles obtenidos correctamente.', data).toPrimitives();
        } catch (error: unknown) {
            return new ResponseAPI(1, errorMessage(error), null).toPrimitives();
        }
    }

    async getAllHotels(): Promise<IResponseAPI> {
        return await this.requestToHotelBeds({url: this.hotelBedsUrl, method: 'GET'});
    }
}
