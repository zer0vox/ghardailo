public with sharing class LogisticsDashboardController {
    @AuraEnabled(cacheable=true)
    public static Integer getActiveDispatchesCount() {
        return [SELECT COUNT() FROM Dispatch__c WHERE Dispatch_Status__c = 'En Route'];
    }

    @AuraEnabled(cacheable=true)
    public static Integer getPendingOrdersCount() {
        return [SELECT COUNT() FROM Order__c WHERE Order_Status__c IN ('New', 'Processing')];
    }

    @AuraEnabled(cacheable=true)
    public static Integer getDriversOnRouteCount() {
        return [
            SELECT COUNT()
            FROM Driver__c
            WHERE Driver_Status__c = 'Active'
            AND Id IN (SELECT Driver__c FROM Dispatch__c WHERE Dispatch_Status__c = 'En Route' AND Driver__c != null)
        ];
    }

    @AuraEnabled(cacheable=true)
    public static Integer getDeliveredTodayCount() {
        return [SELECT COUNT() FROM Shipment__c WHERE Actual_Delivery_Date__c = TODAY];
    }
}