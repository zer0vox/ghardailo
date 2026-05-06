public with sharing class OrderService {
  /**
   * Creates shipments for an order based on the order details
   */
  public static void createShipmentsForOrder(Id orderId) {
    Order__c order = [
      SELECT
        Id,
        Name,
        Customer_Name__c,
        Origin_Address__c,
        Destination_Address__c,
        Total_Weight_kg__c,
        Priority__c,
        Order_Date__c
      FROM Order__c
      WHERE Id = :orderId
    ];

    // Create shipment
    Shipment__c shipment = new Shipment__c(
      Order__c = orderId,
      Shipment_Status__c = 'Pending',
      Expected_Delivery_Date__c = order.Order_Date__c.addDays(3),
      Weight_kg__c = order.Total_Weight_kg__c,
      Package_Count__c = 1, // Simplified
      Shipment_Notes__c = 'Shipment for Order ' + order.Name
    );

    insert shipment;
  }

  /**
   * Updates order status based on shipment status
   */
  public static void updateOrderStatusFromShipment(
    List<Shipment__c> shipments
  ) {
    Set<Id> orderIds = new Set<Id>();
    for (Shipment__c shipment : shipments) {
      if (shipment.Order__c != null) {
        orderIds.add(shipment.Order__c);
      }
    }

    Map<Id, Order__c> ordersToUpdate = new Map<Id, Order__c>();

    for (Id orderId : orderIds) {
      List<Shipment__c> orderShipments = [
        SELECT Id, Shipment_Status__c
        FROM Shipment__c
        WHERE Order__c = :orderId
      ];

      Boolean allShipped = true;
      Boolean anyDelivered = false;

      for (Shipment__c ship : orderShipments) {
        if (ship.Shipment_Status__c != 'Delivered') {
          allShipped = false;
        }
        if (ship.Shipment_Status__c == 'Delivered') {
          anyDelivered = true;
        }
      }

          Order__c order = new Order__c(Id = orderId);
    if (allShipped) {
        order.Order_Status__c = 'Delivered';    // ✅
    } else if (anyDelivered) {
        order.Order_Status__c = 'Processing';   // ✅ replaces 'Partially Delivered'
    } else if (!orderShipments.isEmpty()) {
        order.Order_Status__c = 'Shipped';      // ✅ replaces 'In Transit'
    }

      if (order.Order_Status__c != null) {
        ordersToUpdate.put(orderId, order);
      }
    }

    if (!ordersToUpdate.isEmpty()) {
      update ordersToUpdate.values();
    }
  }
}
