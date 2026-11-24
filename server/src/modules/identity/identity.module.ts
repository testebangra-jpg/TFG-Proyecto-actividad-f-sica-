import { Global, Module } from '@nestjs/common';

import { IdentityService } from './identity.service';

@Global()
@Module({
  exports: [IdentityService],
  providers: [IdentityService],
})
export class IdentityModule {}
