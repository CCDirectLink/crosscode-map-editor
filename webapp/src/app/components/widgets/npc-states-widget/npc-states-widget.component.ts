import { Overlay } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, OnChanges, OnDestroy, OnInit, inject } from '@angular/core';

import { FlexModule } from '@angular/flex-layout/flex';
import { MatTooltip } from '@angular/material/tooltip';
import { EventArray } from '../../../models/events';
import { FACE8 } from '../../../services/phaser/entities/registry/npc';
import { OverlayRefControl } from '../../dialogs/overlay/overlay-ref-control';
import { OverlayService } from '../../dialogs/overlay/overlay.service';
import { AbstractWidget } from '../abstract-widget';
import { EventType, WMTypes } from '../event-widget/event-registry/abstract-event';
import { NpcStatesComponent } from './npc-states/npc-states.component';
import { Helper } from '../../../services/phaser/helper';

export interface NPCState {
	reactType: string;
	pageName?: string;
	face: keyof typeof FACE8;
	action?: EventType[];
	showFx?: WMTypes.Effect;
	hideFx?: WMTypes.Effect;
	permaFx?: WMTypes.Effect;
	hidden: boolean;
	door?: WMTypes.Entity;
	position?: {
		x: number;
		y: number;
		lvl: any;
		active?: boolean;
	};
	condition: string;
	config: string;
	event: EventArray;
}

@Component({
    selector: 'app-npcstates-widget',
    templateUrl: './npc-states-widget.component.html',
    styleUrls: ['./npc-states-widget.component.scss', '../widget.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FlexModule, MatTooltip]
})
export class NPCStatesWidgetComponent extends AbstractWidget implements OnInit, OnChanges, OnDestroy {
	private overlayService = inject(OverlayService);
	private overlay = inject(Overlay);

	
	npcStates: NPCState[] = [];
	private ref?: OverlayRefControl;
	
	override ngOnChanges(): void {
		super.ngOnChanges();
		this.npcStates = this.settings[this.key];
		if (!this.npcStates) {
			this.npcStates = [];
			this.settings[this.key] = this.npcStates;
		}
	}
	
	ngOnDestroy() {
		if (this.ref) {
			this.ref.close();
		}
	}
	
	open() {
		if (this.ref && this.ref.isOpen()) {
			return;
		}
		const obj = this.overlayService.open(NpcStatesComponent, {
			positionStrategy: this.overlay.position().global()
				.left('23vw')
				.top('calc(64px + 6vh / 2)'),
			hasBackdrop: true,
			disablePhaserInput: true
		});
		
		this.ref = obj.ref;
		
		obj.instance.states = Helper.copy(this.npcStates);
		
		obj.instance.exit.subscribe((v: any) => {
			obj.ref.close();
			this.settings[this.key] = v;
			this.npcStates = v;
			this.updateType(v);
		}, () => obj.ref.close());
	}
	
	
}
