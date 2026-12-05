import { IsEmailTransform } from '@/shared/decorators/is-email-transform.decorator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty()
  @IsEmailTransform()
  email: string;
}
