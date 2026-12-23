import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EnvironmentVariables } from '../../config/env.validation.js';
import { RestockAlertsService } from './restock-alerts.service.js';

/**
 * Revisa periódicamente las alertas de reabastecimiento. Al ser un barrido,
 * no toca los flujos de inventario (recepciones, devoluciones, ajustes): un
 * producto repuesto por cualquier vía se detecta en la siguiente pasada.
 */
@Injectable()
export class RestockAlertSweepService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(RestockAlertSweepService.name);
  private readonly intervalMs: number;
  private timer?: NodeJS.Timeout;
  private running = false;

  constructor(
    private readonly alerts: RestockAlertsService,
    config: ConfigService<EnvironmentVariables, true>,
  ) {
    this.intervalMs =
      config.get('RESTOCK_ALERT_INTERVAL_SECONDS', { infer: true }) * 1000;
  }

  onApplicationBootstrap(): void {
    if (this.intervalMs <= 0) return;
    this.timer = setInterval(() => void this.tick(), this.intervalMs);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    clearInterval(this.timer);
  }

  private async tick(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      const sent = await this.alerts.notifyRestocked();
      if (sent > 0)
        this.logger.log(`Avisos de reabastecimiento encolados: ${sent}`);
    } catch (error) {
      this.logger.error(
        'Falló la revisión de alertas de reabastecimiento',
        error instanceof Error ? error.stack : String(error),
      );
    } finally {
      this.running = false;
    }
  }
}
