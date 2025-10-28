import { TestBed } from '@angular/core/testing';

import { MediaSession } from './media-session';

describe('MediaSession', () => {
  let service: MediaSession;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MediaSession);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
