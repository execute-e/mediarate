import { ApiProperty } from '@nestjs/swagger';

export class ReviewAuthorDto {
  @ApiProperty() username: string;
  @ApiProperty() displayName: string;
  @ApiProperty({ type: String, nullable: true }) avatarUrl: string | null;
}

export class ReviewResponseDto {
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
}
