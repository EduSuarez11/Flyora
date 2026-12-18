import { Component } from '@angular/core';
import { IMenuItem } from '../models/IMenuItem';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-panel-account',
  styleUrl: './panel-account.css',
  templateUrl: './panel-account.html',
})
export class PanelAccount {
  readonly profileItems: IMenuItem[] = [
      { label: 'Perfil', icon: 'profile' },
      { label: 'Mis tickets', icon: 'ticket' },
      { label: 'Logros', icon: 'medal' },
      { label: 'Canjeables', icon: 'gift' },
      { label: 'Cerrar sesión', icon: 'logout' }
    ];
}
