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
import { VisitType } from '@prisma/client';

export interface VisitInfo {
  visit_type: VisitType;
  next_follow_up_date: Date;
  notes: string;
  visit_sequence_id: number;
}

export class CreatePalliativeCareDto {
  @ApiProperty({
    description: 'Safari Concept Scale (Family Suffering)',
    type: 'string',
    example: 'Hyena Suffering',
  })
  @IsOptional()
  @IsString()
  safari_concept_scale?: string;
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
      description: 'Patient uses herbs for pain relief',
      types: [
        { type: 'Herbs', name: 'African Ginger (Zingiber officinale)' },
        { type: 'Rituals', name: 'Incantation' },
        { type: 'Other', name: 'Other method' },
      ],
    },
  })
  @IsOptional()
  @IsJSON()
  traditional_medicine?: {
    used: boolean;
    description?: string;
    types?: Array<{ type: 'Herbs' | 'Rituals' | 'Other'; name: string }>;
  };

  @ApiProperty({ type: Object })
  visitInfo: VisitInfo;
}
