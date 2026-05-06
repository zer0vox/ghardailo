@echo off
REM Demo Setup Script for Logistics Management System
REM This script helps set up the demo environment quickly

echo 🚀 Setting up Logistics Management System Demo
echo ==============================================

REM Check if SFDX is installed
sfdx --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Salesforce CLI not found. Please install it first.
    pause
    exit /b 1
)

REM Create scratch org
echo 📦 Creating scratch org...
sfdx force:org:create -f config/project-scratch-def.json -a logistics-demo --setdefaultusername

REM Push source code
echo ⬆️  Pushing source code...
sfdx force:source:push -u logistics-demo

REM Import sample data
echo 📊 Importing sample data...
sfdx force:data:tree:import -f data/Account.csv -u logistics-demo
sfdx force:data:tree:import -f data/Order__c.csv -u logistics-demo
sfdx force:data:tree:import -f data/Driver__c.csv -u logistics-demo

REM Assign permission set
echo 🔐 Assigning permissions...
sfdx force:user:permset:assign -n Logistics_User -u logistics-demo

REM Open org
echo 🌐 Opening Salesforce org...
sfdx force:org:open -u logistics-demo

echo ✅ Demo setup complete!
echo.
echo 📋 Demo Script:
echo 1. Create an Opportunity and set it to 'Closed Won'
echo 2. Navigate to Orders tab to see auto-created order
echo 3. Use the Order List Lightning component to view orders
echo 4. Click 'Create Shipment' on an order
echo 5. Update shipment status to see order status change

pause