import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { CreateDonationBody } from './donations.service';
import { DonationsService } from './donations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('donations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DonationsController {
  constructor(private donations: DonationsService) {}

  @Post()
  @Roles('BUSINESS')
  create(
    @Req() req: { user: { sub: number } },
    @Body() body: CreateDonationBody,
  ) {
    return this.donations.create(req.user.sub, body);
  }

    @Get('mine')
  @Roles('BUSINESS')
  findMine(@Req() req: { user: { sub: number } }) {
    return this.donations.findMine(req.user.sub);
  }
  @Get()
  @Roles('ADMIN')
  findAll() {
    return this.donations.findAll();
  }

  @Patch(':id/verify')
  @Roles('ADMIN')
  verify(@Param('id', ParseIntPipe) id: number) {
    return this.donations.verify(id);
  }

  @Patch(':id/reject')
  @Roles('ADMIN')
  reject(@Param('id', ParseIntPipe) id: number) {
    return this.donations.reject(id);
  }
}