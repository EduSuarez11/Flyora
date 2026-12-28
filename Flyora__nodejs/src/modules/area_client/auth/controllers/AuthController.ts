import { Request, Response, NextFunction, RequestHandler } from "express";
import { IDbService } from "../../../_shared_/models/interfaces/IDbService";
import { PasswordEncryptedService } from "./services/PasswordEncryptedService";
import { JwtService } from "./services/JwtService";
import { IAuthConfig } from "../models/IAuthConfig";
import { ObjectId } from "mongodb";
import { ResponseAPI } from "../../../_shared_/models/ResponseAPI";
import { errorMessage } from "../../../_shared_/models/Errors";
import { Client } from "../../_shared_/models/Client";
import { IRuleta } from "../models/Account";
import { RecaptchaService } from "./services/RecaptchaService";
import { MailjetService } from "../../../_shared_/controllers/services/MailjetService";
import { JwtPayload } from "jsonwebtoken";
import { FetchExternalService } from "../../../_shared_/controllers/services/FetchExternalService";

export class AuthController {

    private readonly dbService: IDbService;
    private readonly passwordService: PasswordEncryptedService;
    private readonly jwtService: JwtService;
    private readonly recaptchaService: RecaptchaService;
    private readonly mailjetService: MailjetService;
    private readonly fetchExternalService: FetchExternalService;


    constructor(dbService: IDbService, config: IAuthConfig) {
        const { jwtSignature, jwtExpiresIn, recaptchaSiteKey, recaptchaAPIKey, mailjetAPIKey, mailjetSecretKey } = config;
        this.dbService = dbService;
        this.passwordService = new PasswordEncryptedService();
        this.jwtService = new JwtService(jwtSignature, jwtExpiresIn);
        this.recaptchaService = new RecaptchaService({ recaptchaSiteKey, recaptchaAPIKey });
        this.mailjetService = new MailjetService({ mailjetAPIKey, mailjetSecretKey });
        this.fetchExternalService = new FetchExternalService(config);
    }


