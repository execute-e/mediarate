import { ApiProperty } from '@nestjs/swagger';

export class FollowUserDto {
  @ApiProperty() username: string;
  @ApiProperty() displayName: string;
  @ApiProperty({ type: String, nullable: true }) avatarUrl: string | null;
}

export class FollowUserListResponseDto {
  @ApiProperty({ type: [FollowUserDto] }) items: FollowUserDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}
