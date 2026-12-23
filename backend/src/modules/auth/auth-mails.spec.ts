import { UserType } from '../../generated/prisma/enums.js';
import { authMails, mailLangFor } from './auth-mails.js';

describe('correos de cuenta', () => {
  it('los clientes los reciben en inglés y el personal en español', () => {
    expect(mailLangFor(UserType.CUSTOMER)).toBe('en');
    expect(mailLangFor(UserType.STAFF)).toBe('es');
    expect(mailLangFor(undefined)).toBe('es');
  });

  it('el restablecimiento de contraseña respeta el idioma', () => {
    const en = authMails.passwordReset('Ana', 'https://x/r', 'en');
    const es = authMails.passwordReset('Ana', 'https://x/r', 'es');
    expect(en.subject).toBe('Reset your password');
    expect(en.text).toContain('Hi Ana,');
    expect(en.html).toContain('<html lang="en">');
    expect(es.subject).toBe('Restablezca su contraseña');
    expect(es.html).toContain('<html lang="es">');
  });

  it('la verificación de correo (solo clientes) va en inglés y la invitación (solo personal) en español', () => {
    expect(authMails.emailVerification('Ana', 'https://x/v').subject).toBe(
      'Confirm your email address',
    );
    expect(authMails.staffInvitation('Ana', 'https://x/i').subject).toBe(
      'Acceso al panel administrativo',
    );
  });
});
