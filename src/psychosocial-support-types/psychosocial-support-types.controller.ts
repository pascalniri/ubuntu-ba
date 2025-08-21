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
import { PsychosocialSupportTypesService } from './psychosocial-support-types.service';
import { CreatePsychosocialSupportTypeDto } from './dto/create-psychosocial-support-type.dto';
import { UpdatePsychosocialSupportTypeDto } from './dto/update-psychosocial-support-type.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Psychosocial Support Types Management')
@ApiBearerAuth()
@Controller('v1/psychosocial-support-types')
@UseGuards(JwtAuthGuard)
export class PsychosocialSupportTypesController {
  constructor(
    private readonly psychosocialSupportTypesService: PsychosocialSupportTypesService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new psychosocial support type (Admin only)',
  })
  @ApiResponse({
    status: 201,
    description: 'Psychosocial support type created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  create(
    @Request() req,
    @Body() createPsychosocialSupportTypeDto: CreatePsychosocialSupportTypeDto,
  ) {
    return this.psychosocialSupportTypesService.create(
      createPsychosocialSupportTypeDto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all psychosocial support types' })
  @ApiResponse({
    status: 200,
    description: 'List of psychosocial support types',
  })
  findAll() {
    return this.psychosocialSupportTypesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a psychosocial support type by ID' })
  @ApiResponse({
    status: 200,
    description: 'Psychosocial support type details',
  })
  @ApiResponse({
    status: 404,
    description: 'Psychosocial support type not found',
  })
  findOne(@Param('id') id: string) {
    return this.psychosocialSupportTypesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a psychosocial support type by ID (Admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Psychosocial support type updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Psychosocial support type not found',
  })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updatePsychosocialSupportTypeDto: UpdatePsychosocialSupportTypeDto,
  ) {
    return this.psychosocialSupportTypesService.update(
      id,
      updatePsychosocialSupportTypeDto,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a psychosocial support type by ID (Admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Psychosocial support type deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Psychosocial support type not found',
  })
  remove(@Request() req, @Param('id') id: string) {
    return this.psychosocialSupportTypesService.remove(id);
  }
}
