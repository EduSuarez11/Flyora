import { MongoService } from '../../_shared_/controllers/mongo/MongoService';
import { NextFunction, Request, Response } from 'express';
import { JwtService } from './services/JwtService';
import { ObjectId } from 'mongodb';
import { ResponseAPI } from '../../_shared_/models/ResponseAPI';
import { errorMessage } from '../../_shared_/models/Errors';
import { IConfig } from '../../_shared_/models/interfaces/IConfig';

export class AuthController {

    private readonly dbService: MongoService;
    private readonly jwtService: JwtService;
    private readonly clientId: string;
    private readonly clientSecret: string;

    constructor(dbService: MongoService, config: IConfig) {
        this.dbService = dbService;
        this.clientId = config.clientId as string;
        this.clientSecret = config.clientSecret as string;
        this.jwtService = new JwtService(config.jwtSecret as string, config.jwtExpiresIn as string);
    }

    getAccessToken() {
        return (req: Request, res: Response, next: NextFunction) => {
            try {
                const { request } = req.body;

                if (!req.headers['x-basic-authorization']) throw new Error('Requiere incluir clientId y clientSecret para obtener el token');
                if (!req.headers['x-basic-authorization'].includes('Basic ')) throw new Error('El tipo de autorización debe ser Basic');

                const basicAuthorization = (req.headers['x-basic-authorization'] as string).split(' ')[1]!;
                const [clientId, clientSecret] = [...Buffer.from(basicAuthorization, 'base64').toString().split(':')];

                if (this.clientId !== clientId || this.clientSecret !== clientSecret) throw new Error('Autorización de cliente incorrecta');
                if (!request || request !== 'accessToken') throw new Error('La solicitud es incorrecta');

                const accessToken = this.jwtService.generateToken({
                    clientSecret: this.clientSecret,
                    ip: req.ip,
                    idjwt: new ObjectId(),
                    fechaAccess: Date.now()
                }, '15min');

                res.status(200).send(new ResponseAPI(0, 'AccessToken obtenido', { accessToken }).toPrimitives());
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(1, errorMessage(error), null).toPrimitives());
            }
        }
    }

    verifyAccessToken() {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                if (!req.headers['authorization']) throw new Error('Requiere incluir el token de acceso');
                if (!req.headers['authorization']?.startsWith('Bearer ')) throw new Error('El tipo de autorización debe ser Bearer');

                const accessToken = req.headers['authorization'].split(' ')[1];
                const payloadToken = this.jwtService.verifyToken(accessToken as string);

                if (!payloadToken) throw new Error('No se pudo obtener el token de acceso');

                next();
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(2, errorMessage(error), null).toPrimitives());
            }
        }
    }
}
