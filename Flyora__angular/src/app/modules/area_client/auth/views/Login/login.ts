import { Component, signal, ChangeDetectionStrategy, inject, viewChild, ElementRef, Signal } from '@angular/core';
import { form, FormField, FieldTree, TreeValidationResult, SchemaPathTree, required, FormRoot } from '@angular/forms/signals';
import { IFormData } from '../../models/IFormData';
import { AuthService } from '../../controllers/services/AuthService';
import { StorageGlobal } from '../../../../_shared_/controllers/services/StorageGlobal';
import { Router } from '@angular/router';
import { RecaptchaService } from '../../controllers/services/RecaptchaService';

interface ILabelLogin {
  label: string;
  id: string;
  placeholder: string;
}

@Component({
  selector: 'app-login',
  imports: [FormField, FormRoot],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './login.css',
})
export class Login {
  private readonly authService = inject(AuthService);
  private readonly recaptchaService = inject(RecaptchaService);
  private storeGlobal = inject(StorageGlobal);
  private router = inject(Router);
  divRecaptcha: Signal<ElementRef<HTMLElement> | undefined> = viewChild<ElementRef<HTMLElement>>('recaptchaLogin');
  idWidgetRecaptcha: number = 0;

  private formDataModel = signal<IFormData>({
    nombre: '',
    apellidos: '',
    email: '',
    password: '',
    repeatPassword: '',
    ageAndConditions: false,
    tokenRecaptcha: '',
  });

  labelsOfLogin: Array<ILabelLogin> = [
    { label: 'Correo electrónico', id: 'email', placeholder: 'tu@correo.com' },
    { label: 'Contraseña', id: 'password', placeholder: 'Introduce tu contraseña' },
  ];


  ngOnInit() {
    this.idWidgetRecaptcha = this.recaptchaService.showRecaptcha(this.divRecaptcha);
  }

  loginForm = form(this.formDataModel, (schema: SchemaPathTree<IFormData>) => {
    required(schema.email, { message: 'El email es obligatorio.' });
    required(schema.password, { message: 'La contraseña es obligatoria.' });
  }, {
    submission: {
      action: async (
        field: FieldTree<IFormData, string | number>,
        detail: {
          root: FieldTree<IFormData, string | number>;
          submitted: FieldTree<unknown, string | number>
        }
      ): Promise<TreeValidationResult> => {
        const tokenRecaptcha = (window as any).grecaptcha.enterprise.getResponse(this.idWidgetRecaptcha);
        this.formDataModel.update(oldData => ({ ...oldData, tokenRecaptcha }))
        const { code, message, data } = await this.authService.requestToAuth('Login', field().value());
        console.log(code, message)
        if (code === 0) {
          this.storeGlobal.LoginSession(true);
          this.storeGlobal.SetDataClient(data.client);
          this.storeGlobal.SetTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
          field().reset();
          this.router.navigate(['/']);
          return null;
        } else {
          return { kind: 'RegisterErrorAPI', message }
        }
      },
      onInvalid(
        field: FieldTree<IFormData, string | number>,
        detail: { root: FieldTree<IFormData, string | number>, submitted: FieldTree<unknown, string | number> }
      ) {
        field.email().markAsTouched();
        field.password().markAsTouched();
      }
    }
  });
}
