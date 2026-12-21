import express, { Express } from 'express';
import cors from 'cors';
import { IConfig } from '../../modules/_shared_/models/interfaces/IConfig';
import { routerClient } from '../../modules/area_client/_shared_/controllers/routerClient';
import { MongoService } from '../../modules/_shared_/controllers/mongo/MongoService';
import routerPortal from '../../modules/area_portal/_shared_/controllers/routerPortal';

export default function configPipeline(server: Express, config: IConfig, dbService: MongoService) {
    server.use(express.json({limit: '200mb'}));
    server.use(express.urlencoded({ extended: true }));
    server.use(cors({
        exposedHeaders: ['x-access-token'],
        allowedHeaders: ['Content-Type','Authorization','x-refresh-token','x-basic-authorization'],
        credentials: true
    }));

    server.use('/api/Client', routerClient(config, dbService));
    server.use('/api/Portal', routerPortal(config, dbService));
}