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
import { OccupationsService } from './occupations.service';
import { CreateOccupationDto } from './dto/create-occupation.dto';
import { UpdateOccupationDto } from './dto/update-occupation.dto';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Occupations Management')
@ApiBearerAuth()
@Controller('v1/occupations')
@UseGuards(JwtAuthGuard)
export class OccupationsController {
  constructor(private readonly occupationsService: OccupationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new occupation (Admin only)' })
  @ApiResponse({ status: 201, description: 'Occupation created successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  create(@Request() req, @Body() createOccupationDto: CreateOccupationDto) {
    return this.occupationsService.create(createOccupationDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all occupations' })
  @ApiResponse({ status: 200, description: 'List of occupations' })
  findAll() {
    return this.occupationsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an occupation by ID' })
  @ApiResponse({ status: 200, description: 'Occupation details' })
  @ApiResponse({ status: 404, description: 'Occupation not found' })
  findOne(@Param('id') id: string) {
    return this.occupationsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an occupation by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Occupation updated successfully' })
  @ApiResponse({ status: 404, description: 'Occupation not found' })
  update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateOccupationDto: UpdateOccupationDto,
  ) {
    return this.occupationsService.update(id, updateOccupationDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an occupation by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Occupation deleted successfully' })
  @ApiResponse({ status: 404, description: 'Occupation not found' })
  remove(@Request() req, @Param('id') id: string) {
    return this.occupationsService.remove(id);
  }
}
