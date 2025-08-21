import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Request,
  UseGuards,
} from '@nestjs/common';
import { TransportationModesService } from './transportation-modes.service';
import { CreateTransportationModeDto } from './dto/create-transportation-mode.dto';
import { UpdateTransportationModeDto } from './dto/update-transportation-mode.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Transportation Modes Management')
@ApiBearerAuth()
@Controller('v1/transportation-modes')
@UseGuards(JwtAuthGuard)
export class TransportationModesController {
  constructor(
    private readonly transportationModesService: TransportationModesService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new transportation mode (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Transportation mode created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  create(
    @Request() req,
    @Body() createTransportationModeDto: CreateTransportationModeDto,
  ) {
    return this.transportationModesService.create(createTransportationModeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all transportation modes' })
  @ApiResponse({ status: 200, description: 'List of transportation modes' })
  findAll() {
    return this.transportationModesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a transportation mode by ID' })
  @ApiResponse({ status: 200, description: 'Transportation mode details' })
  @ApiResponse({ status: 404, description: 'Transportation mode not found' })
  findOne(@Param('id') id: string) {
    return this.transportationModesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a transportation mode by ID (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Transportation mode updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Transportation mode not found' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateTransportationModeDto: UpdateTransportationModeDto,
  ) {
    return this.transportationModesService.update(
      id,
      updateTransportationModeDto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a transportation mode by ID (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Transportation mode deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Transportation mode not found' })
  remove(@Request() req, @Param('id') id: string) {
    return this.transportationModesService.remove(id);
  }
}
