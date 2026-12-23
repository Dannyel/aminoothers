import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../../common/auth/auth-user.js';
import {
  CurrentUser,
  CustomerOnly,
} from '../../common/decorators/auth.decorators.js';
import { RestockAlertDto } from './dto/restock-alerts.dto.js';
import { RestockAlertsService } from './restock-alerts.service.js';

@ApiTags('Tienda · Avisos de existencias')
@CustomerOnly()
@Controller('store')
export class RestockAlertsController {
  constructor(private readonly alerts: RestockAlertsService) {}

  /** Avisos pendientes del cliente. */
  @Get('restock-alerts')
  @ApiOkResponse({ type: [RestockAlertDto] })
  list(@CurrentUser() user: AuthUser): Promise<RestockAlertDto[]> {
    return this.alerts.list(user.id);
  }

  /** Pide el aviso de un producto agotado (idempotente). */
  @Post('products/:slug/restock-alert')
  subscribe(
    @CurrentUser() user: AuthUser,
    @Param('slug') slug: string,
  ): Promise<RestockAlertDto> {
    return this.alerts.subscribe(user.id, slug.slice(0, 250));
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('products/:slug/restock-alert')
  unsubscribe(
    @CurrentUser() user: AuthUser,
    @Param('slug') slug: string,
  ): Promise<void> {
    return this.alerts.unsubscribe(user.id, slug.slice(0, 250));
  }
}
