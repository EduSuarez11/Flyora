export interface IRuletaHistoryItem {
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

export interface IAccount {
    email: string;
    password: string | null;
    fechaCreacion?: number | undefined;
    avatar?: string | undefined;
    telefono?: string | undefined;
    tipoCuenta: string;
    cuentaActivada?: boolean | undefined;
    esMayorEdad: boolean;
    condicionesTerminos: boolean;
    ruleta: IRuleta;
}

export class Account {
    email: string;
    password: string | null;
    fechaCreacion: number;
    cuentaActivada: boolean;
    avatar: string;
    telefono: string;
    tipoCuenta: string;
    esMayorEdad: boolean;
    condicionesTerminos: boolean;
    ruleta: IRuleta;

    constructor({ email, password, fechaCreacion, avatar = '', telefono = '', tipoCuenta, cuentaActivada = false, esMayorEdad, condicionesTerminos, ruleta }: IAccount) {
        this.email = email;//new Email(email).value;
        this.password = password;
        this.fechaCreacion = fechaCreacion || Date.now();
        this.cuentaActivada = cuentaActivada
        this.avatar = String(avatar ?? '').trim();
        this.telefono = String(telefono ?? '').trim();
        this.tipoCuenta = tipoCuenta?.toLowerCase();
        this.esMayorEdad = esMayorEdad;
        this.condicionesTerminos = condicionesTerminos;
        this.ruleta = {
            puntosAcumulados: ruleta?.puntosAcumulados ?? 0,
            puntosTotales: ruleta?.puntosTotales ?? 0,
            tiradasRuleta: ruleta?.tiradasRuleta ?? 0,
            historial: Array.isArray(ruleta?.historial) ? ruleta.historial : [],
            fechaUltimaTirada: ruleta?.fechaUltimaTirada ?? 0
        };
    }
    //hay q diferenciar entre la devolucion de la cuenta con passwrod o sin ella hasehada
    static fromPrimitives({ email, password, fechaCreacion, avatar, telefono, tipoCuenta, cuentaActivada, esMayorEdad, condicionesTerminos, ruleta }: IAccount): Account {
        return new Account({ email, password, fechaCreacion, avatar, telefono, tipoCuenta, cuentaActivada, esMayorEdad, condicionesTerminos, ruleta });
    }

    toPrimitives(): Required<IAccount> {
        return {
            email: this.email,
            password: this.password,
            fechaCreacion: this.fechaCreacion,
            avatar: this.avatar,
            telefono: this.telefono,
            tipoCuenta: this.tipoCuenta,
            cuentaActivada: this.cuentaActivada,
            esMayorEdad: this.esMayorEdad,
            condicionesTerminos: this.condicionesTerminos,
            ruleta: this.ruleta
        };
    }
}
