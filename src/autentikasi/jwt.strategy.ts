import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET')!,
    });
  }

  async validate(payload: {
    sub?: number;
    id_karyawan?: number;
    peran: string;
  }) {
    const idKaryawan = payload.id_karyawan ?? payload.sub;
    return {
      id: idKaryawan,
      id_karyawan: idKaryawan,
      peran: payload.peran,
    };
  }
}
