import { LightningElement, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import getActiveDispatchesCount from '@salesforce/apex/LogisticsDashboardController.getActiveDispatchesCount';
import getPendingOrdersCount from '@salesforce/apex/LogisticsDashboardController.getPendingOrdersCount';
import getDriversOnRouteCount from '@salesforce/apex/LogisticsDashboardController.getDriversOnRouteCount';
import getDeliveredTodayCount from '@salesforce/apex/LogisticsDashboardController.getDeliveredTodayCount';

const REFRESH_INTERVAL_MS = 45000;
const STALE_AFTER_MS = 90000;

export default class LogisticsDashboard extends LightningElement {
    activeDispatches = 0;
    pendingOrders = 0;
    driversOnRoute = 0;
    deliveredToday = 0;
    activeDispatchesWire;
    pendingOrdersWire;
    driversOnRouteWire;
    deliveredTodayWire;
    refreshTimer;
    staleTimer;
    lastUpdated;
    isStale = false;

    @wire(getActiveDispatchesCount)
    wiredActiveDispatches(result) {
        this.activeDispatchesWire = result;
        this.activeDispatches = result.data ?? 0;
        if (result.data !== undefined) this.markFresh();
    }

    @wire(getPendingOrdersCount)
    wiredPendingOrders(result) {
        this.pendingOrdersWire = result;
        this.pendingOrders = result.data ?? 0;
        if (result.data !== undefined) this.markFresh();
    }

    @wire(getDriversOnRouteCount)
    wiredDriversOnRoute(result) {
        this.driversOnRouteWire = result;
        this.driversOnRoute = result.data ?? 0;
        if (result.data !== undefined) this.markFresh();
    }

    @wire(getDeliveredTodayCount)
    wiredDeliveredToday(result) {
        this.deliveredTodayWire = result;
        this.deliveredToday = result.data ?? 0;
        if (result.data !== undefined) this.markFresh();
    }

    connectedCallback() {
        this.refreshTimer = setInterval(() => this.refreshKpis(), REFRESH_INTERVAL_MS);
        this.staleTimer = setInterval(() => {
            this.isStale = this.lastUpdated ? Date.now() - this.lastUpdated.getTime() > STALE_AFTER_MS : true;
        }, 5000);
    }

    disconnectedCallback() {
        if (this.refreshTimer) clearInterval(this.refreshTimer);
        if (this.staleTimer) clearInterval(this.staleTimer);
    }

    async refreshKpis() {
        await Promise.all([
            this.activeDispatchesWire ? refreshApex(this.activeDispatchesWire) : Promise.resolve(),
            this.pendingOrdersWire ? refreshApex(this.pendingOrdersWire) : Promise.resolve(),
            this.driversOnRouteWire ? refreshApex(this.driversOnRouteWire) : Promise.resolve(),
            this.deliveredTodayWire ? refreshApex(this.deliveredTodayWire) : Promise.resolve()
        ]);
    }

    handleManualRefresh() {
        this.refreshKpis();
    }

    markFresh() {
        this.lastUpdated = new Date();
        this.isStale = false;
    }

    get lastUpdatedLabel() {
        if (!this.lastUpdated) return 'Loading...';
        return new Intl.DateTimeFormat('en-US', { timeStyle: 'medium' }).format(this.lastUpdated);
    }

    get tiles() {
        return [
            { key: 'activeDispatches', label: 'Active Dispatches', value: this.activeDispatches, icon: 'utility:arrowup', tileClass: 'tile deep' },
            { key: 'pendingOrders', label: 'Pending Orders', value: this.pendingOrders, icon: 'utility:arrowup', tileClass: 'tile azure' },
            { key: 'driversOnRoute', label: 'Drivers On Route', value: this.driversOnRoute, icon: 'utility:arrowup', tileClass: 'tile midnight' },
            { key: 'deliveredToday', label: 'Delivered Today', value: this.deliveredToday, icon: 'utility:arrowup', tileClass: 'tile navy' }
        ];
    }
}
