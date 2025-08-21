import { PartialType } from '@nestjs/mapped-types';
import { CreatePsychosocialSupportTypeDto } from './create-psychosocial-support-type.dto';

export class UpdatePsychosocialSupportTypeDto extends PartialType(
  CreatePsychosocialSupportTypeDto,
) {}
