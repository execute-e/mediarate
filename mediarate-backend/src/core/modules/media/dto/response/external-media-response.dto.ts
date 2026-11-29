import { MediaPlatform, MediaType } from '@/generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';

export class ExternalMediaResponseDto {
  @ApiProperty() externalId: string;
  @ApiProperty({ enum: MediaType }) type: MediaType;
  @ApiProperty({ enum: MediaPlatform }) platform: MediaPlatform;
  @ApiProperty() title: string;
  @ApiProperty({ type: String, nullable: true }) description: string | null;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
  @ApiProperty({ type: Date, nullable: true }) releaseDate: Date | null;
  @ApiProperty({ type: Number, nullable: true }) externalRating: number | null;
}
