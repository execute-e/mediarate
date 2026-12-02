import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { REVIEW_CONTENT_MAX_LENGTH } from '../../const/review.const';
import { UpsertReviewDto } from './upsert-review.dto';

// * does the same as Nest's ValidationPipe: turns the json body into a DTO
// * instance (running @Transform) and then runs the class-validator decorators
async function validateBody(body: Record<string, unknown>) {
  const dto = plainToInstance(UpsertReviewDto, body);
  const errors = await validate(dto);

  return { dto, invalidFields: errors.map((e) => e.property) };
}

describe('UpsertReviewDto', () => {
  it('accepts a rating without any text', async () => {
    const { invalidFields } = await validateBody({ rating: 7 });

    expect(invalidFields).toEqual([]);
  });

  it('accepts a rating with a title and text', async () => {
    const { invalidFields } = await validateBody({
      rating: 10,
      title: 'Great',
      content: 'Loved it',
    });

    expect(invalidFields).toEqual([]);
  });

  it.each([1, 10])('accepts the boundary rating %i', async (rating) => {
    const { invalidFields } = await validateBody({ rating });

    expect(invalidFields).toEqual([]);
  });

  it.each([0, 11, 5.5, '7', undefined])(
    'rejects the rating %p',
    async (rating) => {
      const { invalidFields } = await validateBody({ rating });

      expect(invalidFields).toEqual(['rating']);
    },
  );

  it('rejects a title without text', async () => {
    const { invalidFields } = await validateBody({ rating: 7, title: 'Hm' });

    expect(invalidFields).toEqual(['title']);
  });

  it('trims the text', async () => {
    const { dto } = await validateBody({
      rating: 7,
      title: '  Hm  ',
      content: '  some text  ',
    });

    expect(dto.title).toBe('Hm');
    expect(dto.content).toBe('some text');
  });

  // * so "   " can't be saved as a review text
  it('treats whitespace-only text as no text', async () => {
    const { dto, invalidFields } = await validateBody({
      rating: 7,
      content: '   ',
    });

    expect(dto.content).toBeUndefined();
    expect(invalidFields).toEqual([]);
  });

  it('rejects a title when the text is whitespace only', async () => {
    const { invalidFields } = await validateBody({
      rating: 7,
      title: 'Hm',
      content: '   ',
    });

    expect(invalidFields).toEqual(['title']);
  });

  it('rejects a too long text', async () => {
    const { invalidFields } = await validateBody({
      rating: 7,
      content: 'a'.repeat(REVIEW_CONTENT_MAX_LENGTH + 1),
    });

    expect(invalidFields).toEqual(['content']);
  });
});
