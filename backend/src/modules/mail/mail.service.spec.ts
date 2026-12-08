import type { ConfigService } from '@nestjs/config';
import {
  MailTransport,
  type EnvironmentVariables,
} from '../../config/env.validation.js';
import { MailService } from './mail.service.js';

function serviceWith(values: Partial<EnvironmentVariables>): MailService {
  const config = {
    get: (key: keyof EnvironmentVariables) => values[key],
  } as unknown as ConfigService<EnvironmentVariables, true>;
  return new MailService(config);
}

const message = {
  to: 'cliente@example.com',
  subject: 'Pedido PED-000001',
  text: 'Texto',
  html: '<p>Texto</p>',
};

describe('MailService con Resend', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const resend = () =>
    serviceWith({
      MAIL_TRANSPORT: MailTransport.Resend,
      MAIL_FROM: 'Amino Otter <no-reply@example.com>',
      RESEND_API_KEY: 're_test_key',
    });

  it('envía el correo a la API de Resend con la clave y el remitente', async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 'abc' }, { status: 200 }));

    await resend().send(message);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('authorization')).toBe(
      'Bearer re_test_key',
    );
    expect(JSON.parse(init?.body as string)).toEqual({
      from: 'Amino Otter <no-reply@example.com>',
      to: ['cliente@example.com'],
      subject: 'Pedido PED-000001',
      text: 'Texto',
      html: '<p>Texto</p>',
    });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('lanza un error con el detalle de Resend si la respuesta no es exitosa', async () => {
    fetchMock.mockResolvedValue(
      Response.json(
        { name: 'validation_error', message: 'The domain is not verified' },
        { status: 403 },
      ),
    );

    await expect(resend().send(message)).rejects.toThrow(
      /Resend respondió 403: The domain is not verified/,
    );
  });

  it('sendSafely no propaga el error', async () => {
    fetchMock.mockRejectedValue(new Error('network down'));

    await expect(resend().sendSafely(message)).resolves.toBeUndefined();
  });

  it('con el transporte "log" no llama a la red', async () => {
    const service = serviceWith({
      MAIL_TRANSPORT: MailTransport.Log,
      MAIL_FROM: 'Amino Otter <no-reply@example.com>',
    });

    await service.send(message);

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
