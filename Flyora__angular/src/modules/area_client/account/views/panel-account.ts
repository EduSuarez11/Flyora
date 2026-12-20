import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IMenuItem } from '../models/IMenuItem';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  imports: [RouterOutlet],
  selector: 'app-panel-account',
  styleUrl: './panel-account.css',
  templateUrl: './panel-account.html',
})
export class PanelAccount {
  private router = inject(Router);

  profileItems: IMenuItem[] = [
    { label: 'Perfil', icon: 'profile', path: 'Profile' },
    { label: 'Mis tickets', icon: 'ticket', path: 'MyTickets' },
    { label: 'Mis reservas de hotel', icon: 'hotel', path: 'MyReservatedHotels' },
    { label: 'Logros', icon: 'medal', path: 'Achievements' },
    { label: 'Canjeables', icon: 'gift', path: 'Redeemable' },
    { label: 'Cerrar sesión', icon: 'logout' }
  ];

  activePath = toSignal<string, "Profile">(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event: NavigationEnd): string => {
        const path: string = event.urlAfterRedirects.split('?')[0].replace(/\/+$/, '');
        const segments: string[] = path.split('/');
        return segments[segments.length - 1] || 'Profile';
      })
    ),
    { initialValue: 'Profile' }
  );

  handleChangeView(path: string) {
    if (path === '') return;

    if (path === 'MyTickets') {
      this.router.navigate(['/Account', path], { queryParams: { pageFlight: 1 } });
      return;
    }

    if (path === 'MyReservatedHotels') {
      this.router.navigate(['/Account', path], { queryParams: { pageHotel: 1 } });
      return;
    }

    this.router.navigate(['/Account', path]);
  }
}
