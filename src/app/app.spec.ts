import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { App } from './app';
import { InputList } from './input-list/input-list';
import { OutputList } from './output-list/output-list';

// ─── App.compareSets ──────────────────────────────────────────────────────────

describe('App.compareSets', () => {
  let app: App;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    app = TestBed.createComponent(App).componentInstance;
  });

  it('returns all items in left diff when right is empty', () => {
    const [leftDiff, rightDiff, intersect, union] = app.compareSets(
      new Set(['a', 'b', 'c']),
      new Set()
    );
    expect([...leftDiff]).toEqual(['a', 'b', 'c']);
    expect(rightDiff.size).toBe(0);
    expect(intersect.size).toBe(0);
    expect([...union]).toEqual(['a', 'b', 'c']);
  });

  it('returns all items in right diff when left is empty', () => {
    const [leftDiff, rightDiff, intersect, union] = app.compareSets(
      new Set(),
      new Set(['x', 'y'])
    );
    expect(leftDiff.size).toBe(0);
    expect([...rightDiff]).toEqual(['x', 'y']);
    expect(intersect.size).toBe(0);
    expect([...union]).toEqual(['x', 'y']);
  });

  it('correctly separates diff and intersection for overlapping lists', () => {
    const [leftDiff, rightDiff, intersect, union] = app.compareSets(
      new Set(['apple', 'banana', 'cherry']),
      new Set(['banana', 'cherry', 'date'])
    );
    expect([...leftDiff]).toEqual(['apple']);
    expect([...rightDiff]).toEqual(['date']);
    expect([...intersect]).toEqual(['banana', 'cherry']);
    expect([...union]).toEqual(['apple', 'banana', 'cherry', 'date']);
  });

  it('puts everything in intersection when both lists are identical', () => {
    const [leftDiff, rightDiff, intersect] = app.compareSets(
      new Set(['a', 'b']),
      new Set(['a', 'b'])
    );
    expect(leftDiff.size).toBe(0);
    expect(rightDiff.size).toBe(0);
    expect([...intersect]).toEqual(['a', 'b']);
  });

  it('returns empty sets when both inputs are empty', () => {
    const [leftDiff, rightDiff, intersect, union] = app.compareSets(
      new Set(),
      new Set()
    );
    expect(leftDiff.size).toBe(0);
    expect(rightDiff.size).toBe(0);
    expect(intersect.size).toBe(0);
    expect(union.size).toBe(0);
  });

  it('comparison is case-sensitive', () => {
    const [leftDiff, rightDiff, intersect] = app.compareSets(
      new Set(['Apple']),
      new Set(['apple'])
    );
    expect(leftDiff.size).toBe(1);
    expect(rightDiff.size).toBe(1);
    expect(intersect.size).toBe(0);
  });
});

// ─── App.onResetPress ─────────────────────────────────────────────────────────

describe('App.onResetPress', () => {
  let app: App;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    app = TestBed.createComponent(App).componentInstance;
  });

  it('clears all output sets', () => {
    app.leftDiff = new Set(['a']);
    app.rightDiff = new Set(['b']);
    app.intersect = new Set(['c']);
    app.union = new Set(['a', 'b', 'c']);
    app.onResetPress();
    expect(app.leftDiff.size).toBe(0);
    expect(app.rightDiff.size).toBe(0);
    expect(app.intersect.size).toBe(0);
    expect(app.union.size).toBe(0);
  });

  it('resets leftName and rightName to their defaults', () => {
    app.leftName.set('My Employees');
    app.rightName.set('Their Employees');
    app.onResetPress();
    expect(app.leftName()).toBe('List A');
    expect(app.rightName()).toBe('List B');
  });

  it('increments resetCount so InputList components react', () => {
    const before = app.resetCount();
    app.onResetPress();
    expect(app.resetCount()).toBe(before + 1);
  });

  it('does not increment clearCount', () => {
    const before = app.clearCount();
    app.onResetPress();
    expect(app.clearCount()).toBe(before);
  });
});

// ─── InputList.onTextChange ───────────────────────────────────────────────────

