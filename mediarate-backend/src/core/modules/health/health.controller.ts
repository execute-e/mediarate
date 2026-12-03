import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';

// * tells docker that the app is up. doesn't check the database on purpose:
// * restarting the app wouldn't fix a broken database
@ApiTags('health')
@SkipThrottle()
@Controller('health')
export class HealthController {
  @Get()
  public check() {
    return { status: 'ok' };
  }
}
