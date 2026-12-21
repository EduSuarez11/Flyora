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
    puntos: number;
    esMayorEdad: boolean;
    condicionesTerminos: boolean;

    constructor({ email, password, fechaCreacion, avatar = '', telefono = '', tipoCuenta, cuentaActivada = false, puntos = 0, genero = 'Sin especificar', sobreMi = '', esMayorEdad, condicionesTerminos }: IAccount) {
        this.email = email;//new Email(email).value;
        this.password = password;
        this.genero = genero
        this.fechaCreacion = fechaCreacion || Date.now();
        this.cuentaActivada = cuentaActivada
        this.avatar = String(avatar ?? '').trim();
        this.sobreMi = sobreMi;
        this.telefono = String(telefono ?? '').trim();
        this.tipoCuenta = tipoCuenta?.toLowerCase();
        this.puntos = puntos;
        this.esMayorEdad = esMayorEdad;
        this.condicionesTerminos = condicionesTerminos;
    }

    static fromPrimitives({ email, password, fechaCreacion, avatar, telefono, genero, sobreMi, tipoCuenta, cuentaActivada, puntos, esMayorEdad, condicionesTerminos }: IAccount): Account {
        return new Account({ email, password, fechaCreacion, avatar, telefono, genero, sobreMi, tipoCuenta, cuentaActivada, puntos, esMayorEdad, condicionesTerminos });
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
            puntos: this.puntos,
            esMayorEdad: this.esMayorEdad,
            condicionesTerminos: this.condicionesTerminos
        };
    }
}
