import { Module } from '@nestjs/common';
import { UserListController } from './controllers/user-list.controller';
import { UserListRepository } from './user-list.repository';
import { UserListService } from './user-list.service';

@Module({
  controllers: [UserListController],
  providers: [UserListService, UserListRepository],
})
export class UserListModule {}
