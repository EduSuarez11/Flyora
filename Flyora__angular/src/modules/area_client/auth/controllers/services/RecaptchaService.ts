import { ElementRef, Service, Signal } from "@angular/core";

@Service()
export class RecaptchaService {

    private widgetRecaptcha: number = 0;

    showRecaptcha(divRecaptcha: Signal<ElementRef<HTMLElement> | undefined>):number {
        if ((window as any).grecaptcha) {
            this.widgetRecaptcha = (window as any).grecaptcha.enterprise.render(divRecaptcha()?.nativeElement, { sitekey: '6LcTCTcuAAAAACiGAf39pOK9QKumxfA_xmMaV70X', action: 'LOGIN' });
            return this.widgetRecaptcha;
        } else {
            console.log('Recaptcha no está disponible en este momento.');
            return 0;
        }
    }
}