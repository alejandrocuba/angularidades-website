import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { EpisodeTransitionState } from './episode-transition';

describe('EpisodeTransitionState', () => {
  let state: EpisodeTransitionState;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    state = TestBed.inject(EpisodeTransitionState);
  });

  it('activates slug, source, and sets viewTransitionName synchronously on the thumbnail', () => {
    const el = document.createElement('div');
    state.activate('85', 'list', el);

    expect(state.activeSlug()).toBe('85');
    expect(state.activeSource()).toBe('list');
    expect(el.style.viewTransitionName).toBe('episode-thumb');
  });

  it('clears the previous thumbnail element when switching sources (e.g., list to popover)', () => {
    const listThumb = document.createElement('div');
    const popoverThumb = document.createElement('div');

    state.activate('85', 'list', listThumb);
    state.activate('85', 'popover', popoverThumb);

    expect(listThumb.style.viewTransitionName).toBe('');
    expect(popoverThumb.style.viewTransitionName).toBe('episode-thumb');
    expect(state.activeSource()).toBe('popover');
  });

  it('clears signals and removes viewTransitionName so back navigation does not reverse-animate', () => {
    const el = document.createElement('div');
    state.activate('85', 'list', el);
    state.clear();

    expect(state.activeSlug()).toBeNull();
    expect(state.activeSource()).toBeNull();
    expect(el.style.viewTransitionName).toBe('');
  });
});
