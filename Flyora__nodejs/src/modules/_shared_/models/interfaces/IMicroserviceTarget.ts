import { IAuth } from '../../../area_client/auth/models/IAuth';

export interface IMicroserviceTarget {
    url: string;
    path: string;
    auth: IAuth;
}
