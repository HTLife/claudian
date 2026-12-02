import { parseInlineEditPresets } from '@/features/inline-edit/inlineEditCommand';

describe('parseInlineEditPresets', () => {
  it('reads Label | instruction lines and keeps later pipes in the instruction', () => {
    expect(parseInlineEditPresets(' Fix grammar | Fix it. \n\nno separator\n | empty label\nEmpty |  \nTable | Use a | b column')).toEqual([
      { label: 'Fix grammar', instruction: 'Fix it.' },
      { label: 'Table', instruction: 'Use a | b column' },
    ]);
  });
});
