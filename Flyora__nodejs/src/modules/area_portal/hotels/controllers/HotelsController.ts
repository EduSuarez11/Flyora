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

    getRoomsByCode(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                console.log('Peticion de rooms ---------------');
                console.log('Req.body: ', req.body);
                const { stay } = req.body;
                const checkIn: string | undefined = stay?.checkIn;
                const checkOut: string | undefined = stay?.checkOut;

                if (!checkIn || !checkOut) throw new Error('Las fechas de entrada y salida son obligatorias.');
                if (typeof checkIn !== 'string' || typeof checkOut !== 'string') throw new Error('Las fechas deben tener formato de texto.');
                if (new Date(checkOut) <= new Date(checkIn)) throw new Error('La fecha de salida debe ser posterior a la de entrada.');

                const { code, message, data } = await this.fetchExternalService.getRoomsByCode(req.body);
                console.log('Room: ', data)

                if (code !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, message, data.hotels).toPrimitives());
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
