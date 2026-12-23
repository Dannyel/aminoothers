import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';

const trim = Transform(({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value,
);

/** Pureza en porcentaje, con hasta 2 decimales ("99.25"); 0 < pureza ≤ 100. */
const PURITY = /^(?!0+(\.0+)?$)(100(\.0{1,2})?|\d{1,2}(\.\d{1,2})?)$/;
const IsPurity = () =>
  Matches(PURITY, {
    message:
      'La pureza debe ser un porcentaje entre 0 y 100 con hasta 2 decimales',
  });

/** Los campos multipart llegan como texto: "" significa "sin pureza". */
const emptyToUndefined = Transform(({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value,
);

// ─── Peticiones del personal ─────────────────────────────────────────────────

/** Campos del formulario multipart que acompañan al PDF. */
export class UploadCertificateDto {
  @trim
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  laboratory: string;

  @IsOptional()
  @emptyToUndefined
  @trim
  @IsPurity()
  purityPercent?: string;

  @IsDateString({ strict: true })
  analyzedAt: string;
}

export class UpdateCertificateDto {
  @IsOptional()
  @trim
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  laboratory?: string;

  /** null quita la pureza. */
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @trim
  @IsPurity()
  @ApiProperty({ type: String, nullable: true, required: false })
  purityPercent?: string | null;

  @IsOptional()
  @IsDateString({ strict: true })
  analyzedAt?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

// ─── Respuestas del personal ─────────────────────────────────────────────────

export class LotCertificateDto {
  id: string;
  lotId: string;
  laboratory: string;
  purityPercent: string | null;
  analyzedAt: string;
  isPublished: boolean;
  publishedAt: string | null;
  fileName: string;
  fileSizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

export class LotCertificateStateDto {
  @ApiProperty({ type: LotCertificateDto, nullable: true })
  certificate: LotCertificateDto | null;
}

// ─── Tienda ──────────────────────────────────────────────────────────────────

export const PUBLIC_LOT_STATUSES = ['VALID', 'EXPIRED', 'RECALLED'] as const;
export type PublicLotStatus = (typeof PUBLIC_LOT_STATUSES)[number];

export class LotVerificationQueryDto {
  @trim
  @Matches(/^[A-Za-z0-9./_-]{1,50}$/, {
    message: 'Ingrese un número de lote válido (letras, números y . / _ -)',
  })
  lot: string;
}

/** Certificado publicado, sin datos internos. */
export class PublicCertificateDto {
  id: string;
  lotNumber: string;
  laboratory: string;
  purityPercent: string | null;
  analyzedAt: string;
  expirationDate: string | null;
}

export class VerifiedProductRefDto {
  name: string;
  /** Null si el producto ya no se muestra en la tienda. */
  @ApiProperty({ type: String, nullable: true })
  slug: string | null;
}

export class VerifiedLotDto {
  product: VerifiedProductRefDto;
  lotNumber: string;
  manufacturingDate: string | null;
  expirationDate: string | null;
  @ApiProperty({ enum: PUBLIC_LOT_STATUSES, enumName: 'PublicLotStatus' })
  status: PublicLotStatus;
  @ApiProperty({ type: PublicCertificateDto, nullable: true })
  certificate: PublicCertificateDto | null;
}

export class LotVerificationDto {
  /** Lotes con ese número (puede repetirse entre productos distintos). */
  @ApiProperty({ type: [VerifiedLotDto] })
  matches: VerifiedLotDto[];
}
