import { createHash } from 'crypto';
import { IResponseAPI } from '../../models/ResponseAPI';
import { ResponseAPI } from '../../models/ResponseAPI';
import { errorMessage } from '../../models/Errors';
import { IFetchExternalServiceConfig } from '../../models/interfaces/IFetchExternalServiceConfig';
import { IRequestOptions } from '../../models/interfaces/IRequestOptions';
import { IAuth } from '../../../area_client/auth/models/IAuth';
import { IMicroserviceTarget } from '../../models/interfaces/IMicroserviceTarget';

export class FetchExternalService {

    private readonly cityApiUrl: string;
    private readonly keyCityApi: string;
    private readonly hotelBedsUrl: string;
    private readonly hotelBedsApiKey: string;
    private readonly hotelBedsSecretKey: string;
    private readonly hotelBedsBookingUrl: string;
    private readonly countryApiUrl: string;
    private readonly keyCountryApi: string;
    private readonly flightApiUrl: string;
    private readonly keyFlightApi: string;

    readonly cityApiTarget: IMicroserviceTarget;
    readonly countryApiTarget: IMicroserviceTarget;
    readonly flightApiTarget: IMicroserviceTarget;

    constructor(config: IFetchExternalServiceConfig) {
        this.cityApiUrl = config.urlCityApi || '';
        this.keyCityApi = config.keyCityApi || '';
        this.hotelBedsUrl = config.hotelsBedsUrl || '';
        this.hotelBedsApiKey = config.hotelsBedsApiKey || '';
        this.hotelBedsSecretKey = config.hotelsBedsSecretKey || '';
        this.hotelBedsBookingUrl = config.hotelBedsBookingUrl || '';
        this.countryApiUrl = config.urlCountryApi || '';
        this.keyCountryApi = config.keyCountryApi || '';
        this.flightApiUrl = config.urlFlightApi || '';
        this.keyFlightApi = config.keyFlightApi || '';

        this.cityApiTarget = {
            url: this.cityApiUrl,
            path: this.keyCityApi,
            auth: {
                clientId: config.clientIdCityApi || '',
                clientSecret: config.clientSecretCityApi || ''
            }
        };

        this.countryApiTarget = {
            url: this.countryApiUrl,
            path: this.keyCountryApi,
            auth: {
                clientId: config.clientIdCountryApi || '',
                clientSecret: config.clientSecretCountryApi || ''
            }
        };

        this.flightApiTarget = {
            url: this.flightApiUrl,
            path: this.keyFlightApi,
            auth: {
                clientId: config.clientIdFlightApi || '',
                clientSecret: config.clientSecretFlightApi || ''
            }
        };
    }

    private async requestToMicroserviceCityCountry(options: IRequestOptions): Promise<IResponseAPI> {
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
        return await this.requestToMicroserviceCityCountry({ url: `${this.cityApiUrl}${this.keyCityApi}/AllCities`, method: 'GET', accessToken });
    }

    async getAccessToken(body: object, target: IMicroserviceTarget): Promise<IResponseAPI> {
        return await this.requestToMicroserviceCityCountry({
            url: `${target.url}${target.path}/GetAccessToken`,
            method: 'POST',
            body,
            accessToken: null,
            auth: target.auth
        });
    }

    async getAllCountries(accessToken?: string): Promise<IResponseAPI> {
        return await this.requestToMicroserviceCityCountry({ url: `${this.countryApiUrl}${this.keyCountryApi}/AllCountries`, method: 'GET', accessToken });
    }

    async getLimitCountries(accessToken?: string): Promise<IResponseAPI> {
        return await this.requestToMicroserviceCityCountry({ url: `${this.countryApiUrl}${this.keyCountryApi}/LimitCountries`, method: 'GET', accessToken });
    }

    async getAllFlights(accessToken?: string): Promise<IResponseAPI> {
        return await this.requestToMicroserviceCityCountry({ url: `${this.flightApiUrl}${this.keyFlightApi}/AllFlights`, method: 'GET', accessToken });
    }

    async getCheapestFlights(accessToken?: string): Promise<IResponseAPI> {
        return await this.requestToMicroserviceCityCountry({ url: `${this.flightApiUrl}${this.keyFlightApi}/GetCheapestFlights`, method: 'GET', accessToken });
    }

    private async requestToHotelBeds(options: IRequestOptions): Promise<IResponseAPI> {
        try {
            const timestamp: number = Math.floor(Date.now() / 1000);
            const signature: string = createHash('sha256')
                .update(`${this.hotelBedsApiKey}${this.hotelBedsSecretKey}${timestamp}`)
                .digest('hex');

            const headers: HeadersInit = {
                'Api-key': this.hotelBedsApiKey,
                'X-Signature': signature
            };

            if (options.method === 'POST') {
                headers['Accept'] = 'application/json';
                headers['Accept-Encoding'] = 'gzip';
                headers['Content-Type'] = 'application/json';
            }

            const response: Response = await fetch(options.url, {
                method: options.method,
                headers,
                body: options.body ? JSON.stringify(options.body) : null
            });

            if (!response.ok) {
                return new ResponseAPI(1, `Error en la petición a HotelBeds (${response.status}).`, null).toPrimitives();
            }

            const data: any = await response.json();

            return new ResponseAPI(0, 'Hotel/es obtenidos correctamente.', {hotels: data.hotels }).toPrimitives();
        } catch (error: unknown) {
            return new ResponseAPI(1, errorMessage(error), null).toPrimitives();
        }
    }

    async getHotelsByCountry(countryParam: string): Promise<IResponseAPI> {
        return await this.requestToHotelBeds({url: `${this.hotelBedsUrl}?countryCode=${countryParam}&from=1&to=500&language=CAS`, method: 'GET'});
    }

    async getHotelsByCode(countryParam: string, code: string): Promise<IResponseAPI> {
        return await this.requestToHotelBeds({url: `${this.hotelBedsUrl}?countryCode=${countryParam}&codes=${code}&language=CAS`, method: 'GET'});
    }

    async getRoomsByCode(body: object): Promise<IResponseAPI> {
        return await this.requestToHotelBeds({url: this.hotelBedsBookingUrl, method: 'POST', body});
    }
}
