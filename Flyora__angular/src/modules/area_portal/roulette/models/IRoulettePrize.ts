import { IRuleta, IRuletaHistoryItem } from '../../../area_client/_shared_/models/IAccount';

export interface IRoulettePrize {
    _id: string;
    index: number;
    label: string;
    shortLabel: string;
    points: number;
    color: string;
    textColor: string;
    weight: number;
}

export interface IRouletteThrow {
    date: string;
    prize: IRoulettePrize;
}

export interface IRouletteThrowResult {
    index: number;
    prize: IRoulettePrize;
    fechaUltimaTirada?: number;
    nextSpinDate?: number;
    ruleta?: IRuleta | null;
    misCuponesDescuento?: Array<any>;
    historial: IRuletaHistoryItem;
}
