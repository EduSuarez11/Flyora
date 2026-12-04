import { Router } from "express";
import { MongoService } from "../../../_shared_/controllers/mongo/MongoService";
import { IConfig } from "../../../_shared_/models/interfaces/IConfig";
import express from 'express';
import { CityController } from "../../cities/controllers/CityController";

export default function routerPortal(config: IConfig, dbService: MongoService): Router {
    const router = express.Router();
    const cityController = new CityController({urlCityApi: config.urlCityApi, keyCityApi: config.keyCityApi});

    router.get('/getAllCities', cityController.getAllCities());
    return router;
}