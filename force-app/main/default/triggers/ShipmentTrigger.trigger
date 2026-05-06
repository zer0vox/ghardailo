trigger ShipmentTrigger on Shipment__c(after insert, after update) {
  if (Trigger.isAfter) {
    if (Trigger.isInsert || Trigger.isUpdate) {
      OrderService.updateOrderStatusFromShipment(Trigger.new);
    }
  }
}
