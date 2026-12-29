export interface IAccount {
    email: string;
    password: string | null;
    genero: string;
    sobreMi: string;
    fechaCreacion?: number | undefined;
    avatar?: string | undefined;
    telefono?: string | undefined;
    tipoCuenta: string;
    cuentaActivada?: boolean | undefined;
    esMayorEdad: boolean;
    condicionesTerminos: boolean;
    ruleta: IRuleta;
}


export interface IRuletaHistoryItem {
    _id: string;
    premio: string;
    fechaTirada: number;
}

export interface IRuleta {
    puntosAcumulados: number;
    puntosTotales: number;
    tiradasRuleta: number;
    historial: IRuletaHistoryItem[];
    fechaUltimaTirada: number;
}