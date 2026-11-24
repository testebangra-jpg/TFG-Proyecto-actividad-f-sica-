import { Module } from '@nestjs/common';

import { ActivitiesController } from './activities.controller';
import { ActivitiesService } from './activities.service';

@Module({
  controllers: [ActivitiesController],
  exports: [ActivitiesService],
  providers: [ActivitiesService],
})
export class ActivitiesModule {}
