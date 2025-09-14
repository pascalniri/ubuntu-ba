import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { TransfersService } from './transfers.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateTransferDto } from './dto/create-transfer.dto';

@Controller('v1/transfers')
@UseGuards(JwtAuthGuard)
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Post(':patientId/request')
  request(
    @Param('patientId') patientId: string,
    @Body() payload: CreateTransferDto,
    @Request() req: any,
  ) {
    return this.transfersService.requestTransfer(req.user, patientId, payload);
  }

  @Get('incoming')
  listIncoming(
    @Query('includeStatuses') includeStatuses: string,
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('name') name: string,
    @Request() req: any,
  ) {
    const statuses = includeStatuses ? includeStatuses.split(',') : undefined;
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    return this.transfersService.listIncoming(
      req.user,
      statuses,
      pageNum,
      limitNum,
      from,
      to,
      name,
    );
  }

  @Get('outgoing')
  listOutgoing(
    @Query('includeStatuses') includeStatuses: string,
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('name') name: string,
    @Request() req: any,
  ) {
    const statuses = includeStatuses ? includeStatuses.split(',') : undefined;
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    return this.transfersService.listOutgoing(
      req.user,
      statuses,
      pageNum,
      limitNum,
      from,
      to,
      name,
    );
  }

  @Post(':transferId/accept')
  accept(@Param('transferId') transferId: string, @Request() req: any) {
    return this.transfersService.accept(req.user, transferId);
  }

  @Post(':transferId/admit')
  admit(@Param('transferId') transferId: string, @Request() req: any) {
    return this.transfersService.admit(req.user, transferId);
  }

  @Post(':transferId/decline')
  decline(
    @Param('transferId') transferId: string,
    @Body() body: any,
    @Request() req: any,
  ) {
    return this.transfersService.decline(req.user, transferId, body?.reason);
  }

  @Post(':transferId/cancel')
  cancel(
    @Param('transferId') transferId: string,
    @Body() body: any,
    @Request() req: any,
  ) {
    return this.transfersService.cancel(req.user, transferId, body?.reason);
  }

  @Post(':transferId/activate-here')
  activateHere(@Param('transferId') transferId: string, @Request() req: any) {
    // Backward compatibility: route legacy activate to destination-only admit
    return this.transfersService.admit(req.user, transferId);
  }
}
