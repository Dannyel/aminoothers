import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import {
  MailTransport,
  type EnvironmentVariables,
} from '../../config/env.validation.js';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

const RESEND_API_URL = 'https://api.resend.com/emails';
const RESEND_TIMEOUT_MS = 15_000;

/**
 * Envío de correo detrás de una interfaz mínima para poder cambiar de
 * proveedor: SMTP (nodemailer), la API HTTPS de Resend (D23) o el log.
 * La bandeja de salida (Fase 9) reintenta los envíos que fallan.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly from: string;
  private readonly transporter?: Transporter;
  private readonly resendApiKey?: string;

  constructor(config: ConfigService<EnvironmentVariables, true>) {
    this.from = config.get('MAIL_FROM', { infer: true });
    const transport = config.get('MAIL_TRANSPORT', { infer: true });
    if (transport === MailTransport.Resend) {
      this.resendApiKey = config.get('RESEND_API_KEY', { infer: true });
    }
    if (transport === MailTransport.Smtp) {
      const user = config.get('SMTP_USER', { infer: true });
      this.transporter = createTransport({
        host: config.get('SMTP_HOST', { infer: true }),
        port: config.get('SMTP_PORT', { infer: true }),
        secure: config.get('SMTP_SECURE', { infer: true }),
        auth: user
          ? { user, pass: config.get('SMTP_PASSWORD', { infer: true }) }
          : undefined,
      });
    }
  }

  async send(message: MailMessage): Promise<void> {
    if (this.resendApiKey) {
      await this.sendWithResend(message);
      return;
    }
    if (!this.transporter) {
      // Transporte "log": solo se permite fuera de producción (ver env.validation).
      this.logger.log(
        `Correo para ${message.to} · ${message.subject}\n${message.text}`,
      );
      return;
    }
    await this.transporter.sendMail({ from: this.from, ...message });
  }

  /** Una respuesta que no sea 2xx lanza un error para que la bandeja reintente. */
  private async sendWithResend(message: MailMessage): Promise<void> {
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });
    if (!response.ok) {
      const detail = await response
        .json()
        .then((body: { message?: unknown }) =>
          typeof body.message === 'string' ? body.message : '',
        )
        .catch(() => '');
      throw new Error(
        `Resend respondió ${response.status}${detail ? `: ${detail}` : ''}`,
      );
    }
  }

  /**
   * Envía sin propagar errores: una falla del correo nunca debe revertir la
   * operación de negocio que lo originó.
   */
  async sendSafely(message: MailMessage): Promise<void> {
    try {
      await this.send(message);
    } catch (error) {
      this.logger.error(
        `No se pudo enviar el correo "${message.subject}" a ${message.to}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
