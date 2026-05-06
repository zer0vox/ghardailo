public with sharing class DispatchController {
    @AuraEnabled(cacheable=true)
    public static List<Dispatch__c> getDispatches() {
        return [
            SELECT Id, Name, Dispatch_Status__c, Scheduled_Pickup_Time__c, Shipment__r.Name, Driver__r.Name
            FROM Dispatch__c
            ORDER BY Scheduled_Pickup_Time__c ASC
            LIMIT 200
        ];
    }

    @AuraEnabled
    public static void updateDispatchStatus(Id recordId, String newStatus) {
        if (recordId == null || String.isBlank(newStatus)) {
            throw new AuraHandledException('recordId and newStatus are required.');
        }
        Dispatch__c dispatchRecord = new Dispatch__c(Id = recordId, Dispatch_Status__c = newStatus);
        update dispatchRecord;
    }
}