import { AppealStatus } from '@/generated/prisma/enums';
import { RedisCacheService } from '@/shared/cache/redis-cache.service';
import { isUniqueViolation } from '@/shared/utils/prisma-errors';
import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PASSWORD_CRYPT_SALT } from '../../auth/const/passwd';
import { BanService } from '../../ban/ban.service';
import { MEDIA_CACHE_VERSION_KEY } from '../../media/const/media.const';
import { NotificationRepository } from '../../notification/notification.repository';
import { NotificationService } from '../../notification/notification.service';
import { REALTIME_EVENTS } from '../../realtime/realtime.const';
import { RealtimeGateway } from '../../realtime/realtime.gateway';
import { UserService } from '../../user/user.service';
import {
  CreateAppealDto,
  CreateBanAppealDto,
} from '../dto/request/create-appeal.dto';
import { GetAppealsQuery } from '../dto/request/get-appeals.dto';
import { AppealRepository } from '../repositories/appeal.repository';
import { ReportRepository } from '../repositories/report.repository';
import { TargetRepository } from '../repositories/target.repository';

// * keeps the answer for an unknown username as slow as for a wrong password
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  'not-a-real-password',
  PASSWORD_CRYPT_SALT,
);

@Injectable()
export class AppealService {
  public constructor(
    private readonly appeals: AppealRepository,
    private readonly reports: ReportRepository,
    private readonly targets: TargetRepository,
    private readonly notificationRepository: NotificationRepository,
    private readonly notifications: NotificationService,
    private readonly bans: BanService,
    private readonly userService: UserService,
    private readonly realtime: RealtimeGateway,
    private readonly cache: RedisCacheService,
  ) {}

  public async create(userId: string, { sanctionId, text }: CreateAppealDto) {
    if (!(await this.appeals.findOwnSanction(sanctionId, userId))) {
      throw new NotFoundException('There is nothing to appeal');
    }

    return this.save(sanctionId, userId, text);
  }

  public async createForBan({ username, password, text }: CreateBanAppealDto) {
    const user = await this.userService.findOneByUsername(username);
    const isPasswordValid = await bcrypt.compare(
      password,
      user?.password ?? DUMMY_PASSWORD_HASH,
    );
    if (!user || !isPasswordValid) {
      throw new BadRequestException('Invalid username or password');
    }

    const sanction =
      user.bannedAt && (await this.bans.findActiveSanction(user.id));
    if (!sanction) {
      throw new BadRequestException('This account is not blocked');
    }

    return this.save(sanction.id, user.id, text);
  }

  public async getPage({ status, page, limit }: GetAppealsQuery) {
    const { items, total } = await this.appeals.getPage(status, page, limit);

    return {
      items: items.map(({ user, ...appeal }) => ({
        ...appeal,
        user: this.userService.withAvatarUrl(user),
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  public approve(id: string, adminId: string) {
    return this.resolve(id, adminId, 'APPROVED');
  }

  public reject(id: string, adminId: string) {
    return this.resolve(id, adminId, 'REJECTED');
  }

  // * approving undoes the sanction: the content comes back (or the ban is
  // * lifted) and so does the rating. reporters keep their reward
  private async resolve(
    id: string,
    adminId: string,
    status: Exclude<AppealStatus, 'PENDING'>,
  ) {
    const appeal = await this.appeals.findById(id);
    if (!appeal) throw new NotFoundException('Appeal not found');

    const { sanction, userId } = appeal;
    const target = {
      targetType: sanction.targetType,
      targetId: sanction.targetId,
    };
    const approved = status === 'APPROVED';

    const notification = await this.reports.transaction(async (tx) => {
      await this.targets.lock(tx, target, 'resolve');

      const { count } = await this.appeals.resolve(tx, id, status, adminId);
      if (count === 0) {
        throw new ConflictException('This appeal has already been resolved');
      }

      if (approved) {
        const revoked = await this.appeals.revokeSanction(tx, sanction.id);
        if (revoked.count > 0) {
          await this.targets.setBlocked(tx, target, null);
          await this.reports.addRating(tx, [userId], sanction.ratingPenalty);
        }
      }

      return this.notificationRepository.create(
        tx,
        userId,
        approved ? 'APPEAL_APPROVED' : 'APPEAL_REJECTED',
        {
          targetType: sanction.targetType,
          targetTitle: sanction.targetTitle,
          reason: sanction.reason,
          ratingDelta: approved ? sanction.ratingPenalty : 0,
          sanctionId: sanction.id,
          canAppeal: false,
        },
      );
    });

    if (approved) {
      if (sanction.targetType === 'USER') {
        await this.bans.remember(userId, false);
      }
      await this.cache.bumpVersion(MEDIA_CACHE_VERSION_KEY);
    }

    this.notifications.publish(notification);
    this.announce(id);
  }

  private async save(sanctionId: string, userId: string, text: string) {
    try {
      const appeal = await this.appeals.create(sanctionId, userId, text);
      this.announce(appeal.id);
      return appeal;
    } catch (e) {
      if (isUniqueViolation(e)) {
        throw new ConflictException({
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          code: 'ALREADY_APPEALED',
          message: 'You have already appealed this decision',
        });
      }
      throw e;
    }
  }

  private announce(appealId: string) {
    this.realtime.emitToAdmins(REALTIME_EVENTS.appealsChanged, { appealId });
  }
}
