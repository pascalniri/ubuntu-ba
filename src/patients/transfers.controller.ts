import { Body, Controller, Get, Param, Post, Req, UseGuards, Query } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreateTransferDto } from './dto/create-transfer.dto';
import { UpdateTransferStatusDto } from './dto/update-transfer-status.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Transfers')
@ApiBearerAuth()
@Controller('v1/transfers')
@UseGuards(JwtAuthGuard)
export class TransfersController {
  constructor(private readonly patientsService: PatientsService) {}

  @ApiOperation({ summary: 'Request a transfer for a patient (origin facility)' })
  @Post(':patientId/request')
  requestTransfer(@Param('patientId') patientId: string, @Body() dto: CreateTransferDto, @Req() req: any) {
    return this.patientsService.requestTransfer(patientId, dto, req.user);
  }

  @ApiOperation({ summary: 'List incoming transfer requests (destination facility inbox)' })
  @Get('incoming')
  incoming(@Req() req: any, @Query('includeStatuses') includeStatuses?: string) {
    return this.patientsService.listIncomingTransfers(req.user, includeStatuses);
  }

  @ApiOperation({ summary: 'List outgoing transfer requests (origin facility outbox)' })
  @Get('outgoing')
  outgoing(@Req() req: any) {
    return this.patientsService.listOutgoingTransfers(req.user);
  }

  @ApiOperation({ summary: 'Accept and activate a transfer (destination facility)' })
  @Post(':transferId/accept')
  accept(@Param('transferId') transferId: string, @Req() req: any) {
    return this.patientsService.acceptTransfer(transferId, req.user);
  }

  @ApiOperation({ summary: 'Decline a transfer (destination facility)' })
  @Post(':transferId/decline')
  decline(@Param('transferId') transferId: string, @Body() dto: UpdateTransferStatusDto, @Req() req: any) {
    return this.patientsService.declineTransfer(transferId, dto, req.user);
  }

  @ApiOperation({ summary: 'Cancel a transfer (origin facility before decision)' })
  @Post(':transferId/cancel')
  cancel(@Param('transferId') transferId: string, @Body() dto: UpdateTransferStatusDto, @Req() req: any) {
    return this.patientsService.cancelTransfer(transferId, dto, req.user);
  }

  @ApiOperation({ summary: 'Activate patient at your facility (origin can reactivate on return)' })
  @Post(':transferId/activate-here')
  activateHere(@Param('transferId') transferId: string, @Req() req: any) {
    return this.patientsService.activatePatientHere(transferId, req.user);
  }
}
