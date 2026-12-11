import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import { Injectable } from '@nestjs/common';
import { ACTIVE_USER } from '@/shared/lib/visibility';

const FOLLOW_USER_SELECT = {
  username: true,
  displayName: true,
  avatarUrl: true,
} as const satisfies Prisma.UserSelect;

@Injectable()
export class FollowRepository {
  public constructor(private readonly prisma: PrismaService) {}

  // * an unconfirmed signup has no public profile, so it can't be followed.
  // * neither can a banned account
  public findUser(username: string) {
    return this.prisma.user.findUnique({
      where: { ...ACTIVE_USER, username, emailVerifiedAt: { not: null } },
      select: { id: true },
    });
  }

  // * skipDuplicates: repeating the request changes nothing
  public follow(followerId: string, followingId: string) {
    return this.prisma.follow.createMany({
      data: { followerId, followingId },
      skipDuplicates: true,
    });
  }

  public unfollow(followerId: string, followingId: string) {
    return this.prisma.follow.deleteMany({
      where: { followerId, followingId },
    });
  }

  public async getFollowers(userId: string, page: number, limit: number) {
    const where: Prisma.FollowWhereInput = {
      followingId: userId,
      follower: ACTIVE_USER,
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.follow.findMany({
        where,
        select: { follower: { select: FOLLOW_USER_SELECT } },
        orderBy: [{ createdAt: 'desc' }, { followerId: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.follow.count({ where }),
    ]);

    return { items: rows.map(({ follower }) => follower), total };
  }

  public async getFollowing(userId: string, page: number, limit: number) {
    const where: Prisma.FollowWhereInput = {
      followerId: userId,
      following: ACTIVE_USER,
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.follow.findMany({
        where,
        select: { following: { select: FOLLOW_USER_SELECT } },
        orderBy: [{ createdAt: 'desc' }, { followingId: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.follow.count({ where }),
    ]);

    return { items: rows.map(({ following }) => following), total };
  }
}
