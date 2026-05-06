# Logistics Management System

A Salesforce application for managing orders, shipments, drivers, and tracking events in a logistics operation.

## Features

- **Order Management**: Automatic order creation from closed-won opportunities
- **Shipment Tracking**: Create and track shipments for orders
- **Driver Management**: Manage driver information and vehicle details
- **Real-time Status Updates**: Automatic order status updates based on shipment progress

## Demo Setup

### Prerequisites

- Salesforce DX CLI installed
- Access to a Salesforce org (Scratch Org or Developer Edition)

### Quick Setup

1. Clone this repository
2. Authorize your org: `sfdx auth:web:login`
3. Create a scratch org: `sfdx force:org:create -f config/project-scratch-def.json -a logistics-demo`
4. Push the code: `sfdx force:source:push -u logistics-demo`
5. Load sample data: `sfdx force:data:tree:import -f data/*.csv -u logistics-demo`
6. Assign permission set: `sfdx force:user:permset:assign -n Logistics_User -u logistics-demo`
7. Open the org: `sfdx force:org:open -u logistics-demo`

### Demo Script

#### For Business Stakeholders

1. **Show Order Creation**: Create an Opportunity and close it as "Closed Won" to demonstrate automatic order creation
2. **Display Order List**: Use the Order List Lightning component to show all orders
3. **Create Shipments**: Click "Create Shipment" on an order to generate shipment records
4. **Track Status**: Update shipment status to see automatic order status updates

#### For End Users (Dispatchers/Coordinators)

1. **Order Dashboard**: View all orders with their current status and priorities
2. **Shipment Management**: Create shipments and assign drivers
3. **Driver Availability**: Check driver status and vehicle information
4. **Tracking Events**: Monitor shipment progress through tracking events

### Key Objects

- **Order\_\_c**: Customer orders with shipping details
- **Shipment\_\_c**: Individual shipments linked to orders
- **Driver\_\_c**: Driver information and vehicle details
- **Dispatch\_\_c**: Dispatch assignments
- **Tracking_Event\_\_c**: GPS and status tracking events

### Automation

- Opportunities automatically create orders when closed won
- Shipments update order status based on delivery progress
- Email notifications for status changes (configurable)

## Development

### Testing

Run unit tests: `npm run test:unit`

### Code Quality

- ESLint for Lightning Web Components
- Prettier for code formatting
- Husky pre-commit hooks

## Support

For questions about this demo, contact the development team.

Do you want to deploy a set of changes, or create a self-contained application? Choose a [development model](https://developer.salesforce.com/tools/vscode/en/user-guide/development-models).

## Configure Your Salesforce DX Project

The `sfdx-project.json` file contains useful configuration information for your project. See [Salesforce DX Project Configuration](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_ws_config.htm) in the _Salesforce DX Developer Guide_ for details about this file.

## Read All About It

- [Salesforce Extensions Documentation](https://developer.salesforce.com/tools/vscode/)
- [Salesforce CLI Setup Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_setup.meta/sfdx_setup/sfdx_setup_intro.htm)
- [Salesforce DX Developer Guide](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_intro.htm)
- [Salesforce CLI Command Reference](https://developer.salesforce.com/docs/atlas.en-us.sfdx_cli_reference.meta/sfdx_cli_reference/cli_reference.htm)
