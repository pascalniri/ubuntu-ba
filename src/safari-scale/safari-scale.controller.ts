import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  HttpStatus,
  ParseBoolPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { SafariScaleService } from './safari-scale.service';
import {
  CreateSafariScaleOptionDto,
  UpdateSafariScaleOptionDto,
  SafariScaleOptionResponseDto,
  SafariScaleListResponseDto,
} from './dto/safari-scale.dto';

@ApiTags('Safari Scale Options')
@Controller('v1/safari-scale-options')
export class SafariScaleController {
  constructor(private readonly safariScaleService: SafariScaleService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new safari scale option',
    description:
      'Creates a new safari scale option with animal details and management tips',
  })
  @ApiBody({ type: CreateSafariScaleOptionDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Safari scale option created successfully',
    type: SafariScaleOptionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Safari scale option with this animal ID already exists',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  create(
    @Body() createSafariScaleOptionDto: CreateSafariScaleOptionDto,
  ): Promise<SafariScaleOptionResponseDto> {
    return this.safariScaleService.create(createSafariScaleOptionDto);
  }

  @Post('bulk')
  @ApiOperation({
    summary: 'Create multiple safari scale options',
    description: 'Creates multiple safari scale options in a single request',
  })
  @ApiBody({
    type: [CreateSafariScaleOptionDto],
    description: 'Array of safari scale options to create',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Safari scale options created successfully',
    type: SafariScaleListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description:
      'One or more safari scale options with provided animal IDs already exist',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data or duplicate animal IDs in request',
  })
  bulkCreate(
    @Body() createSafariScaleOptionDtos: CreateSafariScaleOptionDto[],
  ): Promise<SafariScaleListResponseDto> {
    return this.safariScaleService.bulkCreate(createSafariScaleOptionDtos);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all safari scale options',
    description:
      'Retrieves all safari scale options, with option to include inactive ones',
  })
  @ApiQuery({
    name: 'includeInactive',
    required: false,
    type: Boolean,
    description: 'Include inactive safari scale options in the response',
    example: false,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of safari scale options retrieved successfully',
    type: SafariScaleListResponseDto,
  })
  findAll(
    @Query('includeInactive', new ParseBoolPipe({ optional: true }))
    includeInactive?: boolean,
  ): Promise<SafariScaleListResponseDto> {
    return this.safariScaleService.findAll(includeInactive || false);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get safari scale option by ID',
    description: 'Retrieves a specific safari scale option by its database ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Database ID of the safari scale option',
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Safari scale option retrieved successfully',
    type: SafariScaleOptionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Safari scale option not found',
  })
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SafariScaleOptionResponseDto> {
    return this.safariScaleService.findOne(id);
  }

  @Get('animal/:animalId')
  @ApiOperation({
    summary: 'Get safari scale option by animal ID',
    description:
      'Retrieves a specific safari scale option by its animal identifier (e.g., "giraffe")',
  })
  @ApiParam({
    name: 'animalId',
    type: String,
    description: 'Animal identifier of the safari scale option',
    example: 'giraffe',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Safari scale option retrieved successfully',
    type: SafariScaleOptionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Safari scale option not found',
  })
  findByAnimalId(
    @Param('animalId') animalId: string,
  ): Promise<SafariScaleOptionResponseDto> {
    return this.safariScaleService.findByAnimalId(animalId);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update safari scale option',
    description: 'Updates an existing safari scale option by its database ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Database ID of the safari scale option',
    example: 1,
  })
  @ApiBody({ type: UpdateSafariScaleOptionDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Safari scale option updated successfully',
    type: SafariScaleOptionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Safari scale option not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Safari scale option with this animal ID already exists',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSafariScaleOptionDto: UpdateSafariScaleOptionDto,
  ): Promise<SafariScaleOptionResponseDto> {
    return this.safariScaleService.update(id, updateSafariScaleOptionDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete safari scale option',
    description: 'Permanently deletes a safari scale option by its database ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Database ID of the safari scale option',
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Safari scale option deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Safari scale option not found',
  })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.safariScaleService.remove(id);
  }

  @Patch(':id/deactivate')
  @ApiOperation({
    summary: 'Deactivate safari scale option',
    description: 'Soft deletes a safari scale option by marking it as inactive',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Database ID of the safari scale option',
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Safari scale option deactivated successfully',
    type: SafariScaleOptionResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Safari scale option not found',
  })
  deactivate(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SafariScaleOptionResponseDto> {
    return this.safariScaleService.softDelete(id);
  }
}
