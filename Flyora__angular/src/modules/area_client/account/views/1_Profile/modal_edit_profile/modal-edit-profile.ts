import { Component, effect, inject, input, signal, WritableSignal } from '@angular/core';
import { form, FormField, maxLength, minLength, pattern, required, SchemaPathTree, TreeValidationResult, FormRoot, disabled, FieldTree } from '@angular/forms/signals';
import { IEditProfile } from '../../../models/IEditProfile';
import { IClient } from '../../../../../_shared_/models/IClient';
import { AuthService } from '../../../../auth/controllers/services/AuthService';
import { lastValueFrom } from 'rxjs';
import { errorMessage } from '../../../../../_shared_/models/Errors';
import { StorageGlobal } from '../../../../../_shared_/controllers/services/StorageGlobal';

@Component({
  imports: [FormField, FormRoot],
  selector: 'app-modal-edit-profile',
  styleUrl: './modal-edit-profile.css',
  templateUrl: './modal-edit-profile.html',
})
export class ModalEditProfile {
  private authService = inject(AuthService);
  private storageGlobal = inject(StorageGlobal);
  currentImage = input<string>('');
  email = input<string>('');
  client = input<IClient | null>(null);

  genres: string[] = ['Masculino', 'Femenino', 'Neutro', 'Sin específicar'];
  msgResponseProfile: WritableSignal<string | null> = signal<string | null>(null);

  private modelForm: WritableSignal<IEditProfile> = signal<IEditProfile>({
    nombre: '',
    apellidos: '',
    genero: '',
    avatar: '',
    telefono: '',
    descripcion: ''
  });

  editForm = form(this.modelForm, (schema: SchemaPathTree<IEditProfile>) => {
    required(schema.nombre, { message: 'El nombre es obligatorio.' });
    minLength(schema.nombre, 3, { message: 'El nombre debe tener al menos 3 caracteres.' });
    maxLength(schema.nombre, 30, { message: 'El nombre no puede superar los 30 caracteres.' });

    required(schema.apellidos, { message: 'Los apellidos son obligatorios.' });
    minLength(schema.apellidos, 10, { message: 'Los apellidos deben tener al menos 10 caracteres.' });
    maxLength(schema.apellidos, 60, { message: 'Los apellidos no pueden superar los 60 caracteres.' });

    required(schema.genero, { message: 'Selecciona un género.' });

    required(schema.telefono, { message: 'El teléfono es obligatorio.' });
    pattern(schema.telefono, /^\+[0-9\s\-()]{7,20}$/, { message: 'Introduce un teléfono válido que empiece por + (ej. +34 958 123 456).' });

    maxLength(schema.descripcion, 400, { message: 'La descripción no puede superar los 400 caracteres.' });
  },
    {
      submission: {
        action: async (
          field: FieldTree<IEditProfile, string | number, "writable">, 
          detail: {
            root: FieldTree<IEditProfile, string | number, "writable">;
            submitted: FieldTree<unknown, string | number, "writable">;
          }
        ): Promise<TreeValidationResult> => {
          try {
            console.log('Datos del form: ', field().value());
            const { code, message, data } = await lastValueFrom(this.authService.requestToSetProfile('update', { form: field().value(), clientId: this.client()?._id }));
            if (code !== 0) throw new Error(message);

            let updateClientData: Record<string, unknown> = {};
            Object.entries(data).forEach(([key, value]) => {
              if (key.startsWith('cuenta.')) {
                updateClientData[`${key.split('.')[1]}`] = value;
              }
            });

            const updateData = { ...this.client(), cuenta: { ...this.client()?.cuenta, ...updateClientData }, nombre: data.nombre, apellidos: data.apellidos } as IClient;
            this.storageGlobal.SetDataClient(updateData);
            //this.msgResponseProfile.set(message);

            return null;
          } catch (error: unknown) {
            return { kind: 'apiErrorSetProfile', message: errorMessage(error) }
          }

        }
      }
    }
  );

  constructor() {
    effect(() => {
      const client: IClient | null = this.client();

      if (client === null) return;

      this.editForm().value.set({
        nombre: client.nombre ?? '',
        apellidos: client.apellidos ?? '',
        genero: client.cuenta.genero ?? '',
        avatar: '',
        telefono: client.cuenta.telefono ?? '',
        descripcion: client.cuenta.sobreMi ?? ''
      });
    });
  }

  onImageSelected(event: Event) {
    const input: HTMLInputElement = event.target as HTMLInputElement;
    const _file: File | undefined = input.files?.[0];

    if (!_file) return;

    const lector: FileReader = new FileReader();
    lector.onload = (): void => {
      const result: string | ArrayBuffer | null = lector.result;
      if (typeof result === 'string') {
        this.editForm.avatar().value.set(result);
      }
    };
    lector.readAsDataURL(_file);
  }
}
