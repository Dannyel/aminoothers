/** Número visible del pedido: PED-000123. */
export function orderLabel(number: number): string {
  return `PED-${String(number).padStart(6, '0')}`;
}

/** Motivo que se guarda cuando el cliente cancela sin indicar uno. */
export const CUSTOMER_CANCEL_NOTE = 'Cancelado por el cliente';
