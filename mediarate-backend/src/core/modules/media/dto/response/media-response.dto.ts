import { MediaPlatform, MediaType } from '@/generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';

export class MediaResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty({ type: String, nullable: true }) description: string | null;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
  @ApiProperty({ type: Date, nullable: true }) releaseDate: Date | null;
  @ApiProperty({ enum: MediaType }) type: MediaType;
  @ApiProperty({ enum: MediaPlatform }) platform: MediaPlatform;
  @ApiProperty() externalId: string;
  @ApiProperty({ type: Number, nullable: true }) externalRating: number | null;
  @ApiProperty({ type: Number, nullable: true }) averageRating: number | null;
  @ApiProperty() ratingCount: number;
}
