import { Component, computed, inject, signal, Signal, WritableSignal } from '@angular/core';
import { ActivatedRoute, Data } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { StorageGlobal } from '../../../../_shared_/controllers/services/StorageGlobal';
import { IClient } from '../../../../_shared_/models/IClient';
import { IAchievement } from '../../models/IAchievement';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ModalAllActivities } from './modal_all_activities/modal-all-activities';


interface IAchievementView {
  achievement: IAchievement;
  status: string;
  level: number;
  unlockedPoints: number;
  nextLevelPoints: number;
  progress: number;
  progressLabel: string;
}

interface ILevelTier {
  name: string;
  minLevels: number;
}

export interface IRecentActivity {
  titulo: string;
  fecha: number;
  nivel: number;
}

export function collectAchievementsActivity(client: IClient | null): IRecentActivity[] {
  const activity: IRecentActivity[] = [];

  for (const achievement of client?.misLogros || []) {
    for (const level of achievement?.nivelesDesbloqueados ?? []) {
      if (!Number.isFinite(level?.fechaDesbloqueo as number)) continue;

      activity.push({
        titulo: String(achievement?.titulo ?? achievement?.codigo ?? 'Logro'),
        fecha: level?.fechaDesbloqueo as number,
        nivel: Number(level?.nivel ?? 1)
      });
    }
  }

  return activity;
}

@Component({
  imports: [DecimalPipe, DatePipe, ModalAllActivities],
  selector: 'app-achievements',
  styleUrl: './achievements.css',
  templateUrl: './achievements.html',
})
export class Achievements {
  private  activatedRoute = inject(ActivatedRoute);
  private storage = inject(StorageGlobal);

  
  maxLevels: number = 3;

  filters: string[] = ['Todos los logros', 'Conseguidos', 'En progreso', 'Bloqueados'];
  activeFilter: WritableSignal<string> = signal<string>('Todos los logros');

  levelTiers: ILevelTier[] = [
    { name: 'Explorador', minLevels: 0 },
    { name: 'Viajero', minLevels: 3 },
    { name: 'Experto', minLevels: 6 },
    { name: 'Legendario', minLevels: 10 },
  ];

  client: Signal<IClient | null> = computed<IClient | null>(() => this.storage.GetDataClient()());

  achievements: Signal<IAchievement[]> = toSignal<IAchievement[], []>(
    this.activatedRoute.data.pipe(map((data: Data) => (data['achievements'] ?? []) as IAchievement[])),
    { initialValue: [] }
  );

   achievementsView: Signal<IAchievementView[]> = computed<IAchievementView[]>(() => {
    
    

    return this.achievements().map((achievement: IAchievement): IAchievementView => {
      const achievementUser: any = this.client()?.misLogros.find( (item: any) => item.codigo === achievement.codigo );
      const level: number = Number(achievementUser?.nivelActual ?? 0);
      const unlockedLevels: any[] = achievementUser?.nivelesDesbloqueados ?? [];
      const unlockedPoints: number = unlockedLevels.reduce( (total: number, item: any) => total + Number(item.puntosOtorgados ?? 0), 0 );
      const nextLevel = achievement.niveles.find( (item) => item.nivel === level + 1 );
      const nextLevelPoints: number = Number(nextLevel?.caracteristicas?.puntosOtorgados ?? 0);

      const isRuleta: boolean = achievement.codigo === 'TIRADOR_EXPERTO' || achievement.categoria === 'ruleta';
      const objective: number = Number(nextLevel?.valorNecesario ?? achievement.niveles[0]?.valorNecesario ?? 0);
      const currentValue: number = isRuleta ? this.client()?.cuenta.ruleta?.tiradasRuleta || 0 : level;
      const progress: number = objective > 0 ? Math.min(100, Math.round((currentValue / objective) * 100)) : 0;

      let status: string = 'locked';
      if (level >= this.maxLevels) {
        status = 'achieved';
      } else if (level > 0 || currentValue > 0) {
        status = 'inProgress';
      }

      const progressLabel: string = isRuleta ? `${currentValue} / ${objective}`: `${level} / ${this.maxLevels}`;

      return { achievement, status, level, unlockedPoints, nextLevelPoints, progress, progressLabel };
    });
  });

  visibleAchievements: Signal<IAchievementView[]> = computed<IAchievementView[]>(() => {
    const filtro: string = this.activeFilter();

    if (filtro === 'Conseguidos') {
      return this.achievementsView().filter((item: IAchievementView) => item.status === 'achieved');
    }

    if (filtro === 'En progreso') {
      return this.achievementsView().filter((item: IAchievementView) => item.status === 'inProgress');
    }

    if (filtro === 'Bloqueados') {
      return this.achievementsView().filter((item: IAchievementView) => item.status === 'locked');
    }

    return this.achievementsView();
  });

  totalUnlockedLevels: Signal<number> = computed<number>(() => this.achievementsView().reduce((total: number, item: IAchievementView) => total + item.level, 0));

  currentTier: Signal<ILevelTier> = computed<ILevelTier>(() => {
    let actual: ILevelTier = this.levelTiers[0];
    for (const tier of this.levelTiers) {
      if (this.totalUnlockedLevels() >= tier.minLevels) {
        actual = tier;
      }
    }
    return actual;
  });

  nextTier: Signal<ILevelTier | null> = computed<ILevelTier | null>(() => {
    const indice: number = this.levelTiers.indexOf(this.currentTier());
    return this.levelTiers[indice + 1] ?? null;
  });

  totalPoints: Signal<number> = computed<number>(() =>
    this.achievementsView().reduce((total: number, item: IAchievementView) => total + item.unlockedPoints, 0)
  );

  totalUnlocked: Signal<number> = computed<number>(() =>
    this.achievementsView().filter((item: IAchievementView) => item.level > 0).length
  );

  tierProgress: Signal<number> = computed<number>(() => {
    const next: ILevelTier | null = this.nextTier();
    if (next === null) {
      return 100;
    }
    const previous: number = this.currentTier().minLevels;
    return Math.min(100, Math.round(((this.totalUnlockedLevels() - previous) / (next.minLevels - previous)) * 100));
  });

  recentActivity: Signal<IRecentActivity[]> = computed<IRecentActivity[]>(() => {
    const now: number = Date.now();
    return collectAchievementsActivity(this.client())
      .sort((a: IRecentActivity, b: IRecentActivity) => Math.abs(now - a.fecha) - Math.abs(now - b.fecha))
      .slice(0, 2);
  });

  allActivity: Signal<IRecentActivity[]> = computed<IRecentActivity[]>(() =>
    collectAchievementsActivity(this.client()).sort((a: IRecentActivity, b: IRecentActivity) => b.fecha - a.fecha)
  );

  starsFor(): number[] {
    return Array.from({ length: this.maxLevels }, (_, indice: number) => indice);
  }

  changeFilter(filtro: string): void {
    this.activeFilter.set(filtro);
  }
}
