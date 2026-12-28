import { IAccount } from "../../_shared_/models/IAccount";

export class Account {
    email: string;
    password: string | null;
    genero: string;
    fechaCreacion: number;
    cuentaActivada: boolean;
    avatar: string;
    telefono: string;
    sobreMi: string;
    tipoCuenta: string;
    esMayorEdad: boolean;
    condicionesTerminos: boolean;
    ruleta: IAccount['ruleta'];

    constructor({ email, password, fechaCreacion, avatar = '', telefono = '', tipoCuenta, cuentaActivada = false, genero = 'Sin especificar', sobreMi = '', esMayorEdad, condicionesTerminos, ruleta }: IAccount) {
        this.email = email;//new Email(email).value;
        this.password = password;
        this.genero = genero
        this.fechaCreacion = fechaCreacion || Date.now();
        this.cuentaActivada = cuentaActivada
        this.avatar = String(avatar ?? '').trim();
        this.sobreMi = sobreMi;
        this.telefono = String(telefono ?? '').trim();
        this.tipoCuenta = tipoCuenta?.toLowerCase();
        this.esMayorEdad = esMayorEdad;
        this.condicionesTerminos = condicionesTerminos;
        this.ruleta = {
            puntosAcumulados: ruleta?.puntosAcumulados ?? 0,
            puntosTotales: ruleta?.puntosTotales ?? 0,
            tiradasRuleta: ruleta?.tiradasRuleta ?? 0,
            historial: ruleta?.historial ?? [],
            fechaUltimaTirada: ruleta?.fechaUltimaTirada ?? 0
        };
    }

    static fromPrimitives({ email, password, fechaCreacion, avatar, telefono, genero, sobreMi, tipoCuenta, cuentaActivada, esMayorEdad, condicionesTerminos, ruleta }: IAccount): Account {
        return new Account({ email, password, fechaCreacion, avatar, telefono, genero, sobreMi, tipoCuenta, cuentaActivada, esMayorEdad, condicionesTerminos, ruleta });
    }

    toPrimitives(): Required<IAccount> {
        return {
            email: this.email,
            password: this.password,
            fechaCreacion: this.fechaCreacion,
            avatar: this.avatar,
            telefono: this.telefono,
            genero: this.genero,
            sobreMi: this.sobreMi,
            tipoCuenta: this.tipoCuenta,
            cuentaActivada: this.cuentaActivada,
            esMayorEdad: this.esMayorEdad,
            condicionesTerminos: this.condicionesTerminos,
            ruleta: this.ruleta
        };
    }
}
