import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsJSON,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreatePalliativeCareDto {
  @ApiProperty({
    description: 'Active treatments',
    type: 'array',
    example: [
      {
        intervention: 'Pain Management',
        start_date: '2024-01-01',
        goal: 'SymptomControl',
      },
    ],
  })
  @IsOptional()
  @IsJSON()
  active_treatments?: any;

  @ApiProperty({
    description: 'Symptom treatments',
    type: 'array',
    example: [
      {
        symptom_name: 'Pain',
        treatment_type: 'Drugs',
        drug: 'Paracetamol',
        dose: '500mg',
        non_pharmacological_intervention: '',
      },
    ],
  })
  @IsOptional()
  @IsJSON()
  symptom_treatments?: any;

  @ApiProperty({
    description: 'Non-pharmacological interventions',
    type: 'array',
    example: ['Physical Therapy', 'Counseling'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  non_pharmacological_interventions?: string[];

  @ApiProperty({
    description: 'Psychosocial supports',
    type: 'array',
    example: ['Peer Support', 'Family Therapy'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  psychosocial_supports?: string[];

  @ApiProperty({
    description: 'End of life care',
    type: 'object',
    additionalProperties: true,
    example: {
      status: 'Active',
      eol_decision_date: '2024-01-01',
      preferred_place: 'Home',
      bereavement_plan: 'Yes',
      next_followup_date: '2024-02-01',
      death_details: {
        cause_of_death: '',
        other_cause_specify: '',
        place_of_death: '',
      },
    },
  })
  @IsOptional()
  @IsJSON()
  end_of_life_care?: any;

  @ApiProperty({
    description: 'Traditional medicine',
    type: 'object',
    additionalProperties: true,
    example: {
      used: true,
      types: ['African Ginger (Zingiber officinale)'],
    },
  })
  @IsOptional()
  @IsJSON()
  traditional_medicine?: any;
}
