import { Component, ElementRef, computed, effect, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input-list',
  imports: [FormsModule],
  templateUrl: './input-list.html',
  styleUrl: './input-list.css',
})
export class InputList {
  enteredText = '';
  listLength = 0;
  editText = '';

  id = input.required<string>();
  list = output<Set<string>>();
  nameChange = output<string>();
  clearTrigger = input<number>(0);
  resetTrigger = input<number>(0);

  customName = signal<string | null>(null);
  isEditing = signal(false);
  nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  delimiters = signal<Set<string>>(new Set(['newline']));

  delimiterRegex = computed(() => {
    const parts: string[] = [];
    const d = this.delimiters();
    if (d.has('newline'))   parts.push('\\r?\\n');
    if (d.has('tab'))       parts.push('\\t');
    if (d.has('comma'))     parts.push(',');
    if (d.has('semicolon')) parts.push(';');
    if (d.has('space'))     parts.push(' +');
    return new RegExp(parts.join('|'));
  });

  get displayName() {
    return this.customName() ?? this.id();
  }

  constructor() {
    effect(() => {
      this.clearTrigger();
      this.enteredText = '';
      this.listLength = 0;
    });

    effect(() => {
      this.resetTrigger();
      this.enteredText = '';
      this.listLength = 0;
      this.customName.set(null);
      this.delimiters.set(new Set(['newline']));
      this.isEditing.set(false);
    });
  }

  startEdit() {
    this.editText = this.displayName;
    this.isEditing.set(true);
    setTimeout(() => {
      const el = this.nameInput()?.nativeElement;
      el?.focus();
      el?.select();
    }, 0);
  }

  saveName() {
    const trimmed = this.editText.trim();
    this.customName.set(trimmed || null);
    this.isEditing.set(false);
    this.nameChange.emit(this.displayName);
  }

  cancelEdit() {
    this.isEditing.set(false);
  }

  toggleDelimiter(value: string) {
    const current = new Set(this.delimiters());
    if (current.has(value)) {
      if (current.size === 1) return;
      current.delete(value);
    } else {
      current.add(value);
    }
    this.delimiters.set(current);
    this.onTextChange(this.enteredText, false);
  }

  hasDelimiter(type: string): boolean {
    switch (type) {
      case 'comma':     return this.enteredText.includes(',');
      case 'tab':       return this.enteredText.includes('\t');
      case 'semicolon': return this.enteredText.includes(';');
      case 'space':     return this.enteredText.includes(' ');
      default:          return true;
    }
  }

  onTextChange(updatedText: string, cleanup = true) {
    if (cleanup) {
      const charMap: Record<string, string> = { comma: ',', tab: '\t', semicolon: ';', space: ' ' };
      const current = new Set(this.delimiters());
      let changed = false;
      for (const d of current) {
        if (d !== 'newline' && !updatedText.includes(charMap[d])) {
          current.delete(d);
          changed = true;
        }
      }
      if (current.size === 0) { current.add('newline'); changed = true; }
      if (changed) this.delimiters.set(current);
    }

    const filteredList = updatedText
      .split(this.delimiterRegex())
      .map((item) => item.trim())
      .filter((text) => text !== '');

    const finalSet = new Set(filteredList);
    this.listLength = finalSet.size;
    this.list.emit(finalSet);
  }
}
