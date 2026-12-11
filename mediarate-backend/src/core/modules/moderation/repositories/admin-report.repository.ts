import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { Prisma } from '@/generated/prisma/client';
import {
  MediaType,
  ReportStatus,
  ReportTargetType,
} from '@/generated/prisma/enums';
import { Injectable } from '@nestjs/common';
import { ReportTargetSort } from '../const/moderation.const';
import { GetReportTargetsQuery } from '../dto/request/get-report-targets.dto';

// * how a target looks in the admin panel. image is a full url for everything
// * but users, whose avatar is stored as a file name
export interface TargetCard {
  id: string;
  title: string;
  image: string | null;
  subtitle: string;
  author: string | null;
}

export interface ReportedTargetRow extends TargetCard {
  total: number;
  lastHour: number;
  lastDay: number;
  latestReportAt: Date;
}

// * one query per type, all with the same columns, so that searching,
// * sorting and pagination are written only once
const CARDS: Record<ReportTargetType, Prisma.Sql> = {
  MEDIA: Prisma.sql`
    SELECT m."id", m."title", m."imageUrl" AS "image",
      m."type"::text AS "subtitle", u."username" AS "author",
      m."type"::text AS "mediaType",
      concat_ws(' ', m."title", u."username") AS "searchText"
    FROM "Media" m
    LEFT JOIN "User" u ON u."id" = m."suggestedById"`,
  REVIEW: Prisma.sql`
    SELECT r."id",
      COALESCE(r."title", left(r."content", 80), 'Rating without text') AS "title",
      m."imageUrl" AS "image", m."title" AS "subtitle",
      u."username" AS "author", m."type"::text AS "mediaType",
      concat_ws(' ', r."title", m."title", u."username") AS "searchText"
    FROM "Review" r
    JOIN "Media" m ON m."id" = r."mediaId"
    JOIN "User" u ON u."id" = r."userId"`,
  LIST: Prisma.sql`
    SELECT l."id", l."name" AS "title",
      (
        SELECT m."imageUrl" FROM "UserListItem" i
        JOIN "Media" m ON m."id" = i."mediaId"
        WHERE i."listId" = l."id" AND m."imageUrl" IS NOT NULL
        ORDER BY i."createdAt" DESC LIMIT 1
      ) AS "image",
      (SELECT count(*) FROM "UserListItem" i WHERE i."listId" = l."id") || ' titles' AS "subtitle",
      u."username" AS "author", NULL::text AS "mediaType",
      concat_ws(' ', l."name", u."username") AS "searchText"
    FROM "UserList" l
    JOIN "User" u ON u."id" = l."userId"`,
  USER: Prisma.sql`
    SELECT u."id", u."displayName" AS "title", u."avatarUrl" AS "image",
      '@' || u."username" AS "subtitle", u."username" AS "author",
      NULL::text AS "mediaType",
      concat_ws(' ', u."username", u."displayName") AS "searchText"
    FROM "User" u`,
};

const ORDER_BY: Record<ReportTargetSort, Prisma.Sql> = {
  day: Prisma.sql`"lastDay" DESC, "total" DESC, "latestReportAt" DESC`,
  hour: Prisma.sql`"lastHour" DESC, "lastDay" DESC, "total" DESC, "latestReportAt" DESC`,
  total: Prisma.sql`"total" DESC, "latestReportAt" DESC`,
  newest: Prisma.sql`"latestReportAt" DESC`,
};

const REPORT_SELECT = {
  id: true,
  targetType: true,
  targetId: true,
  reason: true,
  comment: true,
  status: true,
  createdAt: true,
  resolvedAt: true,
  reporter: {
    select: { id: true, username: true, displayName: true, avatarUrl: true },
  },
} as const satisfies Prisma.ReportSelect;

export type AdminReportRecord = Prisma.ReportGetPayload<{
  select: typeof REPORT_SELECT;
}>;

const HOUR_MS = 60 * 60 * 1000;

// * "%" and "_" in a search are ordinary characters
const toLikePattern = (search: string) =>
  `%${search.replace(/[\\%_]/g, '\\$&')}%`;

// * the columns are timestamps without a time zone, in utc
const utcAgo = (ms: number) =>
  Prisma.sql`${new Date(Date.now() - ms).toISOString()}::timestamp`;

@Injectable()
export class AdminReportRepository {
  public constructor(private readonly prisma: PrismaService) {}

