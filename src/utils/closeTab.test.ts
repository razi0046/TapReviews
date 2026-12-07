import test from 'node:test';
import assert from 'node:assert/strict';
import { attemptCloseReviewTab, lockExitHistoryState, CloseableWindowLike } from './closeTab';

test('attemptCloseReviewTab calls window.close() and skips fallback when window closes', () => {
  let closeCalled = false;
  let fallbackCalled = false;

  const mockWin: CloseableWindowLike = {
    closed: false,
    close: () => {
      closeCalled = true;
      mockWin.closed = true;
    },
  };

  const result = attemptCloseReviewTab(mockWin, () => {
    fallbackCalled = true;
  });

  assert.equal(closeCalled, true);
  assert.equal(result, true);
  assert.equal(fallbackCalled, false);
});

test('attemptCloseReviewTab triggers exit screen fallback and locks history when browser blocks window.close()', () => {
  let closeCalled = false;
  let fallbackCalled = false;
  const replaced: Array<{ state: unknown; url: unknown }> = [];
  const pushed: Array<{ state: unknown; url: unknown }> = [];

  const mockWin: CloseableWindowLike = {
    closed: false,
    close: () => {
      closeCalled = true;
      // Browser blocks close, so closed remains false
    },
    location: {
      pathname: '/business/optix-villa',
      search: '',
      hash: '',
      href: 'https://tapreviews.app/business/optix-villa',
    },
    history: {
      replaceState: (state, _unused, url) => {
        replaced.push({ state, url });
      },
      pushState: (state, _unused, url) => {
        pushed.push({ state, url });
      },
    },
  };

  const result = attemptCloseReviewTab(mockWin, () => {
    fallbackCalled = true;
  });

  assert.equal(closeCalled, true);
  assert.equal(result, false);
  assert.equal(fallbackCalled, true);
  assert.equal(replaced.length, 1);
  assert.equal(replaced[0].url, '/business/optix-villa');
  assert.deepEqual(replaced[0].state, { tapReviewsExited: true });
  assert.equal(pushed.length, 1);
  assert.equal(pushed[0].url, '/business/optix-villa');
  assert.deepEqual(pushed[0].state, { tapReviewsExited: true });
});

test('attemptCloseReviewTab handles window.close() errors gracefully and triggers fallback', () => {
  let fallbackCalled = false;

  const mockWin: CloseableWindowLike = {
    closed: false,
    close: () => {
      throw new Error('Scripts may close only the windows that were opened by them.');
    },
  };

  const result = attemptCloseReviewTab(mockWin, () => {
    fallbackCalled = true;
  });

  assert.equal(result, false);
  assert.equal(fallbackCalled, true);
});

test('lockExitHistoryState preserves current business URL and never redirects to /', () => {
  const urls: unknown[] = [];
  const mockWin: CloseableWindowLike = {
    close: () => {},
    location: {
      pathname: '/business/royal-biryani',
      search: '?src=qr',
      hash: '',
      href: 'https://tapreviews.app/business/royal-biryani?src=qr',
    },
    history: {
      replaceState: (_s, _u, url) => urls.push(url),
      pushState: (_s, _u, url) => urls.push(url),
    },
  };

  lockExitHistoryState(mockWin);
  assert.deepEqual(urls, ['/business/royal-biryani?src=qr', '/business/royal-biryani?src=qr']);
});
