import { Controller, Get } from '@nestjs/common';
import { OrganisationsService } from './organisations.service';

@Controller('organisations')
export class OrganisationsController {
  constructor(private organisations: OrganisationsService) {}

  @Get()
  findAll() {
    return this.organisations.findAll();
  }
}