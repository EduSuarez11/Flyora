import { NextFunction, Request, RequestHandler, Response } from 'express';
import { IDbService } from '../../_shared_/models/interfaces/IDbService';
import { ResponseAPI } from '../../_shared_/models/ResponseAPI';
import { errorMessage } from '../../_shared_/models/Errors';
import { IFlight } from '../models/IFlight';

export class FlightController {
    private readonly dbService: IDbService;

    constructor(dbService: IDbService) {
        this.dbService = dbService;
    }

    getAllFlights(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const flights: IFlight[] = await this.dbService.selectMany<IFlight>('vuelos', {});
                res.status(200).send(new ResponseAPI(0, 'Vuelos obtenidos correctamente.', { flights }).toPrimitives());
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(1, `${errorMessage(error)}`, null).toPrimitives());
            }
        }
    }

    getCheapestFlights(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const flights: IFlight[] = await this.dbService.selectMany<IFlight>('vuelos', {}, undefined, {
                    sort: { precio: 1 },
                    limit: 4
                });
                res.status(200).send(new ResponseAPI(0, 'Vuelos más baratos obtenidos correctamente.', { flights }).toPrimitives());
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(1, `${errorMessage(error)}`, null).toPrimitives());
            }
        }
    }
}
