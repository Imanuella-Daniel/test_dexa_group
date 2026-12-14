import { IsOptional, IsString } from 'class-validator';

export class CreateAbsensiDto {
    @IsOptional()
    @IsString()
    catatan?: string;
}