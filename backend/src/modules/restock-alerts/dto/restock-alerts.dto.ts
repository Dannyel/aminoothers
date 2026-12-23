import { ApiProperty } from '@nestjs/swagger';

export class RestockAlertProductDto {
  id: string;
  name: string;
  slug: string;
  @ApiProperty({ type: String, nullable: true })
  primaryImageFileId: string | null;
}

/** Alerta pendiente del cliente. */
export class RestockAlertDto {
  id: string;
  product: RestockAlertProductDto;
  createdAt: string;
}
