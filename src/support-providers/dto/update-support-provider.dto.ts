import { PartialType } from '@nestjs/mapped-types';
import { CreateSupportProviderDto } from './create-support-provider.dto';

export class UpdateSupportProviderDto extends PartialType(
  CreateSupportProviderDto,
) {}
