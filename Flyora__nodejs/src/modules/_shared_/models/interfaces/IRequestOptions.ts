import { IAuth } from '../../../area_client/auth/models/IAuth';

export interface IRequestOptions {
    url: string;
    method: string;
    body?: object | null | undefined;
    accessToken?: string | null | undefined;
    auth?: IAuth | null | undefined;
}
