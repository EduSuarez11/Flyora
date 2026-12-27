import { NextFunction, Request, RequestHandler, Response } from 'express';
import { FetchExternalService } from '../../../_shared_/controllers/services/FetchExternalService';
import { ResponseAPI } from '../../../_shared_/models/ResponseAPI';
import { errorMessage } from '../../../_shared_/models/Errors';
import { IFetchExternalServiceConfig } from '../../../_shared_/models/interfaces/IFetchExternalServiceConfig';

export class FlightController {
    private readonly fetchExternalService: FetchExternalService;

    constructor(config: IFetchExternalServiceConfig) {
        this.fetchExternalService = new FetchExternalService(config);
    }

    getAllFlights(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const accessToken = req.headers['authorization']?.split(' ')[1];
                const { code, message, data } = await this.fetchExternalService.getAllFlights(accessToken as string);

                if (code !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, message, data.flights).toPrimitives());
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(1, `${errorMessage(error)}`, null).toPrimitives());
            }
        }
    }

    getCheapestFlights(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const accessToken = req.headers['authorization']?.split(' ')[1];
                const { code, message, data } = await this.fetchExternalService.getCheapestFlights(accessToken as string);

                if (code !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, message, data.flights).toPrimitives());
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(1, `${errorMessage(error)}`, null).toPrimitives());
            }
        }
    }
}
