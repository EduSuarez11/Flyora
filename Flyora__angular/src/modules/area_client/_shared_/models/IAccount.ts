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
    puntos?: number | undefined;
    esMayorEdad: boolean;
    condicionesTerminos: boolean;
    ruleta: IRuleta;
}


interface IRuleta {
    puntosAcumulados: number;
    puntosTotales: number;
    tiradasRuleta: number;
}