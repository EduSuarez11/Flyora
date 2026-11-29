export class MailjetService {

    private readonly mailjetPublicKey: string;
    private readonly mailjetSecretKey: string;

    constructor({ mailjetPublicKey, mailjetSecretKey }: any) {
        this.mailjetPublicKey = mailjetPublicKey;
        this.mailjetSecretKey = mailjetSecretKey;
    }


    async sendEmail(url: string, nombre: string, email: string) {
        const APIKEY_CODE_BASE64 = Buffer.from(`${this.mailjetPublicKey}:${this.mailjetSecretKey}`).toString('base64');
        const mailjetBody = JSON.stringify({
            "Messages": [
                {
                    "From": {
                        "Email": `eduardosuarezalvarado3@gmail.com`,
                        "Name": "Administrador de Flyora"
                    },
                    "To": [
                        {
                            "Email": email,
                            "Name": nombre
                        }
                    ],
                    "Subject": "Confirma la activación de tu cuenta de Flyora",
                    "HTML-part": `
                    <body style="margin: 0; padding: 0; background-color: #f4f6fa; font-family: Arial, Helvetica, sans-serif;">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f6fa; padding: 40px 15px;">
                            <tr>
                                <td align="center">
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; background-color: #ffffff; border-radius: 12px; overflow: hidden;">
                                        <tr>
                                            <td align="center" style="padding: 35px 30px 25px;">
                                                <h1 style="margin: 0; font-size: 30px; font-weight: 700; color: #635bff; letter-spacing: -1px;">flyora</h1>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td style="padding: 20px 40px 40px; color: #333333;">
                                                <h2 style="margin: 0 0 20px; font-size: 25px; line-height: 1.3; color: #202438; text-align: center;">¡Bienvenido a Flyora!</h2>
                                                <p style="margin: 0 0 18px; font-size: 16px; line-height: 1.7; color: #555b6e;">¡Gracias por registrarte! Nos alegra tenerte con nosotros.</p>
                                                <p style="margin: 0 0 30px; font-size: 16px; line-height: 1.7; color: #555b6e;">Para comenzar a disfrutar de todo lo que Flyora tiene preparado para ti, solo necesitas confirmar tu dirección de correo electrónico activando tu cuenta.</p>
                                                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                                                    <tr>
                                                        <td align="center">
                                                            <a href=${url} target="_blank" style="display: inline-block; padding: 16px 35px; background-color: #635bff; color: #ffffff; font-size: 16px; font-weight: bold; text-decoration: none; border-radius: 8px;">
                                                                Activar mi cuenta
                                                            </a>
                                                        </td>
                                                    </tr>
                                                </table>

                                                <p style="margin: 30px 0 0; font-size: 14px; line-height: 1.7; color: #777d8d;">Si no has creado una cuenta en Flyora, puedes ignorar este correo electrónico.</p>
                                            </td>
                                        </tr>

                                        <tr>
                                            <td align="center" style="padding: 25px 30px; background-color: #f9f9fc; border-top: 1px solid #eeeeF3;">
                                                <p style="margin: 0 0 8px; font-size: 14px; font-weight: bold; color: #635bff;">flyora</p>
                                                <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #999eac;">Este es un correo automático. Por favor, no respondas a este mensaje.</p>
                                                <p style="margin: 12px 0 0; font-size: 11px; color: #b0b4bf;">© 2026 Flyora. Todos los derechos reservados.</p>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </body>
                    `
                }
            ]
        });

        const requestMailjet = await fetch('https://api.mailjet.com/v3/send',
            {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${APIKEY_CODE_BASE64}`,
                    'Content-Type': 'application/json'
                },
                body: mailjetBody
            }
        );
        console.log('Resultado de la peticion a Mailjet: ', requestMailjet); // 201 CREATED
        return requestMailjet;
    }
}