import { NextFunction, Request, RequestHandler, Response } from "express";
import { FetchExternalService } from "../../../_shared_/controllers/services/FetchExternalService";
import { ResponseAPI } from "../../../_shared_/models/ResponseAPI";
import { errorMessage } from "../../../_shared_/models/Errors";

export class CityController {
    private readonly fetchExternalService: FetchExternalService;

    constructor({ urlCityApi, keyCityApi }: any) {
        this.fetchExternalService = new FetchExternalService({urlCityApi, keyCityApi});
    }

    getAllCities(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const accessToken = req.headers['authorization']?.split(' ')[1];

                const {code, message, data} = await this.fetchExternalService.getAllCities(accessToken as string);

                if (code !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, message, data.cities).toPrimitives());
            } catch (error: unknown) {
                const response = new ResponseAPI(1, `${errorMessage(error)}`, null);
                res.status(200).send(response.toPrimitives());
            }
        }
    }
}