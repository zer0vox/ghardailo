import { LightningElement, api } from 'lwc';

const STATUS_CLASS_MAP = {
    order: { New: 'badge-blue', Processing: 'badge-orange', Shipped: 'badge-purple', Delivered: 'badge-green', Cancelled: 'badge-red' },
    shipment: {
        Pending: 'badge-gray', 'Ready to Ship': 'badge-blue', 'In Transit': 'badge-orange',
        'Out for Delivery': 'badge-purple', Delivered: 'badge-green', Failed: 'badge-red', Returned: 'badge-gray'
    },
    dispatch: { Scheduled: 'badge-blue', 'En Route': 'badge-orange', Completed: 'badge-green', Cancelled: 'badge-red' }
};

export default class StatusBadge extends LightningElement {
    @api status;
    @api objectType;

    get displayStatus() { return this.status || 'Unknown'; }
    get badgeClass() {
        const typeKey = (this.objectType || '').toLowerCase();
        const colorClass = STATUS_CLASS_MAP[typeKey]?.[this.status] || 'badge-gray';
        return `slds-badge badge ${colorClass}`;
    }
}