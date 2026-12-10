import { pickRandom } from './pick-random';

describe('pickRandom', () => {
  const list = [1, 2, 3, 4, 5];

  afterEach(() => jest.restoreAllMocks());

  it('returns the asked number of different items from the list', () => {
    const picked = pickRandom(list, 3);

    expect(new Set(picked).size).toBe(3);
    expect(list).toEqual(expect.arrayContaining(picked));
  });

  it('can pick from the end of the list', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.999);

    expect(pickRandom(list, 1)).toEqual([5]);
  });

  it('returns everything when the list is shorter', () => {
    expect(pickRandom([1, 2], 3).sort()).toEqual([1, 2]);
    expect(pickRandom([], 3)).toEqual([]);
  });

  it('leaves the original list alone', () => {
    pickRandom(list, 3);

    expect(list).toEqual([1, 2, 3, 4, 5]);
  });
});
