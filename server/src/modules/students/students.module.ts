import { Module } from '@nestjs/common';

import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';

@Module({
  controllers: [StudentsController],
  exports: [StudentsService],
  providers: [StudentsService],
})
export class StudentsModule {}
