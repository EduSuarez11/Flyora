import { Router } from "express";
import { MongoService } from "../../../_shared_/controllers/mongo/MongoService";
import { IConfig } from "../../../_shared_/models/interfaces/IConfig";
import express from 'express';
import { CityController } from "../../cities/controllers/CityController";
import { HotelsController } from "../../hotels/controllers/HotelsController";
import { CountryController } from "../../cities/controllers/CountryController";
import { FlightController } from "../../flights/controllers/FlightController";

export default function routerPortal(config: IConfig, dbService: MongoService): Router {
    const router = express.Router();
    const cityController = new CityController({urlCityApi: config.urlCityApi, keyCityApi: config.keyCityApi});
    const hotelsController = new HotelsController({
        hotelsBedsUrl: config.hotelsBedsUrl,
        hotelsBedsApiKey: config.hotelsBedsApiKey,
        hotelsBedsSecretKey: config.hotelsBedsSecretKey,
        hotelBedsBookingUrl: config.hotelBedsBookingUrl
    });
    const countryController = new CountryController({urlCountryApi: config.urlCountryApi,keyCountryApi: config.keyCountryApi});
    const flightController = new FlightController({
        urlFlightApi: config.urlFlightApi,
        keyFlightApi: config.keyFlightApi,
        clientIdFlightApi: config.clientIdFlightApi,
        clientSecretFlightApi: config.clientSecretFlightApi
    });

    router.get('/getAllCities', cityController.getAllCities());
    router.get('/HotelBedsAPI/getHotelByCountry', hotelsController.getHotelByCountry());
    router.get('/HotelBedsAPI/getHotelByCode/:code', hotelsController.getHotelByCode());
    router.post('/HotelBedsAPI/getRoomsByCode', hotelsController.getRoomsByCode());
    router.get('/getAllCountries', countryController.getAllCountries());
    router.get('/FlightAPI/GetAllFlights', flightController.getAllFlights());
    router.get('/FlightAPI/GetCheapestFlights', flightController.getCheapestFlights());
    return router;
}