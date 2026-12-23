import { NextFunction, Request, RequestHandler, Response } from 'express';
import { IDbService } from '../../../_shared_/models/interfaces/IDbService';
import { ResponseAPI } from '../../../_shared_/models/ResponseAPI';
import { errorMessage } from '../../../_shared_/models/Errors';
import { IAchievements } from '../models/IAchievement';

export class AchievementController {
    private readonly dbService: IDbService;

    constructor(dbService: IDbService) {
        this.dbService = dbService;
    }

    getAllAchievements(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const achievements: IAchievements[] = await this.dbService.selectMany<IAchievements>('logros', {});

                res.status(200).send(new ResponseAPI(0, 'Logros obtenidos correctamente.', achievements).toPrimitives());
            } catch (error: unknown) {
                const response = new ResponseAPI(1, `${errorMessage(error)}`, null);
                res.status(200).send(response.toPrimitives());
            }
        }
    }
}
