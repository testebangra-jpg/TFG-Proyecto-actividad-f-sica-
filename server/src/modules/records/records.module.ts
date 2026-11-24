import { Module } from '@nestjs/common';

import { ActivitiesModule } from '../activities/activities.module';
import { StudentsModule } from '../students/students.module';
import { RecordsController } from './records.controller';
import { RecordsService } from './records.service';

@Module({
  controllers: [RecordsController],
  imports: [ActivitiesModule, StudentsModule],
  providers: [RecordsService],
})
export class RecordsModule {}
