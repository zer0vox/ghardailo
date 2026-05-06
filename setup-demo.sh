#!/bin/bash

# Demo Setup Script for Logistics Management System
# This script helps set up the demo environment quickly

echo "🚀 Setting up Logistics Management System Demo"
echo "=============================================="

# Check if SFDX is installed
if ! command -v sfdx &> /dev/null; then
    echo "❌ Salesforce CLI not found. Please install it first."
    exit 1
fi

# Create scratch org
echo "📦 Creating scratch org..."
sfdx force:org:create -f config/project-scratch-def.json -a logistics-demo --setdefaultusername

# Push source code
echo "⬆️  Pushing source code..."
sfdx force:source:push -u logistics-demo

# Import sample data
echo "📊 Importing sample data..."
sfdx force:data:tree:import -f data/Account.csv -u logistics-demo
sfdx force:data:tree:import -f data/Order__c.csv -u logistics-demo
sfdx force:data:tree:import -f data/Driver__c.csv -u logistics-demo

# Assign permission set
echo "🔐 Assigning permissions..."
sfdx force:user:permset:assign -n Logistics_User -u logistics-demo

# Open org
echo "🌐 Opening Salesforce org..."
sfdx force:org:open -u logistics-demo

echo "✅ Demo setup complete!"
echo ""
echo "📋 Demo Script:"
echo "1. Create an Opportunity and set it to 'Closed Won'"
echo "2. Navigate to Orders tab to see auto-created order"
echo "3. Use the Order List Lightning component to view orders"
echo "4. Click 'Create Shipment' on an order"
echo "5. Update shipment status to see order status change"