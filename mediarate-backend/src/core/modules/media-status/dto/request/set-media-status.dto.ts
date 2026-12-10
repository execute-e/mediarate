import { MediaStatusType } from '@/generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export class SetMediaStatusDto {
  @ApiProperty({ enum: MediaStatusType })
  @IsEnum(MediaStatusType)
  status: MediaStatusType;
}
