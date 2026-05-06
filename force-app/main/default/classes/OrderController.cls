public with sharing class OrderController {
  @AuraEnabled(cacheable=true)
  public static List<Order__c> getOrders() {
    return [
      SELECT
        Id,
        Name,
        Customer_Name__c,
        Order_Status__c,
        Priority__c,
        Order_Date__c,
        Total_Weight_kg__c
      FROM Order__c
      ORDER BY Order_Date__c DESC
      LIMIT 50
    ];
  }

  @AuraEnabled
  public static void createShipmentForOrder(Id orderId) {
    OrderService.createShipmentsForOrder(orderId);
  }
}
