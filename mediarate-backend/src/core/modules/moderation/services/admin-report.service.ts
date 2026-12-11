import { ReportTargetType } from '@/generated/prisma/enums';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserService } from '../../user/user.service';
import { GetAdminReportsQuery } from '../dto/request/get-admin-reports.dto';
import { GetReportTargetsQuery } from '../dto/request/get-report-targets.dto';
import { GetTargetReportsQuery } from '../dto/request/get-target-reports.dto';
import { ReportEventsService } from '../report-events/report-events.service';
import {
  AdminReportRecord,
  AdminReportRepository,
  TargetCard,
} from '../repositories/admin-report.repository';

const toCursor = ({ createdAt, id }: AdminReportRecord) =>
  Buffer.from(`${createdAt.toISOString()}|${id}`).toString('base64url');

function fromCursor(cursor: string) {
  const [date, id] = Buffer.from(cursor, 'base64url').toString().split('|');
  const createdAt = new Date(date);
  if (!id || Number.isNaN(createdAt.getTime())) {
    throw new BadRequestException('Invalid cursor');
  }

  return { createdAt, id };
}

// * what the admin panel reads
@Injectable()
export class AdminReportService {
  public constructor(
    private readonly repository: AdminReportRepository,
    private readonly events: ReportEventsService,
    private readonly userService: UserService,
  ) {}

  public async getReports(query: GetAdminReportsQuery) {
    const { page, limit, targetType, status } = query;
    const { items, total } = await this.repository.getReports(
      { targetType, status },
      page,
      limit,
    );

    return {
      items: await this.toReports(items),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  public async getReportedTargets(
    type: ReportTargetType,
    query: GetReportTargetsQuery,
  ) {
    const { page, limit } = query;
    const { items, total } = await this.repository.getReportedTargets(
      type,
      query,
    );

    return {
      items: items.map(
        ({ id, image, total, lastHour, lastDay, latestReportAt, ...card }) => ({
          targetId: id,
          title: card.title,
          subtitle: card.subtitle,
          author: card.author,
          imageUrl: this.imageUrl(type, image),
          counts: { total, lastHour, lastDay },
          latestReportAt,
        }),
      ),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  public async getSummary(type: ReportTargetType, id: string) {
    const [card] = await this.repository.findCards(type, [id]);
    const details = card && (await this.getDetails(type, id));
    if (!card || !details) throw new NotFoundException('Not found');

    const { authorId, ...rest } = details;
    const [author, counts] = await Promise.all([
      authorId ? this.repository.findAuthor(authorId) : null,
      this.events.countPending({ targetType: type, targetId: id }),
    ]);

    return {
      targetType: type,
      targetId: id,
      title: card.title,
      subtitle: card.subtitle,
      imageUrl: this.imageUrl(type, card.image),
      author: author && this.userService.withAvatarUrl(author),
      counts,
      ...rest,
    };
  }

  public async getTargetReports(
    type: ReportTargetType,
    id: string,
    { cursor, limit, status }: GetTargetReportsQuery,
  ) {
    // * one extra row tells whether there is a next page
    const rows = await this.repository.getTargetReports(
      type,
      id,
      status,
      cursor ? fromCursor(cursor) : null,
      limit + 1,
    );
    const items = rows.slice(0, limit);
    const last = items.at(-1);

    return {
      items: await this.toReports(items),
      nextCursor: rows.length > limit && last ? toCursor(last) : null,
    };
  }

  // * adds the title of what each report is about, one query per type
  private async toReports(reports: AdminReportRecord[]) {
    const types = [...new Set(reports.map((r) => r.targetType))];

    const cards = new Map<string, TargetCard>();
    await Promise.all(
      types.map(async (type) => {
        const ids = reports
          .filter((r) => r.targetType === type)
          .map((r) => r.targetId);

        for (const card of await this.repository.findCards(type, ids)) {
          cards.set(`${type}:${card.id}`, card);
        }
      }),
    );

    return reports.map(({ reporter, ...report }) => ({
      ...report,
      targetTitle:
        cards.get(`${report.targetType}:${report.targetId}`)?.title ?? null,
      reporter: this.userService.withAvatarUrl(reporter),
    }));
  }

  private imageUrl(type: ReportTargetType, image: string | null) {
    if (type !== 'USER') return image;
    return this.userService.withAvatarUrl({ avatarUrl: image }).avatarUrl;
  }

  private async getDetails(type: ReportTargetType, id: string) {
    const empty = {
      description: null,
      mediaId: null,
      mediaType: null,
      rating: null,
      itemsCount: null,
      reviewsCount: null,
      listsCount: null,
      followersCount: null,
    };

    switch (type) {
      case 'MEDIA': {
        const media = await this.repository.findMediaSummary(id);
        return (
          media && {
            ...empty,
            description: media.description,
            mediaId: id,
            mediaType: media.type,
            isHidden: Boolean(media.hiddenAt),
            createdAt: media.createdAt,
            authorId: media.suggestedById,
          }
        );
      }
      case 'REVIEW': {
        const review = await this.repository.findReviewSummary(id);
        return (
          review && {
            ...empty,
            description: review.content,
            mediaId: review.media.id,
            mediaType: review.media.type,
            rating: review.rating,
            isHidden: Boolean(
              review.hiddenAt || review.authorBanned || review.media.hiddenAt,
            ),
            createdAt: review.createdAt,
            authorId: review.userId,
          }
        );
      }
      case 'LIST': {
        const list = await this.repository.findListSummary(id);
        return (
          list && {
            ...empty,
            description: list.description,
            itemsCount: list._count.items,
            isHidden: Boolean(list.hiddenAt || list.user.bannedAt),
            createdAt: list.createdAt,
            authorId: list.userId,
          }
        );
      }
      case 'USER': {
        const user = await this.repository.findUserSummary(id);
        return (
          user && {
            ...empty,
            rating: user.rating,
            reviewsCount: user._count.reviews,
            listsCount: user._count.lists,
            followersCount: user._count.followers,
            isHidden: Boolean(user.bannedAt),
            createdAt: user.createdAt,
            authorId: id,
          }
        );
      }
    }
  }
}
