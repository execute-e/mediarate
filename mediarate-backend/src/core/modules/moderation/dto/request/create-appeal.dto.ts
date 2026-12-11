import { IsUsername } from '@/shared/decorators/is-username.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import {
  APPEAL_TEXT_MAX_LENGTH,
  APPEAL_TEXT_MIN_LENGTH,
} from '../../const/moderation.const';

class AppealTextDto {
  @ApiProperty({
    minLength: APPEAL_TEXT_MIN_LENGTH,
    maxLength: APPEAL_TEXT_MAX_LENGTH,
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(APPEAL_TEXT_MIN_LENGTH)
  @MaxLength(APPEAL_TEXT_MAX_LENGTH)
  text: string;
}

export class CreateAppealDto extends AppealTextDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  sanctionId: string;
}

// * a banned user can't log in, so the credentials come with the appeal
export class CreateBanAppealDto extends AppealTextDto {
  @ApiProperty()
  @IsUsername()
  username: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password: string;
}
