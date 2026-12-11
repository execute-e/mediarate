import { MediaType } from '@/generated/prisma/enums';
import { ReactionsResponseDto } from '@/shared/dto/reactions-response.dto';
import { ApiProperty } from '@nestjs/swagger';

export class UserListOwnerDto {
  @ApiProperty() username: string;
  @ApiProperty() displayName: string;
  @ApiProperty({ type: String, nullable: true }) avatarUrl: string | null;
}

export class UserListResponseDto extends ReactionsResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) description: string | null;
  @ApiProperty() isPublic: boolean;
  @ApiProperty() itemsCount: number;
  @ApiProperty({ type: [String] }) previewImages: string[];
  @ApiProperty({ type: UserListOwnerDto }) user: UserListOwnerDto;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class UserListListResponseDto {
  @ApiProperty({ type: [UserListResponseDto] }) items: UserListResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}

export class MyUserListResponseDto extends UserListResponseDto {
  @ApiProperty() containsMedia: boolean;
}

// * not paginated: the number of lists per user is capped
export class MyUserListsResponseDto {
  @ApiProperty({ type: [MyUserListResponseDto] })
  items: MyUserListResponseDto[];
}

export class UserListItemMediaDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
  @ApiProperty({ enum: MediaType }) type: MediaType;
}

export class UserListItemResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() createdAt: Date;
  @ApiProperty({ type: UserListItemMediaDto }) media: UserListItemMediaDto;
}

export class UserListItemListResponseDto {
  @ApiProperty({ type: [UserListItemResponseDto] })
  items: UserListItemResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
  @ApiProperty() totalPages: number;
}
