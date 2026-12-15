import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { AutentikasiService } from './autentikasi.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';

@Controller('autentikasi')
export class AutentikasiController {
  constructor(private readonly autentikasiService: AutentikasiService) {}
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.autentikasiService.login(loginDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profil')
  getProfil(@Req() req: any) {
    return req.user;
  }
}
