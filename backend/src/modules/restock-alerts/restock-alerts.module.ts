import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory/inventory.module.js';
import { RestockAlertSweepService } from './restock-alert-sweep.service.js';
import { RestockAlertsController } from './restock-alerts.controller.js';
import { RestockAlertsService } from './restock-alerts.service.js';

/** Avisos de reabastecimiento para clientes con cuenta (Fase 2-C). */
@Module({
  imports: [InventoryModule],
  controllers: [RestockAlertsController],
  providers: [RestockAlertsService, RestockAlertSweepService],
})
export class RestockAlertsModule {}
