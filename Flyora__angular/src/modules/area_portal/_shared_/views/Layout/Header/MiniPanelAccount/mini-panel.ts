import { Component, inject } from '@angular/core';
import { IMenuItem } from '../../../../../../area_client/account/models/IMenuItem';
import { ActivatedRoute, Router } from '@angular/router';



@Component({
  imports: [],
  selector: 'app-mini-panel',
  styleUrl: './mini-panel.css',
  templateUrl: './mini-panel.html',
})
export class MiniPanel {
  private router = inject(Router);

  readonly menuItems: IMenuItem[] = [
    { label: 'Perfil', icon: 'profile', path: '/Profile'},
    { label: 'Mis tickets', icon: 'ticket', path: '/MyTickets'},
    { label: 'Logros', icon: 'medal', path: '/Achievements'},
    { label: 'Canjeables', icon: 'gift', path: '/Redeemable'},
    { label: 'Configuración', icon: 'settings', path: '/Configuration'},
    { label: 'Cerrar sesión', icon: 'logout'},
  ];

  goToAccountPanel(path: string) {
    if (!path || path === '') return;
    this.router.navigate([`/Account/${path}`]);
  }
}
