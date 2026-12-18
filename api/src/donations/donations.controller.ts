import { Body, Controller, Get, Post } from '@nestjs/common';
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
}