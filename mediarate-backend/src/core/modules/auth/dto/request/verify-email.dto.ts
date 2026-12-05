import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class VerifyEmailDto {
  @ApiProperty({ description: 'The token from the link in the email' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  token: string;
}
