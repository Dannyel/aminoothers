import { UserType } from '../../generated/prisma/enums.js';
import { renderMail, type MailLang } from '../mail/mail-layout.js';

/**
 * Idioma de los correos de cuenta: inglés para clientes y español para el
 * personal (ADR-011, D21). Sin tipo conocido, español (solo ocurre con
 * usuarios del personal).
 */
export function mailLangFor(type: UserType | undefined): MailLang {
  return type === UserType.CUSTOMER ? 'en' : 'es';
}

export const authMails = {
  /** Solo clientes. */
  emailVerification: (name: string, url: string) =>
    renderMail(
      {
        subject: 'Confirm your email address',
        paragraphs: [
          `Hi ${name},`,
          'Thanks for signing up. Please confirm your email address to be able to place orders. The link expires in 48 hours.',
        ],
        action: { label: 'Confirm email', url },
      },
      'en',
    ),

  existingAccount: (
    name: string,
    loginUrl: string,
    resetUrl: string,
    lang: MailLang,
  ) =>
    lang === 'en'
      ? renderMail(
          {
            subject: 'Sign-up attempt with your email',
            paragraphs: [
              `Hi ${name},`,
              'Someone tried to create an account with this email, but you already have one. If it was you, sign in or reset your password. If it was not you, you can ignore this message.',
              `Reset your password: ${resetUrl}`,
            ],
            action: { label: 'Sign in', url: loginUrl },
          },
          'en',
        )
      : renderMail({
          subject: 'Intento de registro con su correo',
          paragraphs: [
            `Hola, ${name}:`,
            'Alguien intentó crear una cuenta con este correo, pero usted ya tiene una. Si fue usted, inicie sesión o recupere su contraseña. Si no fue usted, puede ignorar este mensaje.',
            `Recuperar contraseña: ${resetUrl}`,
          ],
          action: { label: 'Iniciar sesión', url: loginUrl },
        }),

  passwordReset: (name: string, url: string, lang: MailLang) =>
    lang === 'en'
      ? renderMail(
          {
            subject: 'Reset your password',
            paragraphs: [
              `Hi ${name},`,
              'We received a request to reset your password. The link expires in 30 minutes and can only be used once. If you did not request it, ignore this message.',
            ],
            action: { label: 'Reset password', url },
          },
          'en',
        )
      : renderMail({
          subject: 'Restablezca su contraseña',
          paragraphs: [
            `Hola, ${name}:`,
            'Recibimos una solicitud para restablecer su contraseña. El enlace vence en 30 minutos y solo puede usarse una vez. Si no la solicitó, ignore este mensaje.',
          ],
          action: { label: 'Restablecer contraseña', url },
        }),

  /** Solo personal. */
  staffInvitation: (name: string, url: string) =>
    renderMail({
      subject: 'Acceso al panel administrativo',
      paragraphs: [
        `Hola, ${name}:`,
        'Se creó su usuario en el panel administrativo de la tienda. Defina su contraseña con el siguiente enlace, que vence en 72 horas.',
      ],
      action: { label: 'Definir contraseña', url },
    }),

  mfaReset: (name: string, lang: MailLang) =>
    lang === 'en'
      ? renderMail(
          {
            subject: 'Your two-factor authentication was reset',
            paragraphs: [
              `Hi ${name},`,
              'An administrator reset the two-factor authentication on your account and your sessions were closed. The next time you sign in, you will need to set up your authenticator app again. If you did not request this, please contact the store.',
            ],
          },
          'en',
        )
      : renderMail({
          subject: 'Se restableció su doble factor',
          paragraphs: [
            `Hola, ${name}:`,
            'Un administrador restableció el doble factor de su cuenta y se cerraron sus sesiones. En su próximo inicio de sesión deberá configurar de nuevo su app autenticadora. Si usted no lo solicitó, comuníquese con la tienda.',
          ],
        }),

  passwordChanged: (name: string, lang: MailLang) =>
    lang === 'en'
      ? renderMail(
          {
            subject: 'Your password was changed',
            paragraphs: [
              `Hi ${name},`,
              'The password for your account was changed and your other sessions were closed. If this was not you, reset your password right away and contact the store.',
            ],
          },
          'en',
        )
      : renderMail({
          subject: 'Su contraseña fue cambiada',
          paragraphs: [
            `Hola, ${name}:`,
            'La contraseña de su cuenta fue cambiada y se cerraron sus otras sesiones. Si no fue usted, restablezca su contraseña de inmediato y contacte a la tienda.',
          ],
        }),
};
