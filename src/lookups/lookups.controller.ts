import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { LookupsService } from './lookups.service';
import { CountryDto } from './dto/country.dto';
import { RoleDto } from './dto/role.dto';
import { FacilityDto } from './dto/facility.dto';
import { ProvinceDto } from './dto/province.dto';
import { DistrictDto } from './dto/district.dto';
import { SectorDto } from './dto/sector.dto';
import { CellDto } from './dto/cell.dto';
import { VillageDto } from './dto/village.dto';
import { MedicinesService } from '../medicines/medicines.service';
import { DiagnosesService } from '../diagnoses/diagnoses.service';
import { TraditionalMedicinesService } from '../traditional-medicines/traditional-medicines.service';
import { SymptomsService } from '../symptoms/symptoms.service';
import { TerminalSymptomsService } from '../terminal-symptoms/terminal-symptoms.service';
import { DiagnosisStagesService } from '../diagnosis-stages/diagnosis-stages.service';
import { PainSeverityService } from '../pain-severity/pain-severity.service';
import { FrequenciesService } from '../frequencies/frequencies.service';
import { SupportProvidersService } from '../support-providers/support-providers.service';
import { PsychosocialSupportTypesService } from '../psychosocial-support-types/psychosocial-support-types.service';
import { TransportationModesService } from '../transportation-modes/transportation-modes.service';
import { OccupationsService } from '../occupations/occupations.service';
import { InterventionsService } from '../interventions/interventions.service';

@ApiTags('Lookups')
@Controller('v1/lookups')
export class LookupsController {
  constructor(
    private readonly lookupsService: LookupsService,
    private readonly medicinesService: MedicinesService,
    private readonly diagnosesService: DiagnosesService,
    private readonly traditionalMedicinesService: TraditionalMedicinesService,
    private readonly symptomsService: SymptomsService,
    private readonly terminalSymptomsService: TerminalSymptomsService,
    private readonly diagnosisStagesService: DiagnosisStagesService,
    private readonly painSeverityService: PainSeverityService,
    private readonly frequenciesService: FrequenciesService,
    private readonly supportProvidersService: SupportProvidersService,
    private readonly psychosocialSupportTypesService: PsychosocialSupportTypesService,
    private readonly transportationModesService: TransportationModesService,
    private readonly occupationsService: OccupationsService,
    private readonly interventionsService: InterventionsService,
  ) {}

  @Get('countries')
  @ApiOperation({ summary: 'Get list of all countries' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of countries with their details',
    type: [CountryDto],
  })
  getCountries(): CountryDto[] {
    return this.lookupsService.getCountries();
  }

  @Get('roles')
  @ApiOperation({ summary: 'Get list of all roles' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of roles with their descriptions',
    type: [RoleDto],
  })
  getRoles(): RoleDto[] {
    return this.lookupsService.getRoles();
  }

  @Get('facilities')
  @ApiOperation({ summary: 'Get list of all facilities' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of facilities with their details',
    type: [FacilityDto],
  })
  async getFacilities(): Promise<FacilityDto[]> {
    return this.lookupsService.getFacilities();
  }

  @Get('provinces')
  @ApiOperation({ summary: 'Get list of all provinces' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of provinces with their details',
    type: [ProvinceDto],
  })
  getProvinces(): ProvinceDto[] {
    return this.lookupsService.getProvinces();
  }

  @Get('districts')
  @ApiOperation({ summary: 'Get list of all districts' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of districts with their details',
    type: [DistrictDto],
  })
  getDistricts(): DistrictDto[] {
    return this.lookupsService.getDistricts();
  }

  @Get('districts/:province')
  @ApiOperation({ summary: 'Get list of all districts for a province' })
  @ApiResponse({
    status: 200,
    description:
      'Returns a list of districts for a province with their details',
    type: [DistrictDto],
  })
  getProvinceDistricts(@Param('province') province: string): DistrictDto[] {
    return this.lookupsService.getProvinceDistricts(province);
  }

  @Get('sectors')
  @ApiOperation({ summary: 'Get list of all sectors' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of sectors with their details',
    type: [SectorDto],
  })
  getSectors(): SectorDto[] {
    return this.lookupsService.getSectors();
  }

  @Get('sectors/:province/:district')
  @ApiOperation({ summary: 'Get list of all sectors for a district' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of sectors for a district with their details',
    type: [SectorDto],
  })
  getProvinceDistrictSectors(
    @Param('province') province: string,
    @Param('district') district: string,
  ): SectorDto[] {
    return this.lookupsService.getProvinceDistrictSectors(province, district);
  }

