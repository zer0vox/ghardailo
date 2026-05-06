import { LightningElement, api } from 'lwc';
const ACTIVE = new Set(['active', 'on route']);
export default class LiveStatus extends LightningElement {
  @api status;
  @api label;
  get displayLabel() { return this.label || 'Status'; }
  get dotClass() {
    const s = (this.status || '').toLowerCase();
    return `dot ${ACTIVE.has(s) ? 'on' : 'off'}`;
  }
}