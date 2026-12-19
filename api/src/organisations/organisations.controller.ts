import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { OrganisationsService } from './organisations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('organisations')
export class OrganisationsController {
  constructor(private organisations: OrganisationsService) {}

  @Get()
  findAll() {
    return this.organisations.findAll();
  }

  @Patch(':id/verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  verify(@Param('id', ParseIntPipe) id: number) {
    return this.organisations.verify(id);
  }
}