import { Component, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-output-list',
  imports: [FormsModule],
  templateUrl: './output-list.html',
  styleUrl: './output-list.css',
})
export class OutputList {
  id = input.required<string>();
  content = input.required<Set<string>>();
  tooltip = input<string>('');

  copied = signal(false);

  get formatOutput() {
    return Array.from(this.content()).join('\n');
  }

  copyToClipboard() {
    const text = this.formatOutput;
    const feedback = () => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    };

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(feedback).catch(() => this.execCopy(text, feedback));
    } else {
      this.execCopy(text, feedback);
    }
  }

  private execCopy(text: string, onSuccess: () => void) {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(el);
    el.focus();
    el.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } finally {
      document.body.removeChild(el);
    }
  }
}
