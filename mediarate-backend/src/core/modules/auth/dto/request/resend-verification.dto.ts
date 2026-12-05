import { IsUsername } from '@/shared/decorators/is-username.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class ResendVerificationDto {
  @ApiProperty()
  @IsUsername()
  username: string;
}
