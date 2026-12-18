import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { OffersService } from './offers.service';

@Controller('offers')
export class OffersController {
  constructor(private offers: OffersService) {}

  @Get()
  findAll(@Query('organisationId') organisationId?: string) {
    return this.offers.findAll(organisationId ? Number(organisationId) : undefined);
  }

  @Patch(':id/accept')
  accept(@Param('id', ParseIntPipe) id: number) {
    return this.offers.accept(id);
  }

  @Patch(':id/decline')
  decline(@Param('id', ParseIntPipe) id: number) {
    return this.offers.decline(id);
  }

  @Patch(':id/collect')
  collect(@Param('id', ParseIntPipe) id: number) {
    return this.offers.collect(id);
  }
}