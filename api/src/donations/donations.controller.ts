import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import type { CreateDonationBody } from './donations.service';
import { DonationsService } from './donations.service';

@Controller('donations')
export class DonationsController {
  constructor(private donations: DonationsService) {}

  @Post()
  create(@Body() body: CreateDonationBody) {
    return this.donations.create(body);
  }

  @Get()
  findAll() {
    return this.donations.findAll();
  }

  @Patch(':id/verify')
  verify(@Param('id', ParseIntPipe) id: number) {
    return this.donations.verify(id);
  }

  @Patch(':id/reject')
  reject(@Param('id', ParseIntPipe) id: number) {
    return this.donations.reject(id);
  }
}