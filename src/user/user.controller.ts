import { Controller, Get, Param, ParseIntPipe, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { UsersService } from './user.service';
// import { JwtAuthGuard } from '../auth/jwt-auth.guard';

// Protect all routes inside this controller with JwtAuthGuard
// @UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 1. Get the authenticated user's own profile
  // GET http://localhost:3000/users/me
  @Get('me')
  getProfile(@Request() req) {
    // req.user is automatically populated by JwtStrategy.validate()
    return req.user;
  }

  @Get()
  findAll() {
  return this.usersService.findAll();
}

  // 2. Fetch any user by their ID
  // GET http://localhost:3000/users/1
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const user = await this.usersService.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Omit sensitive data before returning
    const { password, ...result } = user;
    return result;
  }
}