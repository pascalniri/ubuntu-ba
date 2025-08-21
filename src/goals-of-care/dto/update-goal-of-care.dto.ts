import { PartialType } from '@nestjs/swagger';
import { CreateGoalOfCareDto } from './create-goal-of-care.dto';

export class UpdateGoalOfCareDto extends PartialType(CreateGoalOfCareDto) {}
