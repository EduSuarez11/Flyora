import { Request } from "express";

export class RecaptchaService {
    private readonly recaptchaSiteKey: string;
    private readonly recaptchaAPIKey: string;

    constructor({ recaptchaSiteKey, recaptchaAPIKey }: any) {
        this.recaptchaAPIKey = recaptchaAPIKey;
        this.recaptchaSiteKey = recaptchaSiteKey;
    }


    async verificationRecaptcha(tokenRecaptcha: string, req: Request) {
        const bodyRecaptcha: any = {
            event: {
                token: tokenRecaptcha,
                siteKey: this.recaptchaSiteKey,
                userAgent: req.headers['user-agent'],
                userIpAddress: req.headers['x-forwarded-for'] || req.ip,
                ja3: 'JA3',
                expectedAction: 'LOGIN'
            }
        }

        const respuestaVerificacion = await fetch(`https://recaptchaenterprise.googleapis.com/v1/projects/flyora-516115/assessments?key=${this.recaptchaAPIKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyRecaptcha)
            }
        );
        
        const bodyResponse = await respuestaVerificacion.json();

        return bodyResponse;
    }

}