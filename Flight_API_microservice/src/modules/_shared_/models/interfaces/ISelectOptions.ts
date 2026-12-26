import type { Document } from 'mongodb';

export interface ISelectOptions {
    sort?: Document;
    limit?: number;
}
