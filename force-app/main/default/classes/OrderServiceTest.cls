@isTest
public class OrderServiceTest {
  @TestSetup
  static void makeData() {
    // Create test Account
    Account testAccount = new Account(
      Name = 'Test Account',
      Phone = '(555) 123-4567'
    );
    insert testAccount;

    // Create test Order
    Order__c testOrder = new Order__c(
      Account__c = testAccount.Id,
      Customer_Name__c = 'Test Customer',
      Customer_Phone__c = '(555) 123-4567',
      Order_Status__c = 'New',
      Priority__c = 'Standard',
      Order_Date__c = Date.today(),
      Total_Weight_kg__c = 100
    );
    insert testOrder;
  }

  @isTest
  static void testCreateShipmentsForOrder() {
    Order__c testOrder = [SELECT Id FROM Order__c LIMIT 1];

    Test.startTest();
    OrderService.createShipmentsForOrder(testOrder.Id);
    Test.stopTest();

    List<Shipment__c> shipments = [
      SELECT Id, Order__c, Shipment_Status__c
      FROM Shipment__c
      WHERE Order__c = :testOrder.Id
    ];
    System.assertEquals(1, shipments.size(), 'One shipment should be created');
    System.assertEquals(
      'Pending',
      shipments[0].Shipment_Status__c,
      'Shipment status should be Pending'
    );
  }

  @isTest
  static void testUpdateOrderStatusFromShipment() {
    Order__c testOrder = [SELECT Id FROM Order__c LIMIT 1];

    // Create shipment
    Shipment__c shipment = new Shipment__c(
      Order__c = testOrder.Id,
      Shipment_Status__c = 'Delivered',
      Weight_kg__c = 100
    );
    insert shipment;

    Test.startTest();
    OrderService.updateOrderStatusFromShipment(
      new List<Shipment__c>{ shipment }
    );
    Test.stopTest();

    Order__c updatedOrder = [
      SELECT Order_Status__c
      FROM Order__c
      WHERE Id = :testOrder.Id
    ];
    System.assertEquals(
      'Delivered',
      updatedOrder.Order_Status__c,
      'Order status should be updated to Delivered'
    );
  }
}