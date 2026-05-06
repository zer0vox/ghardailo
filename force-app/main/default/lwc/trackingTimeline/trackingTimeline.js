import { LightningElement, api, wire } from 'lwc';
import { subscribe, unsubscribe, MessageContext } from 'lightning/messageService';
import getTrackingEvents from '@salesforce/apex/TrackingController.getTrackingEvents';
import getDispatches from '@salesforce/apex/DispatchController.getDispatches';
import DISPATCH_SELECTED from '@salesforce/messageChannel/DispatchSelected__c';

const DOT_CLASS_MAP = {
    Delivered: 'dot dot-green',
    Exception: 'dot dot-red',
    'In Transit': 'dot dot-orange'
};

export default class TrackingTimeline extends LightningElement {
    @api dispatchId;
    @api recordId;
    selectedDispatchId;
    events = [];
    dispatchOptions = [];
    isLoading = true;
    errorMessage;
    subscription;
    @wire(MessageContext) messageContext;

    get effectiveDispatchId() { return this.selectedDispatchId || this.dispatchId || this.recordId; }

    connectedCallback() {
        this.selectedDispatchId = this.dispatchId || this.recordId;
        this.subscription = subscribe(this.messageContext, DISPATCH_SELECTED, (message) => {
            this.selectedDispatchId = message?.dispatchId;
            this.isLoading = true;
        });
    }

    disconnectedCallback() {
        if (this.subscription) {
            unsubscribe(this.subscription);
            this.subscription = null;
        }
    }

    @wire(getTrackingEvents, { dispatchId: '$effectiveDispatchId' })
    wiredEvents({ data, error }) {
        this.isLoading = false;
        if (data) {
            this.errorMessage = null;
            this.events = [...data]
                .sort((a, b) => new Date(a.Event_Timestamp__c) - new Date(b.Event_Timestamp__c))
                .map((event) => ({
                    ...event,
                    dotClass: DOT_CLASS_MAP[event.Event_Status__c] || 'dot dot-blue',
                    locationText: event.Location__c ? `Location: ${event.Location__c}` : 'Location: -',
                    notesText: event.Event_Notes__c ? `Notes: ${event.Event_Notes__c}` : 'Notes: -',
                    formattedTimestamp: event.Event_Timestamp__c
                        ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(event.Event_Timestamp__c))
                        : ''
                }));
        } else if (error) {
            this.errorMessage = error?.body?.message || 'Error loading tracking events';
            this.events = [];
        }
    }

    @wire(getDispatches)
    wiredDispatches({ data }) {
        if (!data) return;
        this.dispatchOptions = data.map((d) => ({ label: d.Name, value: d.Id }));
    }

    handleDispatchChange(event) {
        this.selectedDispatchId = event.detail.value;
        this.isLoading = true;
    }

    get hasEvents() { return this.events.length > 0; }
    get showEmpty() { return !this.isLoading && !this.errorMessage && !this.hasEvents; }
}
