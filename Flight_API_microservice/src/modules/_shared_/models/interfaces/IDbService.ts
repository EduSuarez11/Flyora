import type { Document, Filter, UpdateFilter, UpdateResult, WithId } from 'mongodb';
import type { ISelectOptions } from './ISelectOptions';

export interface IDbService {
    selectOne<T extends Document = Document>(tableOrCollection: string, query: Filter<T>, projection?: Document): Promise<WithId<T> | null>;
    selectMany<T extends Document = Document>(tableOrCollection: string, query: Filter<T>, projection?: Document, options?: ISelectOptions): Promise<T[]>;
    insertOne<T extends Document = Document>(tableOrCollection: string, data: T): Promise<WithId<T>>;
    updateOne<T extends Document = Document>(tableOrCollection: string, query: Filter<T>, update: UpdateFilter<T>): Promise<UpdateResult<T> | null>;
}
