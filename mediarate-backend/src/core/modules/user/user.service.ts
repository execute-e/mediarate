import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from './user.respository';
import { CreateUserDto } from './dto/request/create-user.dto';
import { UserRole } from '@/generated/prisma/enums';
import { User } from '@/generated/prisma/client';
import { StorageService } from '../storage/storage.service';
import { StorageFolder, UploadedFile } from '../storage/types/storage.types';
import {
  USER_PRIVATE_PROFILE_SELECT,
  USER_PUBLIC_PROFILE_SELECT,
} from './const/user.const';
import { UpdateUserDto } from './dto/request/update-user.dto';
import { ACTIVE_USER } from '@/shared/lib/visibility';

@Injectable()
export class UserService {
  public constructor(
    private readonly userRepository: UserRepository,
    private readonly storageService: StorageService,
  ) {}

  public async create(dto: CreateUserDto) {
    return this.userRepository.create({
      ...dto,
      role: UserRole.USER,
      displayName: dto.username,
    });
  }

  public async markEmailVerified(id: string) {
    return this.userRepository.update(id, { emailVerifiedAt: new Date() });
  }

  public async updatePassword(id: string, passwordHash: string) {
    return this.userRepository.update(id, { password: passwordHash });
  }

  public async findOneById(id: string) {
    return this.userRepository.findById(id);
  }

  public async findOneByEmail(email: string) {
    return this.userRepository.findByEmail(email);
  }

  public async findOneByUsername(username: string) {
    return this.userRepository.findByUsername(username);
  }

  public async findAll() {
    // here can be added filters for admin page or something similar
    const users = await this.userRepository.findAll(
      USER_PRIVATE_PROFILE_SELECT,
    );

    return users.map((user) => this.withImageUrls(user));
  }

  public async updateProfile(userId: string, dto: UpdateUserDto) {
    const user = await this.userRepository.updateWithSelect(
      userId,
      dto,
      USER_PRIVATE_PROFILE_SELECT,
    );

    return this.withImageUrls(user);
  }

  public async updateUsername(id: string, newUsername: string) {
    return this.userRepository.update(id, { username: newUsername });
  }

  public async updateAvatar(userId: string, file: UploadedFile) {
    return this.updateImage(userId, file, 'avatars', 'avatarUrl');
  }

  public async updateBanner(userId: string, file: UploadedFile) {
    return this.updateImage(userId, file, 'banners', 'bannerUrl');
  }

  public async delete(id: string) {
    return this.userRepository.delete(id);
  }

  public async getUserProfile(username: string, viewerId?: string) {
    // * an unconfirmed signup has no public profile yet
    const user = await this.userRepository.findOneWithSelect(
      { username, emailVerifiedAt: { not: null } },
      {
        ...USER_PUBLIC_PROFILE_SELECT,
        bannedAt: true,
        _count: {
          select: {
            followers: { where: { follower: ACTIVE_USER } },
            following: { where: { following: ACTIVE_USER } },
          },
        },
        // * empty unless the viewer follows this user
        followers: {
          where: { followerId: viewerId ?? '' },
          select: { followerId: true },
        },
      },
    );

    if (!user) {
      throw new NotFoundException('User with this username does not exist');
    }

    const { _count, followers, bannedAt, ...profile } = user;

    // * nothing about a banned account is shown, only that it is blocked
    if (bannedAt) {
      return {
        id: null,
        username: profile.username,
        displayName: null,
        avatarUrl: null,
        bannerUrl: null,
        createdAt: null,
        rating: 0,
        followersCount: 0,
        followingCount: 0,
        isFollowedByMe: false,
        isBanned: true,
      };
    }

    return {
      ...this.withImageUrls(profile),
      followersCount: _count.followers,
      followingCount: _count.following,
      isFollowedByMe: followers.length > 0,
      isBanned: false,
    };
  }

  public async getUserProfileById(userId: string) {
    const user = await this.userRepository.findOneWithSelect(
      { id: userId },
      USER_PRIVATE_PROFILE_SELECT,
    );

    return user && this.withImageUrls(user);
  }

  // DB stores only filenames, client needs full urls
  public withAvatarUrl<T extends Pick<User, 'avatarUrl'>>(user: T): T {
    const { avatarUrl } = user;

    return {
      ...user,
      avatarUrl:
        avatarUrl && this.storageService.getPublicUrl(avatarUrl, 'avatars'),
    };
  }

  public withImageUrls<T extends Pick<User, 'avatarUrl' | 'bannerUrl'>>(
    user: T,
  ): T {
    const { bannerUrl } = user;

    return {
      ...this.withAvatarUrl(user),
      bannerUrl:
        bannerUrl && this.storageService.getPublicUrl(bannerUrl, 'banners'),
    };
  }

  private async updateImage(
    userId: string,
    file: UploadedFile,
    folder: StorageFolder,
    field: 'avatarUrl' | 'bannerUrl',
  ) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException(`User with ID: ${userId} not found`);
    }

    const previousFilename = user[field];
    const filename = await this.storageService.save(file, folder);

    await this.userRepository.update(userId, { [field]: filename });

    if (previousFilename) {
      await this.storageService.delete(previousFilename, folder);
    }

    return { [field]: this.storageService.getPublicUrl(filename, folder) };
  }
}
