import { Label, Person } from '../../../../models/events';
import { AbstractEvent, EventType } from './abstract-event';
import { DefaultEvent } from './default-event';

export interface ShowChoiceData extends EventType {
	[key: number]: AbstractEvent<any>[];
	
	person: Person;
	options: {
		label: Label;
		activeCondition: any;
	}[];
	columns: number;
	forceWidth: number;
}

export class ShowChoice extends DefaultEvent<ShowChoiceData> {
	override getBranchNames(): string[] | undefined {
		return Object.keys(this.data.options);
	}
	
	override update() {
		this.children = [];
		this.info = this.combineStrings(
			this.getTypeString('#7ea3ff'),
			this.getPropString('person', this.data.person.person + '>&#8203;' + this.data.person.expression)
		);
		
		this.data.options.forEach((option, index) => {
			this.children[index] = {
				title: this.getColoredString('Choice: ', '#838383') + this.getProcessedText(option.label),
				events: this.data[index] || [],
				draggable: false
			};
		});
	}
	
	protected override generateNewDataInternal() {
		return {
			person: {},
			options: [{
				label: {
					en_US: 'Choice 1'
				}
			}, {
				label: {
					en_US: 'Choice 2'
				}
			}]
		};
	}
}
