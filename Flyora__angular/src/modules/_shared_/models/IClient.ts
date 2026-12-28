import { IAccount } from "../../area_client/_shared_/models/IAccount";

export interface IClient {
    _id?: string | undefined;
    nombre?: string | undefined;
    apellidos?: string | undefined;
    cuenta: IAccount;
    ticketsComprados?: Array<any>;
    opiniones?: Array<any>;
    favoritos?: Array<any>;
    hotelesReservados: Array<any>;
    misLogros: Array<any>;
    misCuponesDescuento: Array<any>;
}
