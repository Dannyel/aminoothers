import { Module } from '@nestjs/common';
import { FilesModule } from '../files/files.module.js';
import {
  AdminCertificatesController,
  StoreCertificatesController,
} from './certificates.controller.js';
import { CertificatesService } from './certificates.service.js';

/** Certificados de análisis (COA) por lote y verificación pública de lotes. */
@Module({
  imports: [FilesModule],
  controllers: [AdminCertificatesController, StoreCertificatesController],
  providers: [CertificatesService],
})
export class CertificatesModule {}
