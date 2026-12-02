import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MyJwtService } from './my-jwt.service';

@Global()
@Module({
  // * no default secret / expiresIn: MyJwtService always passes them explicitly
  imports: [JwtModule.register({})],
  providers: [MyJwtService],
  exports: [MyJwtService],
})
export class MyJwtModule {}
