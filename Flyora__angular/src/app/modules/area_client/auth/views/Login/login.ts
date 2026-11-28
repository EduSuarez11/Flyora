import { Component, signal, ChangeDetectionStrategy, inject } from '@angular/core';
import { form, FormField, FieldTree, TreeValidationResult, SchemaPathTree, required, FormRoot } from '@angular/forms/signals';
import { IFormData } from '../../models/IFormData';
import { AuthService } from '../../controllers/services/AuthService';
import { StorageGlobal } from '../../../../_shared_/controllers/services/StorageGlobal';
import { Router } from '@angular/router';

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
  private storeGlobal = inject(StorageGlobal);
  private router = inject(Router);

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

  loginForm = form(this.formDataModel, (schema: SchemaPathTree<IFormData>) => {
    required(schema.email, {message: 'El email es obligatorio.'});
    required(schema.password, {message: 'La contraseña es obligatoria.'});
  }, {
    submission: {
      action: async (
        field: FieldTree<IFormData, string | number>,
        detail: {
          root: FieldTree<IFormData, string | number>;
          submitted: FieldTree<unknown, string | number>
        }
      ): Promise<TreeValidationResult> => {
        const { code, message, data } = await this.authService.requestToAuth('Login', field().value());
        console.log(code ,message)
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
