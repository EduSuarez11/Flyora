import { NextFunction, Request, RequestHandler, Response } from "express";
import { FetchExternalService } from "../../../_shared_/controllers/services/FetchExternalService";
import { ResponseAPI } from "../../../_shared_/models/ResponseAPI";
import { errorMessage } from "../../../_shared_/models/Errors";
import { IFetchExternalServiceConfig } from "../../../_shared_/models/interfaces/IFetchExternalServiceConfig";

export class HotelsController {
    private readonly fetchExternalService: FetchExternalService;

    constructor(config: IFetchExternalServiceConfig) {
        this.fetchExternalService = new FetchExternalService(config);
    }

    getHotelByCountry(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { country } = req.query;

                const { code, message, data } = await this.fetchExternalService.getHotelsByCountry(country as string);

                if (code !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, message, data).toPrimitives());
            } catch (error: unknown) {
                const response = new ResponseAPI(1, `${errorMessage(error)}`, null);
                res.status(200).send(response.toPrimitives());
            }
        }
    }

    getHotelByCode(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { code } = req.params;
                const { country } = req.query
                const { code: codeResp, message, data } = await this.fetchExternalService.getHotelsByCode(country as string, code as string);

                if (codeResp !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, message, data).toPrimitives());
            } catch (error: unknown) {
                const response = new ResponseAPI(1, `${errorMessage(error)}`, null);
                res.status(200).send(response.toPrimitives());
            }
        }

    }
}