describe('InputList.onTextChange', () => {
  let component: InputList;
  const emitted: Set<string>[] = [];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [InputList] }).compileComponents();
    const fixture = TestBed.createComponent(InputList);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id', 'List A');
    component.list.subscribe((s: Set<string>) => emitted.push(s));
    emitted.length = 0;
  });

  it('parses newline-separated text into a set', () => {
    component.onTextChange('foo\nbar\nbaz');
    expect([...emitted[0]]).toEqual(['foo', 'bar', 'baz']);
  });

  it('trims leading and trailing whitespace from each item', () => {
    component.onTextChange('  hello  \n  world  ');
    expect([...emitted[0]]).toEqual(['hello', 'world']);
  });

  it('filters out blank lines', () => {
    component.onTextChange('a\n\n\nb');
    expect([...emitted[0]]).toEqual(['a', 'b']);
  });

  it('deduplicates repeated entries', () => {
    component.onTextChange('apple\napple\nbanana');
    expect([...emitted[0]]).toEqual(['apple', 'banana']);
    expect(component.listLength).toBe(2);
  });

  it('emits an empty set for blank input', () => {
    component.onTextChange('');
    expect(emitted[0].size).toBe(0);
    expect(component.listLength).toBe(0);
  });

  it('handles Windows-style CRLF line endings', () => {
    component.onTextChange('one\r\ntwo\r\nthree');
    expect([...emitted[0]]).toEqual(['one', 'two', 'three']);
  });

  it('updates listLength to reflect deduplicated count', () => {
    component.onTextChange('x\nx\ny');
    expect(component.listLength).toBe(2);
  });
});

// ─── InputList: delimiter options ────────────────────────────────────────────

