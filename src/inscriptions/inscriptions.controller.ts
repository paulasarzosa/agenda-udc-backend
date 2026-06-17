import { Controller, Post, Delete, Get, Param, UseGuards, Request } from '@nestjs/common';
import { InscriptionsService } from './inscriptions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('inscriptions')
@UseGuards(JwtAuthGuard)
export class InscriptionsController {
  constructor(private readonly inscriptionsService: InscriptionsService) {}

  @Post(':eventId')
  inscribe(@Request() req, @Param('eventId') eventId: string) {
    return this.inscriptionsService.inscribe(req.user.id, eventId);
  }

  @Delete(':eventId')
  cancel(@Request() req, @Param('eventId') eventId: string) {
    return this.inscriptionsService.cancel(req.user.id, eventId);
  }

  @Get('my')
  myInscriptions(@Request() req) {
    return this.inscriptionsService.findByUser(req.user.id);
  }

  @Get('my/history')
  @UseGuards(JwtAuthGuard)
  myHistory(@Request() req) {
  return this.inscriptionsService.findHistoryByUser(req.user.id);
}
}
