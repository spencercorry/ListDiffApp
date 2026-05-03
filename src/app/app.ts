import { Component, signal } from '@angular/core';
import { InputList } from './input-list/input-list';
import { OutputList } from './output-list/output-list';

@Component({
  selector: 'app-root',
  imports: [InputList, OutputList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  listLeft: Set<string> = new Set<string>();
  listRight: Set<string> = new Set<string>();

  leftDiff: Set<string> = new Set<string>();
  rightDiff: Set<string> = new Set<string>();
  intersect: Set<string> = new Set<string>();
  union: Set<string> = new Set<string>();

  clearCount = signal(0);
  resetCount = signal(0);
  helpVisible = signal(false);
  leftName = signal('List A');
  rightName = signal('List B');

  showHelp() { this.helpVisible.set(true); }
  hideHelp() { this.helpVisible.set(false); }

  onLeftListChange(list: Set<string>) {
    this.listLeft = list;
  }

  onRightListChange(list: Set<string>) {
    this.listRight = list;
  }

  onButtonPress() {
    [this.leftDiff, this.rightDiff, this.intersect, this.union] = this.compareSets(
      this.listLeft,
      this.listRight
    );
  }

  onClearPress() {
    this.listLeft = new Set<string>();
    this.listRight = new Set<string>();
    this.leftDiff = new Set<string>();
    this.rightDiff = new Set<string>();
    this.intersect = new Set<string>();
    this.union = new Set<string>();
    this.clearCount.update((count) => count + 1);
  }

  onResetPress() {
    this.listLeft = new Set<string>();
    this.listRight = new Set<string>();
    this.leftDiff = new Set<string>();
    this.rightDiff = new Set<string>();
    this.intersect = new Set<string>();
    this.union = new Set<string>();
    this.leftName.set('List A');
    this.rightName.set('List B');
    this.resetCount.update((count) => count + 1);
  }

  compareSets(setLeft: Set<string>, setRight: Set<string>) {
    const leftdifference = new Set<string>();
    const rightdifference = new Set<string>();
    const intersection = new Set<string>();
    const union = new Set<string>([...setLeft, ...setRight]);

    for (const i of setLeft) {
      if (setRight.has(i)) {
        intersection.add(i);
      } else {
        leftdifference.add(i);
      }
    }

    for (const j of setRight) {
      if (!setLeft.has(j)) {
        rightdifference.add(j);
      }
    }
    return [leftdifference, rightdifference, intersection, union];
  }
}
