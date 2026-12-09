import { IConfig } from "../../_shared_/models/interfaces/IConfig";
import { MongoService } from '../../_shared_/controllers/mongo/MongoService'
import { NextFunction, Request, Response } from "express";
import { JwtService } from "./services/JwtService";
import { ObjectId } from "mongodb";
import { ResponseAPI } from "../../_shared_/models/ResponseAPI";
import { errorMessage } from "../../_shared_/models/Errors";

export class AuthController {

    private dbService: MongoService;
    private jwtService: JwtService;
    private clientId: string;
    private clientSecret: string;

    constructor(dbService: MongoService, { jwtSecret, jwtExpiresIn, clientId, clientSecret }: any) {
        this.dbService = dbService;
        this.clientId = clientId as string;
        this.clientSecret = clientSecret as string;
        this.jwtService = new JwtService(jwtSecret as string, jwtExpiresIn as string);
    }


    getAccessToken() {
        return (req: Request, res: Response, next: NextFunction) => {
            try {
                const { request } = req.body;

                if (!req.headers['x-basic-authorization']) throw new Error('Requiere incluir clientId y clientSecret para obtener el token');
                if (!req.headers['x-basic-authorization'].includes('Basic ')) throw new Error('El tipo de autorizacion debe ser Basic');

                const basicAuthorization = (req.headers['x-basic-authorization'] as string).split(' ')[1]!;
                const [clientId, clientSecret] = [...Buffer.from(basicAuthorization, 'base64').toString().split(':')];

                if (this.clientId !== clientId || this.clientSecret !== clientSecret) throw new Error('Autorizacion de cliente incorrecta');
                if (!request || request !== 'accessToken') throw new Error('La solicitud es incorrecta');

                const accessToken = this.jwtService.generateToken({ clientSecret: this.clientSecret, ip: req.ip, idjwt: new ObjectId(), fechaAccess: new Date(Date.now()).getTime() }, '15min');

                //console.log('OK, accesstoken: ', accessToken);
                res.status(200).send(new ResponseAPI(0, 'AccessToken obtenido', {accessToken}).toPrimitives());
            } catch (error) {
                console.log('Error al obtener el token: ', error)
                res.status(200).send(new ResponseAPI(1, errorMessage(error), null).toPrimitives());
            }
        }
    }

    verifyAccessToken() {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                if (!req.headers['authorization']) throw new Error('Requiere incluir clientId y clientSecret para obtener el token');
                if (!req.headers['authorization']?.startsWith('Bearer ')) throw new Error('El tipo de autorizacion debe ser Bearer');

                const accessToken = req.headers['authorization'].split(' ')[1];
                const payloadToken = this.jwtService.verifyToken(accessToken as string);

                if (!payloadToken) throw new Error('No se pudo obtener el token de acceso');

                console.log('Token verificado OK!!!');
                next();
            } catch (error) {
                console.log('Error al verificar el token: ', error);
                res.status(200).send(new ResponseAPI(2, errorMessage(error), null).toPrimitives());
            }
        }
    }
}