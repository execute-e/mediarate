import { isForeignKeyViolation } from '@/shared/utils/prisma-errors';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { GetFollowsQuery } from './dto/request/get-follows.dto';
import { FollowRepository } from './follow.repository';

@Injectable()
export class FollowService {
  public constructor(
    private readonly repository: FollowRepository,
    private readonly userService: UserService,
  ) {}

  public async follow(followerId: string, username: string) {
    const { id } = await this.getUser(username);
    if (id === followerId) {
      throw new BadRequestException("You can't follow yourself");
    }

    try {
      await this.repository.follow(followerId, id);
    } catch (e) {
      // * deleted between the check and the insert
      if (isForeignKeyViolation(e)) {
        throw new NotFoundException('User with this username does not exist');
      }
      throw e;
    }
  }

  public async unfollow(followerId: string, username: string) {
    const { id } = await this.getUser(username);
    await this.repository.unfollow(followerId, id);
  }

  public async getFollowers(username: string, query: GetFollowsQuery) {
    const { id } = await this.getUser(username);
    const result = await this.repository.getFollowers(
      id,
      query.page,
      query.limit,
    );

    return this.toPage(result, query);
  }

  public async getFollowing(username: string, query: GetFollowsQuery) {
    const { id } = await this.getUser(username);
    const result = await this.repository.getFollowing(
      id,
      query.page,
      query.limit,
    );

    return this.toPage(result, query);
  }

  private async getUser(username: string) {
    const user = await this.repository.findUser(username);
    if (!user) {
      throw new NotFoundException('User with this username does not exist');
    }

    return user;
  }

  private toPage<T extends { avatarUrl: string | null }>(
    { items, total }: { items: T[]; total: number },
    { page, limit }: GetFollowsQuery,
  ) {
    return {
      items: items.map((user) => this.userService.withAvatarUrl(user)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}