  public async getReports(
    where: Prisma.ReportWhereInput,
    page: number,
    limit: number,
  ) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.report.findMany({
        where,
        select: REPORT_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.report.count({ where }),
    ]);

    return { items, total };
  }

  // * continues after a (createdAt, id) pair rather than a row, so it keeps
  // * working when that report is resolved or deleted in between
  public getTargetReports(
    targetType: ReportTargetType,
    targetId: string,
    status: ReportStatus,
    after: { createdAt: Date; id: string } | null,
    take: number,
  ) {
    return this.prisma.report.findMany({
      where: {
        targetType,
        targetId,
        status,
        ...(after && {
          OR: [
            { createdAt: { lt: after.createdAt } },
            { createdAt: after.createdAt, id: { lt: after.id } },
          ],
        }),
      },
      select: REPORT_SELECT,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take,
    });
  }

  public findCards(type: ReportTargetType, ids: string[]) {
    if (ids.length === 0) return Promise.resolve([] as TargetCard[]);

    return this.prisma.$queryRaw<TargetCard[]>`
      SELECT "id", "title", "image", "subtitle", "author"
      FROM (${CARDS[type]}) AS card
      WHERE "id" IN (${Prisma.join(ids)})`;
  }

  // * everything of one type that has at least one pending report
  public async getReportedTargets(
    type: ReportTargetType,
    query: GetReportTargetsQuery,
  ) {
    const { page, limit, sort, search, reason, mediaType } = query;

    const from = Prisma.sql`
      FROM (
        SELECT "targetId",
          count(*)::int AS "total",
          (count(*) FILTER (WHERE "createdAt" > ${utcAgo(HOUR_MS)}))::int AS "lastHour",
          (count(*) FILTER (WHERE "createdAt" > ${utcAgo(24 * HOUR_MS)}))::int AS "lastDay",
          max("createdAt") AS "latestReportAt"
        FROM "Report"
        WHERE "status" = 'PENDING' AND "targetType" = ${type}::"ReportTargetType"
        GROUP BY "targetId"
        ${reason ? Prisma.sql`HAVING bool_or("reason" = ${reason}::"ReportReason")` : Prisma.empty}
      ) AS counts
      JOIN (${CARDS[type]}) AS card ON card."id" = counts."targetId"
      WHERE TRUE
        ${search ? Prisma.sql`AND card."searchText" ILIKE ${toLikePattern(search)}` : Prisma.empty}
        ${this.mediaTypeFilter(type, mediaType)}`;

    const [items, [{ total }]] = await this.prisma.$transaction([
      this.prisma.$queryRaw<ReportedTargetRow[]>`
        SELECT card."id", card."title", card."image", card."subtitle", card."author",
          counts."total", counts."lastHour", counts."lastDay", counts."latestReportAt"
        ${from}
        ORDER BY ${ORDER_BY[sort]}, card."id"
        LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
      this.prisma.$queryRaw<[{ total: number }]>`
        SELECT count(*)::int AS "total" ${from}`,
    ]);

    return { items, total };
  }

  public findMediaSummary(id: string) {
    return this.prisma.media.findUnique({
      where: { id },
      select: {
        description: true,
        type: true,
        hiddenAt: true,
        createdAt: true,
        suggestedById: true,
      },
    });
  }

  public findReviewSummary(id: string) {
    return this.prisma.review.findUnique({
      where: { id },
      select: {
        content: true,
        rating: true,
        hiddenAt: true,
        authorBanned: true,
        createdAt: true,
        userId: true,
        media: { select: { id: true, type: true, hiddenAt: true } },
      },
    });
  }

  public findListSummary(id: string) {
    return this.prisma.userList.findUnique({
      where: { id },
      select: {
        description: true,
        hiddenAt: true,
        createdAt: true,
        userId: true,
        user: { select: { bannedAt: true } },
        _count: { select: { items: true } },
      },
    });
  }

  public findUserSummary(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        rating: true,
        bannedAt: true,
        createdAt: true,
        _count: { select: { reviews: true, lists: true, followers: true } },
      },
    });
  }

  public findAuthor(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true, displayName: true, avatarUrl: true },
    });
  }

  private mediaTypeFilter(type: ReportTargetType, mediaType?: MediaType) {
    return type === 'MEDIA' && mediaType
      ? Prisma.sql`AND card."mediaType" = ${mediaType}`
      : Prisma.empty;
  }
}
