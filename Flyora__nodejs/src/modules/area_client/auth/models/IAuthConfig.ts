export interface IAuthConfig {
    jwtSignature: string;
    jwtExpiresIn: string;
    recaptchaSiteKey: string;
    recaptchaAPIKey: string;
    mailjetAPIKey: string;
    mailjetSecretKey: string;
    urlCityApi: string;
    keyCityApi: string;
    urlCountryApi: string;
    keyCountryApi: string;
    clientIdCityApi: string;
    clientSecretCityApi: string;
    clientIdCountryApi: string;
    clientSecretCountryApi: string;
    urlFlightApi: string;
    keyFlightApi: string;
    clientIdFlightApi: string;
    clientSecretFlightApi: string;
}