describe('InputList delimiter options', () => {
  let component: InputList;
  const emitted: Set<string>[] = [];

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [InputList] }).compileComponents();
    const fixture = TestBed.createComponent(InputList);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id', 'List A');
    component.list.subscribe((s: Set<string>) => emitted.push(s));
    emitted.length = 0;
  });

  it('starts with only newline active', () => {
    expect(component.delimiters().has('newline')).toBeTrue();
    expect(component.delimiters().size).toBe(1);
  });

  it('adds comma when toggled', () => {
    component.toggleDelimiter('comma');
    expect(component.delimiters().has('comma')).toBeTrue();
    expect(component.delimiters().has('newline')).toBeTrue();
  });

  it('removes comma when toggled a second time', () => {
    component.toggleDelimiter('comma');
    component.toggleDelimiter('comma');
    expect(component.delimiters().has('comma')).toBeFalse();
  });

  it('cannot deselect the last active delimiter', () => {
    component.toggleDelimiter('newline');
    expect(component.delimiters().has('newline')).toBeTrue();
    expect(component.delimiters().size).toBe(1);
  });

  it('splits by comma', () => {
    component.toggleDelimiter('comma');
    emitted.length = 0;
    component.onTextChange('alpha,beta,gamma');
    expect([...emitted[0]]).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('splits by tab', () => {
    component.toggleDelimiter('tab');
    emitted.length = 0;
    component.onTextChange('alpha\tbeta\tgamma');
    expect([...emitted[0]]).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('splits by semicolon', () => {
    component.toggleDelimiter('semicolon');
    emitted.length = 0;
    component.onTextChange('alpha;beta;gamma');
    expect([...emitted[0]]).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('splits by space', () => {
    component.toggleDelimiter('space');
    emitted.length = 0;
    component.onTextChange('alpha beta gamma');
    expect([...emitted[0]]).toEqual(['alpha', 'beta', 'gamma']);
  });

  it('splits by multiple delimiters simultaneously', () => {
    component.toggleDelimiter('comma');
    component.toggleDelimiter('semicolon');
    emitted.length = 0;
    component.onTextChange('a,b;c\nd');
    expect([...emitted[0]]).toEqual(['a', 'b', 'c', 'd']);
  });

  it('deselecting newline leaves only remaining delimiters active', () => {
    component.toggleDelimiter('comma');
    component.toggleDelimiter('newline');
    emitted.length = 0;
    component.onTextChange('a,b\nc');
    expect([...emitted[0]]).toEqual(['a', 'b\nc']);
  });

  it('trims each token after splitting by comma', () => {
    component.toggleDelimiter('comma');
    emitted.length = 0;
    component.onTextChange(' foo , bar , baz ');
    expect([...emitted[0]]).toEqual(['foo', 'bar', 'baz']);
  });

  it('deduplicates when splitting by comma', () => {
    component.toggleDelimiter('comma');
    emitted.length = 0;
    component.onTextChange('a,a,b');
    expect([...emitted[0]]).toEqual(['a', 'b']);
    expect(component.listLength).toBe(2);
  });

  it('re-parses existing enteredText immediately when delimiter is toggled', () => {
    component.enteredText = 'a,b,c';
    component.toggleDelimiter('comma');
    expect(emitted[0].size).toBe(3);
    expect([...emitted[0]]).toEqual(['a', 'b', 'c']);
  });

  it('treats unsplit text as one item when no matching delimiter is present', () => {
    component.toggleDelimiter('comma');
    emitted.length = 0;
    component.onTextChange('alpha beta gamma');
    expect([...emitted[0]]).toEqual(['alpha beta gamma']);
  });

  it('auto-removes a delimiter from the active set when its character leaves the text', () => {
    component.toggleDelimiter('comma');
    component.onTextChange('a,b');
    expect(component.delimiters().has('comma')).toBeTrue();
    emitted.length = 0;
    component.onTextChange('a b'); // no more commas
    expect(component.delimiters().has('comma')).toBeFalse();
  });
});

// ─── OutputList.copyToClipboard ───────────────────────────────────────────────

describe('OutputList.copyToClipboard', () => {
  let fixture: ComponentFixture<OutputList>;
  let component: OutputList;
  let clipboardSpy: jasmine.Spy;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OutputList] }).compileComponents();
    fixture = TestBed.createComponent(OutputList);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id', 'A ∖ B');
    fixture.componentRef.setInput('content', new Set<string>());
    fixture.detectChanges();

    // Mock clipboard — not available over HTTP in Karma's test runner
    const clipboardMock = { writeText: jasmine.createSpy('writeText').and.returnValue(Promise.resolve()) };
    Object.defineProperty(navigator, 'clipboard', { value: clipboardMock, configurable: true });
    clipboardSpy = clipboardMock.writeText;
  });

  it('calls clipboard.writeText with newline-joined content', fakeAsync(() => {
    fixture.componentRef.setInput('content', new Set(['apple', 'banana', 'cherry']));
    component.copyToClipboard();
    flushMicrotasks();
    expect(clipboardSpy).toHaveBeenCalledWith('apple\nbanana\ncherry');
  }));

  it('calls clipboard.writeText with an empty string when content is empty', fakeAsync(() => {
    component.copyToClipboard();
    flushMicrotasks();
    expect(clipboardSpy).toHaveBeenCalledWith('');
  }));

  it('sets copied to true immediately after the clipboard write resolves', fakeAsync(() => {
    component.copyToClipboard();
    flushMicrotasks();
    expect(component.copied()).toBeTrue();
  }));

  it('resets copied to false after 1500 ms', fakeAsync(() => {
    component.copyToClipboard();
    flushMicrotasks();
    expect(component.copied()).toBeTrue();
    tick(1500);
    expect(component.copied()).toBeFalse();
  }));

  // Volume test — ensures large lists are not silently truncated
  it('volume: copies a 10,000-item list to the clipboard without truncation', fakeAsync(() => {
    const items = Array.from({ length: 10_000 }, (_, i) => `item-${i + 1}`);
    fixture.componentRef.setInput('content', new Set(items));
    component.copyToClipboard();
    flushMicrotasks();
    const written: string = clipboardSpy.calls.mostRecent().args[0];
    const lines = written.split('\n');
    expect(lines.length).toBe(10_000);
    expect(lines[0]).toBe('item-1');
    expect(lines[9_999]).toBe('item-10000');
  }));
});
