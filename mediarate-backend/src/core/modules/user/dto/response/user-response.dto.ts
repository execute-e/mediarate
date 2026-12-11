import { UserRole } from '@/generated/prisma/enums';
import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() email: string;
  @ApiProperty() username: string;
  @ApiProperty() displayName: string;
  @ApiProperty({ enum: UserRole }) role: UserRole;
  @ApiProperty() avatarUrl?: string;
  @ApiProperty() bannerUrl?: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class UserProfileResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() username: string;
  @ApiProperty({ type: String, nullable: true }) avatarUrl: string | null;
  @ApiProperty({ type: String, nullable: true }) bannerUrl: string | null;
  @ApiProperty() displayName: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ description: 'Reputation, may be negative' }) rating: number;
}

// * a banned account keeps only its username: everything else is null or 0
export class UserPublicProfileResponseDto {
  @ApiProperty({ type: String, nullable: true }) id: string | null;
  @ApiProperty() username: string;
  @ApiProperty({ type: String, nullable: true }) displayName: string | null;
  @ApiProperty({ type: String, nullable: true }) avatarUrl: string | null;
  @ApiProperty({ type: String, nullable: true }) bannerUrl: string | null;
  @ApiProperty({ type: Date, nullable: true }) createdAt: Date | null;
  @ApiProperty({ description: 'Reputation, may be negative' }) rating: number;
  @ApiProperty() followersCount: number;
  @ApiProperty() followingCount: number;
  // * false for guests
  @ApiProperty() isFollowedByMe: boolean;
  @ApiProperty() isBanned: boolean;
}

export class UserPrivateProfileResponseDto extends UserProfileResponseDto {
  @ApiProperty() email: string;
  @ApiProperty({ enum: UserRole }) role: UserRole;
}
