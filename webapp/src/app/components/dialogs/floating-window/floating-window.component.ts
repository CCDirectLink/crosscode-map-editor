import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { Component, effect, ElementRef, input, linkedSignal, output, viewChild } from '@angular/core';
import { MatButton } from '@angular/material/button';

@Component({
    selector: 'app-floating-window',
    templateUrl: './floating-window.component.html',
    styleUrls: ['./floating-window.component.scss'],
    imports: [CdkDrag, CdkDragHandle, MatButton]
})
export class FloatingWindowComponent {
	public readonly visible = input(true);
	public readonly title = input('no title');
	
	public readonly height = input('');
	public readonly width = input('');
	public readonly top = input<string | number>(0);
	public readonly right = input<string | number>(0);
	
	public readonly showClose = input(false);
	public readonly showMin = input(true);
	
	public readonly close = output<void>();
	public readonly dragEnd = output<void>();
	public readonly resize = output<{ width: number, height: number; }>();

	protected readonly isVisible = linkedSignal(this.visible);

	private readonly content = viewChild<ElementRef<HTMLDivElement>>('content');

	private readonly _resizeObserver = effect((cleanup) => {
		const content = this.content();
		if (!content) {
			return;
		}
		const observer = new ResizeObserver((entries) => this.resize.emit(entries[0].contentRect));
		observer.observe(content.nativeElement);
		cleanup(() => observer.disconnect());
	});
	
	protected onDragEnd() {
		this.dragEnd.emit();
	}
	
	protected toggle() {
		this.isVisible.update(visible => !visible);
	}
	
	protected onClose() {
		this.close.emit();
	}
	
}
