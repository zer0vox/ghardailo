import { LightningElement, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import { publish, MessageContext } from 'lightning/messageService';
import getDispatches from '@salesforce/apex/DispatchController.getDispatches';
import updateDispatchStatus from '@salesforce/apex/DispatchController.updateDispatchStatus';
import DISPATCH_SELECTED from '@salesforce/messageChannel/DispatchSelected__c';

const STATUSES = ['Scheduled', 'En Route', 'Completed', 'Cancelled'];

export default class DispatchBoard extends LightningElement {
    dispatches = [];
    wiredResult;
    draggingId;
    isLoading = true;
    @wire(MessageContext) messageContext;

    @wire(getDispatches)
    wiredDispatches(result) {
        this.wiredResult = result;
        const { data, error } = result;
        this.isLoading = false;
        if (data) {
            this.dispatches = data.map((d) => ({
                ...d,
                shipmentName: d.Shipment__r?.Name || '-',
                driverName: d.Driver__r?.Name || '-',
                pickupTime: d.Scheduled_Pickup_Time__c
                    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(d.Scheduled_Pickup_Time__c))
                    : '-'
            }));
        } else if (error) {
            this.dispatches = [];
            this.dispatchEvent(new ShowToastEvent({ title: 'Logistics Error', message: error?.body?.message || 'Unable to load dispatch board data.', variant: 'error' }));
        }
    }

    get columns() {
        return STATUSES.map((status) => {
            const items = this.dispatches.filter((d) => d.Dispatch_Status__c === status);
            return { status, items, count: items.length };
        });
    }

    handleDragStart(event) { this.draggingId = event.currentTarget.dataset.id; }
    handleDragOver(event) { event.preventDefault(); }
    handleCardClick(event) {
        const dispatchId = event.currentTarget.dataset.id;
        publish(this.messageContext, DISPATCH_SELECTED, { dispatchId });
    }

    async handleDrop(event) {
        event.preventDefault();
        const newStatus = event.currentTarget.dataset.status;
        if (!this.draggingId || !newStatus) return;
        try {
            this.isLoading = true;
            await updateDispatchStatus({ recordId: this.draggingId, newStatus });
            this.dispatchEvent(new ShowToastEvent({ title: 'Dispatch Updated', message: `Status moved to ${newStatus}.`, variant: 'success' }));
            await refreshApex(this.wiredResult);
        } catch (error) {
            this.dispatchEvent(new ShowToastEvent({ title: 'Update Failed', message: error?.body?.message || 'Could not update dispatch status.', variant: 'error' }));
        } finally {
            this.draggingId = null;
            this.isLoading = false;
        }
    }
}
