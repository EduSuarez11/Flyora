import dotenv from 'dotenv';
import express, { Express } from 'express';
import configurationPipeline from './config_pipeline_express/configurationPipeline';
import { IConfig } from '../modules/_shared_/models/interfaces/IConfig';
import { MongoService } from '../modules/_shared_/controllers/mongo/MongoService';
dotenv.config();

const configuration:IConfig = {
    port: process.env.PORT || 3000,
    urlMongodb: process.env.URL_MONGODB,
    dbName: process.env.DBNAME,
    jwtSecret: process.env.JWT_SIGNATURE_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
    recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY,
    recaptchaAPIKey: process.env.RECAPTCHA_API_KEY,
    mailjetAPIKey: process.env.MAILJET_API_KEY,
    mailjetSecretKey: process.env.MAILJET_SECRET_KEY,
    urlCityApi: process.env.URL_CITY_API,
    keyCityApi: process.env.KEY_CITY_API,
    clientIdCityApi: process.env.CLIENT_CITY_ID,
    clientSecretCityApi: process.env.CLIENT_CITY_SECRET,
    clientIdCountryApi: process.env.CLIENT_COUNTRY_ID,
    clientSecretCountryApi: process.env.CLIENT_COUNTRY_SECRET,
    hotelsBedsUrl: process.env.URL_HOTELBEDS_API,
    hotelsBedsApiKey: process.env.HOTELBEDS_API_KEY,
    hotelsBedsSecretKey: process.env.HOTELBEDS_SECRET_KEY,
    hotelBedsBookingUrl: process.env.URL_HOTELBEDS_BOOKING_API,
    urlCountryApi: process.env.URL_COUNTRY_API,
    keyCountryApi: process.env.KEY_COUNTRY_API,
    urlFlightApi: process.env.URL_FLIGHT_API,
    keyFlightApi: process.env.KEY_FLIGHT_API,
    clientIdFlightApi: process.env.CLIENT_FLIGHT_ID,
    clientSecretFlightApi: process.env.CLIENT_FLIGHT_SECRET
}

const server: Express = express();
const dbService = new MongoService({dbName: configuration.dbName, url: configuration.urlMongodb});

configurationPipeline(server, configuration, dbService);


server.listen(configuration.port, (error: Error | undefined) => {
    if (error) {
        console.log('Error al iniciar el servidor:', error);
    } else {
        console.log(`Servidor corriendo en puerto ${configuration.port}`);
    }
})


