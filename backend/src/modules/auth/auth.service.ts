import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto, RefreshDto, RegisterDto } from './dto/auth.dto';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.users.findByEmailWithSecrets(dto.email);
    if (existing) throw new ConflictException('Энэ имэйл аль хэдийн бүртгэлтэй байна');
    const role = dto.role === Role.AGENT ? Role.AGENT : Role.USER;
    const user = await this.users.create({ ...dto, role });
    const tokens = await this.issueTokens(user.id, user.email, user.role);
    return { user, ...tokens };
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmailWithSecrets(dto.email);
    if (!user || !user.isActive) throw new UnauthorizedException('Имэйл эсвэл нууц үг буруу байна');
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Имэйл эсвэл нууц үг буруу байна');
    const tokens = await this.issueTokens(user._id.toString(), user.email, user.role);
    return { user: this.users.toSafe(user), ...tokens };
  }

  async refresh(dto: RefreshDto) {
    let payload: { sub: string; email: string; role: Role };
    try {
      payload = await this.jwt.verifyAsync(dto.refreshToken, {
        secret: this.config.get<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token хүчингүй');
    }
    const user = await this.users.findByIdWithRefresh(payload.sub);
    if (!user?.refreshTokenHash) throw new UnauthorizedException('Сессийн мэдээлэл олдсонгүй');
    const valid = await bcrypt.compare(dto.refreshToken, user.refreshTokenHash);
    if (!valid) throw new UnauthorizedException('Refresh token хүчингүй');
    return this.issueTokens(user._id.toString(), user.email, user.role);
  }

  async logout(userId: string) {
    await this.users.setRefreshTokenHash(userId, null);
    return { success: true };
  }

  private async issueTokens(sub: string, email: string, role: Role) {
    const accessToken = await this.jwt.signAsync(
      { sub, email, role },
      {
        secret: this.config.get<string>('jwt.accessSecret'),
        expiresIn: this.config.get<string>('jwt.accessExpires'),
      },
    );
    const refreshToken = await this.jwt.signAsync(
      { sub, email, role },
      {
        secret: this.config.get<string>('jwt.refreshSecret'),
        expiresIn: this.config.get<string>('jwt.refreshExpires'),
      },
    );
    const hash = await bcrypt.hash(refreshToken, 10);
    await this.users.setRefreshTokenHash(sub, hash);
    return { accessToken, refreshToken };
  }
}
