import express, { Express, Router } from 'express';
import { IConfig } from '../../../_shared_/models/interfaces/IConfig';
import { AuthController } from '../../auth/controllers/AuthController';
import { MongoService } from '../../../_shared_/controllers/mongo/MongoService';
import { AchievementController } from '../../achievements/controllers/AchievementController';

export function routerClient(config: IConfig, dbService: MongoService)  {
    const router: Router = express.Router();

    const achievementController = new AchievementController(dbService);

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
            urlCountryApi: config.urlCountryApi as string,
            keyCountryApi: config.keyCountryApi as string,
            clientIdCityApi: config.clientIdCityApi as string,
            clientSecretCityApi: config.clientSecretCityApi as string,
            clientIdCountryApi: config.clientIdCountryApi as string,
            clientSecretCountryApi: config.clientSecretCountryApi as string,
            urlFlightApi: config.urlFlightApi as string,
            keyFlightApi: config.keyFlightApi as string,
            clientIdFlightApi: config.clientIdFlightApi as string,
            clientSecretFlightApi: config.clientSecretFlightApi as string
        },
        
    )

    router.get('/ActivateAccount', authController.activateAccount());
    router.post('/Register', authController.register());
    router.post('/Login', authController.login());
    router.post('/GetAccessToken', authController.getAccessTokenCityApi());
    router.post('/GetAccessTokenCountryApi', authController.getAccessTokenCountryApi());
    router.post('/GetAccessTokenFlightApi', authController.getAccessTokenFlightApi());
    router.post('/Profile/:action', authController.setProfile());
    router.get('/Achievements/GetAllAchievements', achievementController.getAllAchievements());

    return router;
}