trigger OpportunityToOrderTrigger on Opportunity(after update) {
  // Only process opportunities that have just been closed/won
  List<Order__c> ordersToCreate = new List<Order__c>();
  Set<Id> accountIds = new Set<Id>();

  for (Opportunity opp : Trigger.new) {
    // Check if opportunity just changed to Closed Won
    Opportunity oldOpp = Trigger.oldMap.get(opp.Id);

    if (
      opp.IsWon &&
      opp.StageName == 'Closed Won' &&
      (!oldOpp.IsWon || oldOpp.StageName != 'Closed Won')
    ) {
      accountIds.add(opp.AccountId);
    }
  }

  // Query accounts to get customer details
  Map<Id, Account> accountMap = new Map<Id, Account>(
    [SELECT Id, Name, Phone FROM Account WHERE Id IN :accountIds]
  );

  for (Opportunity opp : Trigger.new) {
    // Check if opportunity just changed to Closed Won
    Opportunity oldOpp = Trigger.oldMap.get(opp.Id);

    if (
      opp.IsWon &&
      opp.StageName == 'Closed Won' &&
      (!oldOpp.IsWon || oldOpp.StageName != 'Closed Won')
    ) {
      Account acc = accountMap.get(opp.AccountId);

      // Create order from opportunity using available fields
      Order__c newOrder = new Order__c(
        Account__c = opp.AccountId,
        Customer_Name__c = (acc != null) ? acc.Name : opp.Name,
        Customer_Phone__c = (acc != null) ? acc.Phone : '',
        Order_Date__c = Date.today(),
        Order_Status__c = 'New',
        Priority__c = (opp.Amount > 50000) ? 'Urgent' : 'Standard',
        Total_Weight_kg__c = 0,
        Special_Instructions__c = 'Auto-created from Opportunity: ' + opp.Name
      );

      ordersToCreate.add(newOrder);
    }
  }

  // Insert orders if any were created
  if (!ordersToCreate.isEmpty()) {
    try {
      insert ordersToCreate;
      System.debug(
        'Successfully created ' +
          ordersToCreate.size() +
          ' orders from opportunities'
      );
    } catch (DmlException e) {
      System.debug('Error creating orders: ' + e.getMessage());
      // In production, you might want to send email notification or log to a custom object
    }
  }
}