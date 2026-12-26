export interface IConfig {
    port: string | number;
    urlMongodb: string | undefined;
    dbName: string | undefined;
    jwtSecret: string |undefined;
    jwtExpiresIn: string | undefined;
    recaptchaAPIKey: string | undefined;
    recaptchaSiteKey: string | undefined;
    mailjetAPIKey: string | undefined;
    mailjetSecretKey: string | undefined;
    urlCityApi: string | undefined;
    keyCityApi: string | undefined;
    clientIdCityApi: string | undefined;
    clientSecretCityApi: string | undefined;
    clientIdCountryApi: string | undefined;
    clientSecretCountryApi: string | undefined;
    hotelsBedsUrl: string | undefined;
    hotelsBedsApiKey: string | undefined;
    hotelsBedsSecretKey: string | undefined;
    hotelBedsBookingUrl: string | undefined;
    urlCountryApi: string | undefined;
    keyCountryApi: string | undefined;
    urlFlightApi: string | undefined;
    keyFlightApi: string | undefined;
    clientIdFlightApi: string | undefined;
    clientSecretFlightApi: string | undefined;
}