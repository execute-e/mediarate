import { MediaType } from '@/generated/prisma/enums';
import { ReactionsResponseDto } from '@/shared/dto/reactions-response.dto';
import { ApiProperty } from '@nestjs/swagger';

export class ReviewAuthorDto {
  @ApiProperty() username: string;
  @ApiProperty() displayName: string;
  @ApiProperty({ type: String, nullable: true }) avatarUrl: string | null;
}

export class ReviewResponseDto extends ReactionsResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() rating: number;
  @ApiProperty({ type: String, nullable: true }) title: string | null;
  @ApiProperty({ type: String, nullable: true }) content: string | null;
  @ApiProperty() mediaId: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiProperty({ type: ReviewAuthorDto }) user: ReviewAuthorDto;
}

export class ReviewListResponseDto {
  @ApiProperty({ type: [ReviewResponseDto] }) items: ReviewResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}

// * wrapped so "no review yet" is a normal 200 instead of an empty body or 404
export class MyReviewResponseDto {
  @ApiProperty({ type: ReviewResponseDto, nullable: true })
  review: ReviewResponseDto | null;
  @ApiProperty({
    description:
      'Moderators have hidden your review: it can not be edited or recreated',
  })
  isBlocked: boolean;
}

export class ReviewMediaDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
  @ApiProperty({ enum: MediaType }) type: MediaType;
}

export class ReviewWithMediaResponseDto extends ReviewResponseDto {
  @ApiProperty({ type: ReviewMediaDto }) media: ReviewMediaDto;
}

export class ReviewWithMediaListResponseDto {
  @ApiProperty({ type: [ReviewWithMediaResponseDto] })
  items: ReviewWithMediaResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}
