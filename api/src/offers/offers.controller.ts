import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { OffersService } from './offers.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('offers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OffersController {
  constructor(private offers: OffersService) {}

  @Get()
  @Roles('ORGANISATION', 'ADMIN')
  findAll(
    @Req() req: { user: { sub: number; role: string } },
    @Query('organisationId') organisationId?: string,
  ) {
    return this.offers.findAll(
      req.user,
      organisationId ? Number(organisationId) : undefined,
    );
  }

  @Patch(':id/accept')
  @Roles('ORGANISATION')
  accept(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { sub: number } },
  ) {
    return this.offers.accept(id, req.user.sub);
  }

  @Patch(':id/decline')
  @Roles('ORGANISATION')
  decline(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { sub: number } },
  ) {
    return this.offers.decline(id, req.user.sub);
  }

  @Patch(':id/collect')
  @Roles('ORGANISATION')
  collect(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { sub: number } },
  ) {
    return this.offers.collect(id, req.user.sub);
  }
}