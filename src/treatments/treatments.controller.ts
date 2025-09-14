import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { TreatmentsService } from './treatments.service';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('Treatments')
@Controller('v1/treatments')
export class TreatmentsController {
  constructor(private service: TreatmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create Treatment' })
  @ApiBody({ type: CreateTreatmentDto })
  create(@Body() dto: CreateTreatmentDto) {
    return this.service.create(dto);
  }

  @Post('batch')
  @ApiOperation({ summary: 'Batch create treatments (optional goal linkage)' })
  @ApiBody({
    schema: {
      properties: {
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/CreateTreatmentDto' },
        },
      },
      required: ['items'],
    },
  })
  batch(@Body() body: { items: CreateTreatmentDto[] }) {
    return this.service.batchCreate(body.items || []);
  }

  @Get()
  @ApiOperation({
    summary: 'List Treatments (optionally filtered by goalId - many-to-many)',
  })
  @ApiQuery({
    name: 'goalId',
    required: false,
    description: 'Return only treatments linked to this Goal of Care',
  })
  list(@Query('goalId') goalId?: string) {
    return this.service.findAll(goalId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Treatment' })
  @ApiParam({ name: 'id' })
  get(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update Treatment' })
  @ApiParam({ name: 'id' })
  update(@Param('id') id: string, @Body() dto: UpdateTreatmentDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete Treatment (soft)' })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
