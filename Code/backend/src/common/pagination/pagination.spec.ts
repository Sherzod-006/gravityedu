import { pageArgs, toPage } from './pagination.js';

const rows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('pagination', () => {
  it('ortiq yozuv bo‘lsa keyingi cursor beradi', () => {
    expect(toPage(rows, 2)).toEqual({
      items: rows.slice(0, 2),
      nextCursor: 'b',
    });
  });

  it('oxirgi va bo‘sh sahifada cursor null', () => {
    expect(toPage(rows, 3).nextCursor).toBeNull();
    expect(toPage([], 3)).toEqual({ items: [], nextCursor: null });
  });

  it('cursor yozuvining o‘zini o‘tkazib yuboradi', () => {
    expect(pageArgs({ limit: 2 })).toEqual({ take: 3 });
    expect(pageArgs({ limit: 2, cursor: 'b' })).toEqual({
      take: 3,
      cursor: { id: 'b' },
      skip: 1,
    });
  });
});
