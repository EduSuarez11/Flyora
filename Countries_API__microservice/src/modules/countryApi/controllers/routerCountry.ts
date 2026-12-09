import express, { Router } from 'express';
import { MongoService } from '../../_shared_/controllers/mongo/MongoService';
import { CountryController } from './CountryController';
import { AuthController } from '../../auth/controllers/AuthController';
import { IConfig } from '../../_shared_/models/interfaces/IConfig';

export function routerCountry(dbService: MongoService, config: IConfig) {
    const router: Router = express.Router();

    const countryController = new CountryController(dbService);
    const authController = new AuthController(dbService, {
        jwtSecret: config.jwtSecret as string,
        jwtExpiresIn: config.jwtExpiresIn as string,
        clientId: config.clientId as string,
        clientSecret: config.clientSecret as string
    })

    router.post('/GetAccessToken', authController.getAccessToken());
    router.get('/AllCountries', authController.verifyAccessToken(), countryController.getAllCountries());

    return router;
}