    login(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { email, password, tokenRecaptcha } = req.body;

                if (email.trim() === '' || password.trim() === '') throw new Error('Los datos no pueden quedar vacíos');
                if (!tokenRecaptcha || tokenRecaptcha === '') throw new Error('Debes marcar la casilla del ReCAPTCHA.');

                const clientFound = await this.dbService.selectOne('clientes', { 'cuenta.email': email });

                if (!clientFound) throw new Error(`Ese usuario con ese email no existe.`);
                if (!clientFound.cuenta.cuentaActivada) throw new Error('Debes activar tu cuenta.');
                if (!this.passwordService.comparePasswords(password, clientFound.cuenta.password)) throw new Error('La contraseña es incorrecta.');

                const bodyResponse = await this.recaptchaService.verificationRecaptcha(tokenRecaptcha, req);
                //console.log(bodyResponse);

                if (bodyResponse.riskAnalysis.score < 0.4) throw new Error('Token recaptcha no válido');
                if (!bodyResponse.tokenProperties.valid) throw new Error('Token inválido');

                const accessToken = this.jwtService.generateToken({ _id: clientFound._id, email: clientFound.cuenta.email });
                const refreshToken = this.jwtService.generateToken({ _id: clientFound._id, email: clientFound.cuenta.email }, '7d');
                const response = new ResponseAPI(0, `Has iniciado sesión con éxito`, { client: clientFound, accessToken, refreshToken });

                res.status(200).send(response.toPrimitives());
            } catch (error: unknown) {
                const response = new ResponseAPI(1, `${errorMessage(error)}`, null);
                res.status(200).send(response.toPrimitives());
            }
        }
    }


    register(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { nombre, apellidos, email, password, repeatPassword, ageAndConditions, tokenRecaptcha } = req.body;

                if (!tokenRecaptcha || tokenRecaptcha === '') throw new Error('Debes marcar la casilla del ReCAPTCHA.');

                const clientFound = await this.dbService.selectOne('clientes', { 'cuenta.email': email });
                if (clientFound) throw new Error(`Ese email ya se encuentra registrado.`);

                const bodyResponseRecaptcha = await this.recaptchaService.verificationRecaptcha(tokenRecaptcha, req);

                if (bodyResponseRecaptcha.riskAnalysis.score < 0.4) throw new Error('Token recaptcha no válido');
                if (!bodyResponseRecaptcha.tokenProperties.valid) throw new Error('Token inválido');

                const hashPassword = this.passwordService.hashSyncPassword(password);
                const initialRuleta: IRuleta = {
                    puntosAcumulados: 0,
                    puntosTotales: 0,
                    tiradasRuleta: 0,
                    historial: [],
                    fechaUltimaTirada: 0
                };
                const client = new Client(
                    {
                        _id: '',
                        nombre,
                        apellidos,
                        cuenta: {
                            email,
                            password: hashPassword,
                            fechaCreacion: Date.now(),
                            tipoCuenta: 'email',
                            esMayorEdad: ageAndConditions,
                            condicionesTerminos: ageAndConditions,
                            ruleta: initialRuleta
                        },
                        favoritos: []
                    }
                )

                const result = await this.dbService.insertOne('clientes', client.toPrimitives());
                if (!result._id) throw new Error('No se pudo registrar el usuario.');

                const activationToken = this.jwtService.generateToken({ _id: result._id.toString(), email: result.cuenta.email });

                // TODO Enviar email para activar cuenta
                const responseMailjet: globalThis.Response = await this.mailjetService.sendEmail(`http://localhost:3000/api/Client/ActivateAccount?token=${activationToken}&clientId=${result._id.toString()}`, nombre, email);

                if (responseMailjet.status !== 201) throw new Error('No se pudo enviar el email. Vuelve a intentarlo.');

                res.status(200).send(new ResponseAPI(0, 'Activa la cuenta para completar el registro.', {}).toPrimitives());
            } catch (error: unknown) {
                const response = new ResponseAPI(1, `${errorMessage(error)}`, null);
                res.status(200).send(response.toPrimitives());
            }
        }
    }

    activateAccount() {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { token, clientId } = req.query;

                const verifyToken: string | JwtPayload = this.jwtService.verifyToken(token as string);

                if (typeof verifyToken === 'object') {
                    if (verifyToken.clientId !== clientId) throw new Error('El token verificado es inválido.');
                }

                const updateClient = await this.dbService.updateOne(
                    'clientes',
                    { _id: new ObjectId(clientId as string) },
                    { $set: { 'cuenta.cuentaActivada': true } }
                );

                if (updateClient?.modifiedCount !== 1) throw new Error('No se pudo actualizar el usuario');

                res.redirect(`${process.env.URL_FRONT}/auth/Login?activated=true`);
            } catch (error) {
                console.log(`Error al activar cuenta de cliente: ${error}`);
                res.redirect(`${process.env.URL_FRONT}/auth/Login?activated=false`);
            }
        }
    }

    getAccessTokenCityApi(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { code, message, data } = await this.fetchExternalService.getAccessToken(req.body, this.fetchExternalService.cityApiTarget);

                if (code !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, 'Token de acceso obtenido.', { accessToken: data.accessToken }).toPrimitives());
            } catch (error: unknown) {
                console.log(error)
                res.status(200).send(new ResponseAPI(3, errorMessage(error), null).toPrimitives());
            }
        }
    }

    getAccessTokenCountryApi(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { code, message, data } = await this.fetchExternalService.getAccessToken(req.body, this.fetchExternalService.countryApiTarget);

                if (code !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, 'Token de acceso obtenido.', { accessToken: data.accessToken }).toPrimitives());
            } catch (error: unknown) {
                console.log(error)
                res.status(200).send(new ResponseAPI(3, errorMessage(error), null).toPrimitives());
            }
        }
    }

    getAccessTokenFlightApi(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { code, message, data } = await this.fetchExternalService.getAccessToken(req.body, this.fetchExternalService.flightApiTarget);

                if (code !== 0) throw new Error(message);

                res.status(200).send(new ResponseAPI(0, 'Token de acceso obtenido.', { accessToken: data.accessToken }).toPrimitives());
            } catch (error: unknown) {
                console.log(error)
                res.status(200).send(new ResponseAPI(3, errorMessage(error), null).toPrimitives());
            }
        }
    }

    setProfile(): RequestHandler {
        return async (req: Request, res: Response, next: NextFunction) => {
            try {
                const { action } = req.params;
                const { clientId, form } = req.body;

                if (!clientId || !ObjectId.isValid(clientId as string)) throw new Error('El identificador del cliente no es válido.');
                switch (action) {
                    case 'update':
                        if (req.body.email) throw new Error('El correo electrónico no se puede modificar.');

                        const updateData: Record<string, unknown> = {
                            nombre: form.nombre,
                            apellidos: form.apellidos,
                            'cuenta.telefono': form.telefono,
                            'cuenta.genero': form.genero,
                            'cuenta.sobreMi': form.descripcion
                        };

                        if (form.avatar && form.avatar !== '') {
                            updateData['cuenta.avatar'] = form.avatar;
                        }

                        const result = await this.dbService.updateOne(
                            'clientes',
                            { _id: new ObjectId(clientId as string) },
                            { $set: updateData } as any
                        );

                        if (result?.matchedCount !== 1) throw new Error('Error al modificar los datos del usuario.');
                        res.status(200).send(new ResponseAPI(0, 'Perfil actualizado correctamente.', updateData).toPrimitives());
                        break;

                    case 'delete':
                        break;
                }
                
            } catch (error: unknown) {
                res.status(200).send(new ResponseAPI(1, `${errorMessage(error)}`, null).toPrimitives());
            }
        }
    }
}