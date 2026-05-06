import { LightningElement, wire } from "lwc";
import getOrders from "@salesforce/apex/OrderController.getOrders";

const STORAGE_KEY = "logistics_order_list_views";
const DEFAULT_VIEW_KEY = "default_all";

const COLUMNS = [
  { label: "Order Number", fieldName: "Name", type: "text" },
  { label: "Customer", fieldName: "Customer_Name__c", type: "text" },
  { label: "Status", fieldName: "Order_Status__c", type: "text" },
  { label: "Priority", fieldName: "Priority__c", type: "text" },
  { label: "Order Date", fieldName: "Order_Date__c", type: "date" },
  { label: "Weight (kg)", fieldName: "Total_Weight_kg__c", type: "number" }
];

export default class OrderList extends LightningElement {
  columns = COLUMNS;
  allOrders = [];
  filteredOrders = [];
  selectedStatus = "All";
  statusOptions = [{ label: "All", value: "All" }];
  selectedViewKey = DEFAULT_VIEW_KEY;
  savedViews = [{ key: DEFAULT_VIEW_KEY, label: "All Orders", status: "All" }];
  isLoading = true;
  errorMessage;

  connectedCallback() {
    this.loadSavedViews();
  }

  @wire(getOrders)
  wiredOrders({ data, error }) {
    this.isLoading = false;
    if (data) {
      this.allOrders = data;
      this.errorMessage = null;
      this.statusOptions = [
        { label: "All", value: "All" },
        ...[...new Set(data.map((o) => o.Order_Status__c).filter(Boolean))].map((s) => ({ label: s, value: s }))
      ];
      this.applyFilter();
    } else if (error) {
      this.errorMessage = error?.body?.message || "Error loading orders";
      this.allOrders = [];
      this.filteredOrders = [];
    }
  }

  get hasRows() { return this.filteredOrders.length > 0; }
  get showEmpty() { return !this.isLoading && !this.errorMessage && !this.hasRows; }
  get filteredCountLabel() { return `${this.filteredOrders.length} orders`; }
  get viewOptions() { return this.savedViews.map((v) => ({ label: v.label, value: v.key })); }

  handleStatusChange(event) {
    this.selectedStatus = event.detail.value;
    this.applyFilter();
  }

  handleViewChange(event) {
    this.selectedViewKey = event.detail.value;
    const selectedView = this.savedViews.find((v) => v.key === this.selectedViewKey);
    this.selectedStatus = selectedView?.status || "All";
    this.applyFilter();
  }

  handleSaveView() {
    const name = window.prompt("Enter view name");
    if (!name) return;
    const key = `view_${Date.now()}`;
    this.savedViews = [...this.savedViews, { key, label: name.trim(), status: this.selectedStatus }];
    this.selectedViewKey = key;
    this.persistViews();
  }

  handleDeleteView() {
    if (this.selectedViewKey === DEFAULT_VIEW_KEY) return;
    this.savedViews = this.savedViews.filter((v) => v.key !== this.selectedViewKey);
    this.selectedViewKey = DEFAULT_VIEW_KEY;
    this.selectedStatus = "All";
    this.applyFilter();
    this.persistViews();
  }

  applyFilter() {
    this.filteredOrders =
      this.selectedStatus === "All"
        ? this.allOrders
        : this.allOrders.filter((o) => o.Order_Status__c === this.selectedStatus);
  }

  handleRowSelection(event) {
    const selected = event.detail.selectedRows?.[0];
    if (selected?.Id) {
      this.dispatchEvent(new CustomEvent("orderselected", { detail: { id: selected.Id } }));
    }
  }

  loadSavedViews() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        this.savedViews = [this.savedViews[0], ...parsed.filter((v) => v?.key && v?.label)];
      }
    } catch (e) {
      this.savedViews = [this.savedViews[0]];
    }
  }

  persistViews() {
    const userViews = this.savedViews.filter((v) => v.key !== DEFAULT_VIEW_KEY);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userViews));
  }
}
