export interface IAuthConfig {
    jwtSignature: string;
    jwtExpiresIn: string;
    recaptchaSiteKey: string;
    recaptchaAPIKey: string;
    mailjetAPIKey: string;
    mailjetSecretKey: string;
}