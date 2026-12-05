import { IsEmailTransform } from '@/shared/decorators/is-email-transform.decorator';
import { IsNotDisposableEmail } from '@/shared/decorators/is-not-disposable-email.decorator';
import { IsUsername } from '@/shared/decorators/is-username.decorator';
import { ApiProperty } from '@nestjs/swagger';
import { IsStrongPassword } from 'class-validator';
export class CreateUserDto {
  @ApiProperty()
  @IsUsername()
  username: string;

  @ApiProperty()
  @IsStrongPassword()
  password: string;

  @ApiProperty()
  @IsEmailTransform()
  @IsNotDisposableEmail()
  email: string;
}
