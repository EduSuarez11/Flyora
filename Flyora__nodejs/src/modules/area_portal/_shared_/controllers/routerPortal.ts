import { Router } from "express";
import { MongoService } from "../../../_shared_/controllers/mongo/MongoService";
import { IConfig } from "../../../_shared_/models/interfaces/IConfig";
import express from 'express';
import { CityController } from "../../cities/controllers/CityController";
import { HotelsController } from "../../hotels/controllers/HotelsController";

export default function routerPortal(config: IConfig, dbService: MongoService): Router {
    const router = express.Router();
    const cityController = new CityController({urlCityApi: config.urlCityApi, keyCityApi: config.keyCityApi});
    const hotelsController = new HotelsController({
        hotelsBedsUrl: config.hotelsBedsUrl,
        hotelsBedsApiKey: config.hotelsBedsApiKey,
        hotelsBedsSecretKey: config.hotelsBedsSecretKey
    });

    router.get('/getAllCities', cityController.getAllCities());
    router.get('/HotelBedsAPI/getAllHotels', hotelsController.getAllHotels());
    return router;
}