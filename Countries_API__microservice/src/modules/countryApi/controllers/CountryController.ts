import { Request, Response, NextFunction, RequestHandler } from "express";
import { IDbService } from "../../_shared_/models/interfaces/IDbService";
import { ResponseAPI } from "../../_shared_/models/ResponseAPI";
import { errorMessage } from "../../_shared_/models/Errors";

export class CountryController {
    private readonly dbService: IDbService;

    constructor(dbService: IDbService) {
        this.dbService = dbService;
    }

    getAllCountries(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const countries = await this.dbService.selectMany('paises', {});
                res.status(200).send(new ResponseAPI(0, 'Países obtenidos correctamente.', { countries }).toPrimitives());
            } catch (error: unknown) {
                const response = new ResponseAPI(1, `${errorMessage(error)}`, null);
                res.status(200).send(response.toPrimitives());
            }
        }
    }
}
