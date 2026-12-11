import { ApiProperty } from '@nestjs/swagger';

export class ReactionsResponseDto {
  @ApiProperty() likeCount: number;
  @ApiProperty() favoriteCount: number;
  // * both are false for guests
  @ApiProperty() likedByMe: boolean;
  @ApiProperty() favoritedByMe: boolean;
}
