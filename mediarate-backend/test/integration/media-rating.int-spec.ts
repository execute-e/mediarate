import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/config/db/PrismaService/prisma.service';
import { resetDb } from '@test/helpers/reset-db';

describe('media rating trigger', () => {
  const prisma = new PrismaService(new ConfigService());

  let mediaId: string;
  let aliceId: string;
  let bobId: string;

  // * every test starts with one media, two users and no reviews
  beforeEach(async () => {
    await resetDb(prisma);

    const media = await prisma.media.create({
      data: {
        title: 'Inception',
        type: 'MOVIE',
        platform: 'TMDB',
        externalId: '1',
      },
    });

    mediaId = media.id;
    aliceId = await createUser('alice');
    bobId = await createUser('bob');
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function createUser(username: string) {
    const user = await prisma.user.create({
      data: {
        username,
        displayName: username,
        email: `${username}@test.com`,
        password: 'hash',
      },
    });

    return user.id;
  }

  function createReview(userId: string, rating: number) {
    return prisma.review.create({ data: { userId, mediaId, rating } });
  }

  function getRating() {
    return prisma.media.findUniqueOrThrow({
      where: { id: mediaId },
      select: {
        ratingSum: true,
        ratingCount: true,
        averageRating: true,
        rankScore: true,
      },
    });
  }

  it('counts new reviews', async () => {
    await createReview(aliceId, 8);
    await createReview(bobId, 5);

    expect(await getRating()).toMatchObject({
      ratingSum: 13,
      ratingCount: 2,
      averageRating: 6.5,
    });
  });

  it('replaces the old rating when a review is changed', async () => {
    const review = await createReview(aliceId, 8);

    await prisma.review.update({
      where: { id: review.id },
      data: { rating: 3 },
    });

    expect(await getRating()).toMatchObject({
      ratingSum: 3,
      ratingCount: 1,
      averageRating: 3,
    });
  });

  it('has no rating after the last review is deleted', async () => {
    const review = await createReview(aliceId, 8);

    await prisma.review.delete({ where: { id: review.id } });

    expect(await getRating()).toEqual({
      ratingSum: 0,
      ratingCount: 0,
      averageRating: null,
      rankScore: null,
    });
  });

  it('subtracts the ratings of a deleted user', async () => {
    await createReview(aliceId, 8);
    await createReview(bobId, 5);

    await prisma.user.delete({ where: { id: aliceId } });

    expect(await getRating()).toMatchObject({
      ratingSum: 5,
      ratingCount: 1,
      averageRating: 5,
    });
  });

  it('adds five imaginary ratings of 6 to the rank score', async () => {
    await createReview(aliceId, 8);

    const { rankScore } = await getRating();

    // * (8 + 5 * 6) / (1 + 5)
    expect(rankScore).toBeCloseTo(6.33, 2);
  });

  it.each([0, 11])('rejects the rating %i', async (rating) => {
    await expect(createReview(aliceId, rating)).rejects.toThrow(
      'Review_rating_range_check',
    );

    expect((await getRating()).ratingCount).toBe(0);
  });
});
