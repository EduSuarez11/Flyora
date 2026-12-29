import { NextFunction, Request, RequestHandler, Response } from "express";
import crypto from 'crypto';
import { Document, ObjectId } from 'mongodb';
import { IConfig } from "../../../_shared_/models/interfaces/IConfig";
import { IDbService } from "../../../_shared_/models/interfaces/IDbService";
import { MongoService } from "../../../_shared_/controllers/mongo/MongoService";
import { ResponseAPI } from "../../../_shared_/models/ResponseAPI";
import { errorMessage } from "../../../_shared_/models/Errors";
import { JwtService } from "../../../area_client/auth/controllers/services/JwtService";
import { IRuleta } from "../../../area_client/auth/models/Account";

interface IRoulettePrize {
    _id: ObjectId;
    index: number;
    label: string;
    shortLabel: string;
    points: number;
    color: string;
    textColor: string;
    weight: number;
}

interface IRouletteTokenPayload {
    _id: string;
    email: string;
}

interface IClientRuletaDocument {
    cuenta?: {
        ruleta?: Partial<IRuleta>;
    };
    misCuponesDescuento?: Array<any>;
}

export class RouletteController {
    private readonly dbService: IDbService;
    private readonly jwtService: JwtService;

    constructor(config: IConfig, dbService: MongoService) {
        this.dbService = dbService;
        this.jwtService = new JwtService(config.jwtSecret as string, config.jwtExpiresIn as string);
    }

    getAllPrizes(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const prizes: IRoulettePrize[] = await this.getSortedPrizes();
                res.status(200).send(new ResponseAPI(0, 'Premios obtenidos correctamente.', prizes).toPrimitives());
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(1, `${errorMessage(error)}`, null).toPrimitives());
            }
        };
    }

    throwRoulette(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const accessToken: string | undefined = req.headers['authorization']?.split(' ')[1];
                if (!accessToken) throw new Error('No se ha enviado el token de acceso.');

                const payload: IRouletteTokenPayload = this.jwtService.verifyToken(accessToken) as IRouletteTokenPayload;
                if (!payload?._id || !ObjectId.isValid(payload._id)) throw new Error('El token de acceso no es válido.');

                const clientId: ObjectId = new ObjectId(payload._id);
                const now: number = Date.now();
                const todayStartMs: number = this.getUtcDayStartMs(now);
                const nextSpinDate: number = todayStartMs + 24 * 60 * 60 * 1000;

                const client: (Document & IClientRuletaDocument) | null =
                    await this.dbService.selectOne<Document & IClientRuletaDocument>( 'clientes', { _id: clientId }, { projection: { 'cuenta.ruleta.fechaUltimaTirada': 1 } } );
                if (!client) throw new Error('No se encontró el usuario de la sesión.');

                const ruleta: Partial<IRuleta> = client.cuenta?.ruleta ?? {};
                if (Number(ruleta.fechaUltimaTirada ?? 0) >= todayStartMs) throw new Error('Ya has realizado tu tirada de hoy. Vuelve mañana.');
                

                const prizes: IRoulettePrize[] = await this.getSortedPrizes();
                if (prizes.length === 0) throw new Error('No hay premios disponibles en este momento.');

                const totalWeight: number = prizes.reduce((total: number, prize: IRoulettePrize) => total + Number(prize.weight ?? 0), 0);
                if (totalWeight <= 0) throw new Error('No hay pesos válidos para realizar la tirada.');

                let randomValue: number = crypto.randomInt(0, totalWeight);
                let selectedIndex: number = prizes.length - 1;
                for (let index: number = 0; index < prizes.length; index++) {
                    randomValue -= Number(prizes[index]?.weight ?? 0);
                    if (randomValue < 0) {
                        selectedIndex = index;
                        break;
                    }
                }

                const selectedPrize: IRoulettePrize | undefined = prizes[selectedIndex];
                if (!selectedPrize) throw new Error('No se pudo seleccionar un premio.');

                const wonPoints: number = Number(selectedPrize.points ?? 0);
                const updateOperation: Record<string, unknown> = {
                    $set: { 'cuenta.ruleta.fechaUltimaTirada': now },
                    $inc: {
                        'cuenta.ruleta.puntosAcumulados': wonPoints,
                        'cuenta.ruleta.puntosTotales': wonPoints,
                        'cuenta.ruleta.tiradasRuleta': 1
                    },
                    $push: {
                        'cuenta.ruleta.historial': {
                            $each: [{ premio: selectedPrize.label, fechaTirada: now, _id: selectedPrize._id }],
                            $position: 0,
                            $slice: 25
                        }
                    }
                };

                if (wonPoints === 0) {
                    (updateOperation['$push'] as Record<string, unknown>)['misCuponesDescuento'] = {
                        $each: [{ porcentajeDescuento: 10, tipo: 'Hotel y vuelos' }],
                        $position: 0
                    };
                }

                const updated: any = await this.dbService.updateOne(
                    'clientes',
                    {
                        _id: clientId,
                        $or: [
                            { 'cuenta.ruleta.fechaUltimaTirada': { $exists: false } },
                            { 'cuenta.ruleta.fechaUltimaTirada': { $lt: todayStartMs } }
                        ]
                    },
                    updateOperation as any
                );
                if (updated?.matchedCount !== 1) throw new Error('Ya has realizado tu tirada de hoy. Vuelve mañana.');

                const refreshed: (Document & IClientRuletaDocument) | null =
                    await this.dbService.selectOne<Document & IClientRuletaDocument>(
                        'clientes',
                        { _id: clientId },
                        { projection: { 'cuenta.ruleta.puntosAcumulados': 1, 'cuenta.ruleta.puntosTotales': 1, 'cuenta.ruleta.tiradasRuleta': 1, 'cuenta.ruleta.fechaUltimaTirada': 1, 'cuenta.ruleta.historial': { $slice: 3 }, misCuponesDescuento: 1 } }
                    );

                res.status(200).send(new ResponseAPI(0, 'Tirada realizada correctamente.', {
                    index: selectedIndex,
                    prize: selectedPrize,
                    fechaUltimaTirada: now,
                    nextSpinDate,
                    ruleta: refreshed?.cuenta?.ruleta ?? null,
                    misCuponesDescuento: refreshed?.misCuponesDescuento ?? [],
                    historial: { premio: selectedPrize.label, fechaTirada: now, _id: selectedPrize._id }
                }).toPrimitives());
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(1, `${errorMessage(error)}`, null).toPrimitives());
            }
        };
    }

    private async getSortedPrizes(): Promise<IRoulettePrize[]> {
        const prizes: IRoulettePrize[] = await this.dbService.selectMany('premios', {}) as IRoulettePrize[];
        return prizes.sort((a: IRoulettePrize, b: IRoulettePrize) => Number(a.index) - Number(b.index));
    }

    private getUtcDayStartMs(ms: number): number {
        const date: Date = new Date(ms);
        return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    }
}
