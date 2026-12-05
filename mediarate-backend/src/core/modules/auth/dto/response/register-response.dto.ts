import { ApiProperty } from '@nestjs/swagger';

export class RegisterResponse {
  @ApiProperty({ description: 'Where the confirmation link was sent' })
  email: string;
}