  @Get('cells')
  @ApiOperation({ summary: 'Get list of all cells' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of cells with their details',
    type: [CellDto],
  })
  getCells(): CellDto[] {
    return this.lookupsService.getCells();
  }

  @Get('cells/:province/:district/:sector')
  @ApiOperation({ summary: 'Get list of all cells for a sector' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of cells for a sector with their details',
    type: [CellDto],
  })
  getSectorCells(
    @Param('province') province: string,
    @Param('district') district: string,
    @Param('sector') sector: string,
  ): CellDto[] {
    return this.lookupsService.getSectorCells(province, district, sector);
  }

  @Get('villages')
  @ApiOperation({ summary: 'Get list of all villages' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of villages with their details',
    type: [VillageDto],
  })
  getVillages(): VillageDto[] {
    return this.lookupsService.getVillages();
  }

  @Get('villages/:province/:district/:sector/:cell')
  @ApiOperation({ summary: 'Get list of all villages for a cell' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of villages for a cell with their details',
    type: [VillageDto],
  })
  getCellVillages(
    @Param('province') province: string,
    @Param('district') district: string,
    @Param('sector') sector: string,
    @Param('cell') cell: string,
  ): VillageDto[] {
    return this.lookupsService.getCellVillages(
      province,
      district,
      sector,
      cell,
    );
  }

  @Get('medicines')
  @ApiOperation({ summary: 'Get list of all medicines' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of medicines with their details',
  })
  async getMedicines() {
    return this.medicinesService.findAll();
  }

  @Get('traditional-medicine-types')
  @ApiOperation({ summary: 'Get list of all traditional medicines' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of traditional medicines with their details',
  })
  getTraditionalMedicines() {
    return this.traditionalMedicinesService.findAll();
  }

  @Get('diagnoses')
  @ApiOperation({ summary: 'Get list of all diagnoses' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of diagnoses with their details',
  })
  getDiagnoses() {
    return this.diagnosesService.findAll();
  }

  @Get('symptoms')
  @ApiOperation({ summary: 'Get list of all symptoms' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of symptoms with their details',
  })
  getSymptoms() {
    return this.symptomsService.findAll();
  }

  @Get('terminal-symptoms')
  @ApiOperation({ summary: 'Get list of all terminal symptoms' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of terminal symptoms with their details',
  })
  getTerminalSymptoms() {
    return this.terminalSymptomsService.findAll();
  }

  @Get('diagnosis-stages')
  @ApiOperation({ summary: 'Get list of all diagnosis stages' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of diagnosis stages with their details',
  })
  getDiagnosisStages() {
    return this.diagnosisStagesService.findAll();
  }

  @Get('pain-severity')
  @ApiOperation({ summary: 'Get list of all pain severity levels' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of pain severity levels with their details',
  })
  getPainSeverity() {
    return this.painSeverityService.findAll();
  }

  @Get('frequencies')
  @ApiOperation({ summary: 'Get list of all frequencies' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of frequencies with their details',
  })
  getFrequencies() {
    return this.frequenciesService.findAll();
  }

  @Get('support-providers')
  @ApiOperation({ summary: 'Get list of all support providers' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of support providers with their details',
  })
  getSupportProviders() {
    return this.supportProvidersService.findAll();
  }

  @Get('psychosocial-support-types')
  @ApiOperation({ summary: 'Get list of all psychosocial support types' })
  @ApiResponse({
    status: 200,
    description:
      'Returns a list of psychosocial support types with their details',
  })
  getPsychosocialSupportTypes() {
    return this.psychosocialSupportTypesService.findAll();
  }

  @Get('transportation-modes')
  @ApiOperation({ summary: 'Get list of all transportation modes' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of transportation modes with their details',
  })
  getTransportationModes() {
    return this.transportationModesService.findAll();
  }

  @Get('occupations')
  @ApiOperation({ summary: 'Get list of all occupations' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of occupations with their details',
  })
  getOccupations() {
    return this.occupationsService.findAll();
  }

  @Get('interventions')
  @ApiOperation({ summary: 'Get list of all interventions' })
  @ApiResponse({
    status: 200,
    description: 'Returns a list of interventions with their details',
  })
  getInterventions() {
    return this.interventionsService.findAll();
  }
}
