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
    clientId:string | undefined;
    clientSecret: string | undefined;
    hotelsBedsUrl: string | undefined;
    hotelsBedsApiKey: string | undefined;
    hotelsBedsSecretKey: string | undefined;
}