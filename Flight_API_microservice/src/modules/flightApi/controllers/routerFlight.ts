import express, { Router } from 'express';
import { MongoService } from '../../_shared_/controllers/mongo/MongoService';
import { IConfig } from '../../_shared_/models/interfaces/IConfig';
import { AuthController } from '../../auth/controllers/AuthController';
import { FlightController } from './FlightController';

export function routerFlight(dbService: MongoService, config: IConfig) {
    const router: Router = express.Router();

    const flightController = new FlightController(dbService);
    const authController = new AuthController(dbService, config);

    router.post('/GetAccessToken', authController.getAccessToken());
    router.get('/AllFlights', authController.verifyAccessToken(), flightController.getAllFlights());
    router.get('/GetCheapestFlights', authController.verifyAccessToken(), flightController.getCheapestFlights());

    return router;
}
