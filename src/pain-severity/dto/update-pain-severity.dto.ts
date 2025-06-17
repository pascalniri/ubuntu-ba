import { PartialType } from '@nestjs/swagger';
import { CreatePainSeverityDto } from './create-pain-severity.dto';

export class UpdatePainSeverityDto extends PartialType(CreatePainSeverityDto) {} 