import { Global, Module } from '@nestjs/common';
import { BanRepository } from './ban.repository';
import { BanService } from './ban.service';

// * global: AuthGuard needs it in every module that has protected routes
@Global()
@Module({
  providers: [BanService, BanRepository],
  exports: [BanService],
})
export class BanModule {}
