import { describe, expect, it } from 'vitest';
import { createSseParser } from './sseParser';

const collect = () => {
  const events: [string, string][] = [];
  return { events, parse: createSseParser((name, data) => events.push([name, data])) };
};

describe('createSseParser', () => {
  it('joins an event split across chunks', () => {
    const { events, parse } = collect();
    parse('event: work-fin');
    parse('ished\ndata: {"kind":0}');
    parse('\n\n');
    expect(events).toEqual([['work-finished', '{"kind":0}']]);
  });

  it('ignores comment lines', () => {
    const { events, parse } = collect();
    parse(': ping\n\n');
    expect(events).toEqual([]);
  });

  it('joins several data lines and defaults the name to message', () => {
    const { events, parse } = collect();
    parse('data: a\r\ndata: b\r\n\r\n');
    expect(events).toEqual([['message', 'a\nb']]);
  });
});
