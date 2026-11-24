import { Global, Module } from '@nestjs/common';

import { CalculationService } from './calculation.service';

@Global()
@Module({
  exports: [CalculationService],
  providers: [CalculationService],
})
export class CalculationModule {}
