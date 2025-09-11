import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('safari_scale_options')
export class SafariScaleOption {
  @ApiProperty({
    description: 'Unique identifier for the safari scale option',
    example: 1,
  })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({
    description: 'Unique animal identifier key',
    example: 'giraffe',
    uniqueItems: true,
  })
  @Column({ unique: true, length: 50 })
  animalId: string;

  @ApiProperty({
    description: 'Display name of the safari scale option',
    example: 'Giraffe Suffering: Distance',
  })
  @Column({ length: 255 })
  name: string;

  @ApiProperty({
    description: 'Description of the safari scale option',
    example: 'Setting unrealistic expectations without considering local resources. Expresses skepticism about the local team\'s skills and expertise.'
  })
  @Column('text')
  description: string;

  @ApiProperty({
    description: 'Management tips for this safari scale type',
    example: 'Humbly engage in confident discussions without surpassing the family\'s Ego.'
  })
  @Column('text')
  managementTips: string;

  @ApiProperty({
    description: 'Emoji icon for the animal',
    example: '🦒',
  })
  @Column({ length: 10 })
  icon: string;

  @ApiProperty({
    description: 'Whether this option is active/available for selection',
    default: true
  })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({
    description: 'Display order for sorting',
    default: 0,
  })
  @Column({ default: 0 })
  sortOrder: number;

  @ApiProperty({
    description: 'Timestamp when the record was created',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the record was last updated',
  })
  @UpdateDateColumn()
  updatedAt: Date;
}