import { PartialType } from '@nestjs/mapped-types';
import { CreateTransportationModeDto } from './create-transportation-mode.dto';

export class UpdateTransportationModeDto extends PartialType(
  CreateTransportationModeDto,
) {}
