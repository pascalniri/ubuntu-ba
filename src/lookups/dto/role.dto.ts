import { ApiProperty } from '@nestjs/swagger';

export class RoleDto {
  @ApiProperty({ description: 'Unique identifier for the role' })
  id: number;

  @ApiProperty({ description: 'Name of the role' })
  name: string;

  @ApiProperty({ description: 'Description of the role' })
  description: string;
}
