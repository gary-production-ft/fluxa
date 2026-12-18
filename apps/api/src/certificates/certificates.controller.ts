import { Controller, Get, Param } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CertificatesService } from "./certificates.service";

@ApiTags("certificates")
@Controller("certificates")
export class CertificatesController {
  constructor(private certs: CertificatesService) {}

  @Get("verify/:code")
  verify(@Param("code") code: string) {
    return this.certs.verifyByCode(code);
  }
}
