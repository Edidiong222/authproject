import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from 'src/user/user.service';
import { AuthDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: AuthDto) {
    const existing = await this.usersService.findByUsername(dto.username);
    if (existing) throw new BadRequestException('Username taken');

    // Hash password with bcrypt before saving
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create(dto.username, hashedPassword);

    return this.signToken(user.id, user.username);
  }

  async login(dto: AuthDto) {
    const user = await this.usersService.findByUsername(dto.username);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    // Compare raw password with stored hash
    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    return this.signToken(user.id, user.username);
  }

  private signToken(userId: number, username: string) {
    const payload = { sub: userId, username };
    return {
      // access_token: this.jwtService.sign(payload),
    };
  }
}