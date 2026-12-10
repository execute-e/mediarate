import { MediaStatusType, MediaType } from '@/generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';

export class MediaStatusResponseDto {
  @ApiProperty() id: string;
  @ApiProperty({ enum: MediaStatusType }) status: MediaStatusType;
  @ApiProperty() mediaId: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

// * wrapped so "no status yet" is a normal 200 instead of an empty body or 404
export class MyMediaStatusResponseDto {
  @ApiProperty({ type: MediaStatusResponseDto, nullable: true })
  status: MediaStatusResponseDto | null;
}

export class MediaStatusMediaDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
  @ApiProperty({ enum: MediaType }) type: MediaType;
}

export class MediaStatusWithMediaResponseDto extends MediaStatusResponseDto {
  @ApiProperty({ type: MediaStatusMediaDto }) media: MediaStatusMediaDto;
}

export class MediaStatusWithMediaListResponseDto {
  @ApiProperty({ type: [MediaStatusWithMediaResponseDto] })
  items: MediaStatusWithMediaResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}
