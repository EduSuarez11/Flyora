import express, { Router } from 'express';
import { MongoService } from '../../_shared_/controllers/mongo/MongoService';
import { CityController } from './CityController';

export function routerCity(dbService: MongoService) {
    const router: Router = express.Router();

    const cityController = new CityController(dbService);

    router.get('/AllCities', cityController.getAllCities());

    return router;
}
