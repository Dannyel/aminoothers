import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UploadedFile,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import type { ReadStream } from 'node:fs';
import type { AuthUser } from '../../common/auth/auth-user.js';
import {
  AuthRateLimit,
  CurrentUser,
  Public,
  RequirePermissions,
  StaffOnly,
} from '../../common/decorators/auth.decorators.js';
import { DocumentUpload } from '../files/document-upload.js';
import type { UploadedContent } from '../files/files.service.js';
import { PERMISSIONS } from '../roles/permissions.catalog.js';
import { CertificatesService } from './certificates.service.js';
import {
  LotCertificateDto,
  LotCertificateStateDto,
  LotVerificationDto,
  LotVerificationQueryDto,
  PublicCertificateDto,
  UpdateCertificateDto,
  UploadCertificateDto,
} from './dto/certificates.dto.js';

function sendPdf(
  res: Response,
  file: { sizeBytes: number },
  stream: ReadStream,
  cache: string,
): StreamableFile {
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Length': String(file.sizeBytes),
    'Cache-Control': cache,
    'Content-Disposition': 'inline',
    'X-Content-Type-Options': 'nosniff',
  });
  return new StreamableFile(stream);
}

@ApiTags('Admin · Certificados de análisis')
@StaffOnly()
@Controller('admin/inventory/lots/:id/certificate')
export class AdminCertificatesController {
  constructor(private readonly certificates: CertificatesService) {}

  @RequirePermissions(PERMISSIONS.INVENTORY_READ)
  @Get()
  get(@Param('id', ParseUUIDPipe) id: string): Promise<LotCertificateStateDto> {
    return this.certificates.getForLot(id);
  }

  /** Sube o reemplaza el PDF del certificado; queda sin publicar. */
  @RequirePermissions(PERMISSIONS.INVENTORY_CERTIFICATES)
  @DocumentUpload({
    laboratory: { type: 'string' },
    purityPercent: { type: 'string', description: 'Opcional, 0–100' },
    analyzedAt: { type: 'string', format: 'date' },
  })
  @Post()
  upload(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UploadCertificateDto,
    @UploadedFile() file?: UploadedContent,
  ): Promise<LotCertificateDto> {
    return this.certificates.upload(actor.id, id, file, dto);
  }

  /** Edita los datos o publica / retira el certificado de la tienda. */
  @RequirePermissions(PERMISSIONS.INVENTORY_CERTIFICATES)
  @Patch()
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCertificateDto,
  ): Promise<LotCertificateDto> {
    return this.certificates.update(id, dto);
  }

  @RequirePermissions(PERMISSIONS.INVENTORY_CERTIFICATES)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete()
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.certificates.remove(id);
  }

  @RequirePermissions(PERMISSIONS.INVENTORY_READ)
  @Get('file')
  @ApiOkResponse({ description: 'PDF del certificado' })
  async file(
    @Param('id', ParseUUIDPipe) id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { file, stream } = await this.certificates.openForStaff(id);
    return sendPdf(res, file, stream, 'private, no-store');
  }
}

@ApiTags('Tienda · Certificados de análisis')
@Public()
@Controller('store')
export class StoreCertificatesController {
  constructor(private readonly certificates: CertificatesService) {}

  /**
   * Verificación de un lote por su número impreso en la etiqueta. Usa el
   * límite estricto por IP para que no se puedan recorrer los lotes.
   */
  @AuthRateLimit()
  @Get('lot-verification')
  verify(@Query() query: LotVerificationQueryDto): Promise<LotVerificationDto> {
    return this.certificates.verify(query.lot);
  }

  @Get('products/:slug/certificates')
  @ApiOkResponse({ type: [PublicCertificateDto] })
  forProduct(@Param('slug') slug: string): Promise<PublicCertificateDto[]> {
    return this.certificates.forProduct(slug.slice(0, 250));
  }

  @Get('certificates/:id/file')
  @ApiOkResponse({ description: 'PDF del certificado publicado' })
  async file(
    @Param('id', ParseUUIDPipe) id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { file, stream } = await this.certificates.openPublic(id);
    // Caché corta: si se retira el certificado, deja de servirse pronto.
    return sendPdf(res, file, stream, 'public, max-age=300');
  }
}
