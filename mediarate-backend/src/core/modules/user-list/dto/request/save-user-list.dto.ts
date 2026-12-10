import { TrimToUndefined } from '@/shared/decorators/trim-to-undefined.decorator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  LIST_DESCRIPTION_MAX_LENGTH,
  LIST_NAME_MAX_LENGTH,
} from '../../const/user-list.const';

// * used both to create and to replace a list, so a missing description clears it
export class SaveUserListDto {
  @ApiProperty({ maxLength: LIST_NAME_MAX_LENGTH })
  @TrimToUndefined()
  @IsString()
  @MaxLength(LIST_NAME_MAX_LENGTH)
  name: string;

  @ApiPropertyOptional({ maxLength: LIST_DESCRIPTION_MAX_LENGTH })
  @TrimToUndefined()
  @IsOptional()
  @IsString()
  @MaxLength(LIST_DESCRIPTION_MAX_LENGTH)
  description?: string;

  @ApiProperty()
  @IsBoolean()
  isPublic: boolean;
}
