import { AfterViewInit, Component, ElementRef, inject, OnDestroy, signal, viewChild } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import * as Phaser from 'phaser';

import { EditorView } from '../../../../models/editor-view';
import { GlobalEventsService } from '../../../../services/global-events.service';
import { FloatingWindowComponent } from '../floating-window.component';
import { TileSelectorScene } from './tile-selector.scene';


@Component({
	selector: 'app-tile-selector',
	templateUrl: './tile-selector.component.html',
	styleUrls: ['./tile-selector.component.scss'],
	imports: [FloatingWindowComponent],
	host: {
		'(window:resize)': 'onResize()'
	}
})
export class TileSelectorComponent implements AfterViewInit, OnDestroy {
	private display?: Phaser.Game;
	private scene?: TileSelectorScene;
	protected readonly hide = signal(false);
	
	private readonly content = viewChild<ElementRef<HTMLDivElement>>('content');
	
	constructor() {
		const globalEvents = inject(GlobalEventsService);
		const router = inject(Router);
		
		globalEvents.currentView.subscribe(view => this.hide.set(view !== EditorView.Layers));
		
		// TODO: floating windows should be handled globally
		router.events.subscribe(event => {
			if (event instanceof NavigationStart) {
				this.hide.set(event.url === '/3d');
			}
		});
	}
	
	ngAfterViewInit() {
		this.scene = new TileSelectorScene();
		this.display = new Phaser.Game({
			width: 400 * window.devicePixelRatio,
			height: 1200 * window.devicePixelRatio,
			type: Phaser.AUTO,
			parent: 'tile-selector-content',
			scale: {
				mode: Phaser.Scale.ScaleModes.NONE,
				zoom: 1 / window.devicePixelRatio,
			},
			render: {
				pixelArt: true,
			},
			zoom: 1,
			scene: [this.scene],
		});

		this.onResize();
	}
	
	ngOnDestroy() {
		this.display?.destroy(true);
	}
	
	onResize() {
		if (!this.display) {
			return;
		}
		this.display.scale.refresh();
		
		const scale = this.getScale();
		this.display.scale.resize(
			scale.width,
			scale.height,
		);
		this.display.scale.setZoom(1 / window.devicePixelRatio);
	}
	
	onDragEnd() {
		if (!this.display || !this.scene) {
			return;
		}
		
		this.scene.resize();
	}

	private getScale() {
		const rect = this.content()?.nativeElement.getBoundingClientRect();
		if (!rect) {
			return {
				width: 400 * window.devicePixelRatio,
				height: 1200 * window.devicePixelRatio,
			};
		}
		return {
			width: rect.width * window.devicePixelRatio,
			height: rect.height * window.devicePixelRatio,
		};
	}
}
