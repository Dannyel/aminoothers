import { LotStatus } from '../../generated/prisma/enums.js';
import { publicLotStatus } from './public-lot-status.js';

describe('publicLotStatus', () => {
  const today = '2026-12-22';

  it('un lote disponible y sin vencer es vigente', () => {
    expect(publicLotStatus(LotStatus.AVAILABLE, '2027-06-01', today)).toBe(
      'VALID',
    );
    expect(publicLotStatus(LotStatus.AVAILABLE, today, today)).toBe('VALID');
    expect(publicLotStatus(LotStatus.AVAILABLE, null, today)).toBe('VALID');
  });

  it('vence el día siguiente a su fecha de vencimiento', () => {
    expect(publicLotStatus(LotStatus.AVAILABLE, '2026-12-21', today)).toBe(
      'EXPIRED',
    );
  });

  it('muestra el retiro del mercado aunque no haya vencido', () => {
    expect(publicLotStatus(LotStatus.RECALLED, '2027-06-01', today)).toBe(
      'RECALLED',
    );
  });

  it('no verifica lotes en cuarentena ni bloqueados', () => {
    expect(publicLotStatus(LotStatus.QUARANTINE, null, today)).toBeNull();
    expect(publicLotStatus(LotStatus.BLOCKED, null, today)).toBeNull();
  });
});
