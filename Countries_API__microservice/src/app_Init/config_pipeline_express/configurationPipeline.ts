import express, { Express } from 'express';
import cors from 'cors';
import { IConfig } from '../../modules/_shared_/models/interfaces/IConfig';
import { MongoService } from '../../modules/_shared_/controllers/mongo/MongoService';
import { routerCountry } from '../../modules/countryApi/controllers/routerCountry';

export default function configPipeline(server: Express, config: IConfig, dbService: MongoService) {
    server.use(express.json());
    server.use(express.urlencoded({ extended: true }));
    server.use(cors({
        exposedHeaders: ['x-access-token'],
        allowedHeaders: ['Content-Type','Authorization','x-refresh-token','x-basic-authorization'],
        credentials: true
    }));

    server.use('/api/countryApi', routerCountry(dbService, config))
}
