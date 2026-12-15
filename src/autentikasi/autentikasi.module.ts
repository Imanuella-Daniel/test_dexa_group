import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AutentikasiService } from './autentikasi.service';
import { AutentikasiController } from './autentikasi.controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [PassportModule],
  controllers: [AutentikasiController],
  providers: [AutentikasiService, JwtStrategy],
})
export class AutentikasiModule {}
