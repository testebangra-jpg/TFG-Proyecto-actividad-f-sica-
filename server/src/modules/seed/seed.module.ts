import { Module } from '@nestjs/common';

import { SeedService } from './seed.service';

@Module({
  exports: [SeedService],
  providers: [SeedService],
})
export class SeedModule {}
