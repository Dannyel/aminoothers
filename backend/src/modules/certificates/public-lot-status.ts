import { LotStatus } from '../../generated/prisma/enums.js';
import type { PublicLotStatus } from './dto/certificates.dto.js';

/**
 * Estado que la tienda muestra al verificar un lote. Los lotes en cuarentena
 * o bloqueados no se verifican (null): su motivo es interno. Un lote retirado
 * del mercado sí se muestra, para que el cliente sepa que no debe usarlo.
 * Vencido = fecha de vencimiento anterior a hoy, igual que en el inventario.
 */
export function publicLotStatus(
  status: LotStatus,
  expirationDate: string | null,
  today: string,
): PublicLotStatus | null {
  switch (status) {
    case LotStatus.RECALLED:
      return 'RECALLED';
    case LotStatus.AVAILABLE:
      return expirationDate !== null && expirationDate < today
        ? 'EXPIRED'
        : 'VALID';
    default:
      return null;
  }
}
