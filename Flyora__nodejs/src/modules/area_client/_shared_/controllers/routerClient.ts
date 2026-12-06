import express, { Express, Router } from 'express';
import { IConfig } from '../../../_shared_/models/interfaces/IConfig';
import { AuthController } from '../../auth/controllers/AuthController';
import { MongoService } from '../../../_shared_/controllers/mongo/MongoService';

export function routerClient(config: IConfig, dbService: MongoService)  {
    const router: Router = express.Router();

    const authController = new AuthController(dbService, 
        {
            jwtSignature: config.jwtSecret as string, 
            jwtExpiresIn: config.jwtExpiresIn as string, 
            recaptchaAPIKey: config.recaptchaAPIKey as string,
            recaptchaSiteKey: config.recaptchaSiteKey as string,
            mailjetAPIKey: config.mailjetAPIKey as string,
            mailjetSecretKey: config.mailjetSecretKey as string,
            urlCityApi: config.urlCityApi as string,
            keyCityApi: config.keyCityApi as string,
            clientId: config.clientId as string,
            clientSecret: config.clientSecret as string 
        },
        
    )

    router.get('/ActivateAccount', authController.activateAccount());
    router.post('/Register', authController.register());
    router.post('/Login', authController.login());
    router.post('/GetAccessToken', authController.getAccessTokenCityApi());

    return router;
}