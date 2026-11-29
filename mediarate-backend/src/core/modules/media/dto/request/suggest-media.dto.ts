import { MediaPlatform, MediaType } from '@/generated/prisma/enums';
import { ToUpperCase } from '@/shared/decorators/to-upper-case.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, Matches } from 'class-validator';

export class SuggestMediaDto {
  @ApiProperty()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'number' ? value.toString() : value,
  )
  @IsString()
  @IsNotEmpty()
  // ! goes straight into the provider's url, so only plain numeric ids are allowed
  // TODO: move to per-platform validation if a provider with non-numeric ids appears
  @Matches(/^\d+$/, { message: 'externalId must be a numeric id' })
  externalId: string;

  @ApiProperty({ enum: MediaPlatform })
  @ToUpperCase()
  @IsEnum(MediaPlatform)
  platform: MediaPlatform;

  @ApiProperty({ enum: MediaType })
  @ToUpperCase()
  @IsEnum(MediaType)
  type: MediaType;
}
