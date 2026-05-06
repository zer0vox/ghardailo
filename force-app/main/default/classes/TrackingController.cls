public with sharing class TrackingController {
    @AuraEnabled(cacheable=true)
    public static List<Tracking_Event__c> getTrackingEvents(String dispatchId) {
        if (String.isBlank(dispatchId)) {
            return new List<Tracking_Event__c>();
        }

        return [
            SELECT Id, Event_Status__c, Event_Timestamp__c, Location__c, Event_Notes__c, Dispatch__c
            FROM Tracking_Event__c
            WHERE Dispatch__c = :dispatchId
            ORDER BY Event_Timestamp__c ASC
        ];
    }
}