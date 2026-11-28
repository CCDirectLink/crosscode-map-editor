import { Label } from '../../../../models/events';
import { AbstractEvent, EventType } from './abstract-event';
import { DefaultEvent } from './default-event';

export interface ShowModalChoiceData extends EventType {
    [key: number]: AbstractEvent<any>[];

    text: Label;
    options: {
        label: Label;
    }[];
}

export class ShowModalChoice extends DefaultEvent<ShowModalChoiceData> {
    override getBranchNames(): string[] | undefined {
        return Object.keys(this.data.options);
    }

    override update() {
        this.children = [];
        this.info = this.combineStrings(
            this.getTypeString('#7774e8'),
            this.getPropString('text', this.getProcessedText(this.data.text))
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
            text: {},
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
