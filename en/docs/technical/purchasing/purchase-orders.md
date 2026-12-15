---
title: "Fields of the Purchase Order Form Explained"
description: "Purchase orders can be converted to purchasing invoices, which will generate an invoice form initiatied with details matching the purchase order. During…"
name: "Purchase Orders"
order: 10
translation: "technical/purchasing/purchase-orders"
---

1.  **Issue Date** : The date when the purchase order is created. This is used for reference and tracking purposes.
2.  **Vendor** : The vendor from whom you are requesting to purchase. The purchase order will be linked to the vendor record and will inherit the vendor's details such as address, contact details, and other relevant information.
3.  **Inventory Store** : The inventory store to which the products will be delivered. This will be used as the default store when converting the purchase order to a purchasing invoice.
4.  **Products** : The list of products that are included in the purchase order. Each product has the following fields:
   1.  **Product Name** : The name of the product. Inherited from the product definition.
   2.  **Quantity** : The quantity of the product to be purchased.
   3.  **Unit Price** : The price of the product per unit. It will default to the product's defined purchase price and can be modified as needed. If a pricing policy exists for the vendor, it will be applied as the default instead of the product's defined purchase price. It can be modified as needed.
   4.  **Percent Discount** : The percentage discount to be applied to the product. If a pricing policy exists for the vendor, it will be applied as the default instead of the product's defined purchase price. It can be modified as needed.
   5.  **Amount Discount** : The amount discount to be applied to the product. If a pricing policy exists for the vendor, it will be applied as the default instead of the product's defined purchase price. It can be modified as needed.
   6.  **Subtotal** : The subtotal of the product after applying discounts and before tax. This is a calculated field that is updated automatically based on the product pricing.
   7.  **Tax Subtotal** : The tax amount calculated based on the product's tax type. This is a calculated field that is updated automatically based on the product pricing and tax type.
   8.  **Tax Included** : Whether the unit price includes tax. It will default to the product's defined tax settings, and can be modified as needed.
   9.  **Subtotal (Including Tax)** : The total price of the product including tax. This is a calculated field that is updated automatically based on the product pricing and tax type. You can modify this and it will be reverse-calculated to the unit price based on the current quantity and tax settings.
5.  **Total** : The total amount of all products in the purchase order including tax. This is a calculated field that is updated automatically based on the products list.

## Purchase Order Other Properties

1.  **Purchase Order Reference** : Automatically generated unique identifier based on your organization's settings.
2.  **Archive Status** : A purchase order can be marked as archived to indicate it's no longer active or relevant. This helps in managing old or rejected purchase orders without deleting them.
3.  **Organization Member** : The team member who created the purchase order. It is automatically populated by the system based on the user who created the purchase order. It is useful for reporting, permissions, and audit purposes.
4.  **Linked Invoice** : If the purchase order has been converted to a purchasing invoice, this will show the link to that purchasing invoice.

## Converting Purchase Orders to Purchasing Invoices

Purchase orders can be converted to purchasing invoices, which will generate an invoice form initiatied with details matching the purchase order. During conversion:

1. All product details, quantities, and prices are carried over to the new invoice form
2. The same vendor from the purchase order is linked to the new invoice form
3. The invoice is generated on today's date
4. The purchase order is linked to the new invoice for reference when it's created, and the original purchase order is marked as converted with a link to the new invoice

## Related Features

1. [Purchasing Pricing Policies](/en/docs/technical/purchasing/purchasing-pricing-policies/)
2. [Custom Fields](/en/docs/technical/features/custom-fields/)
3. [Custom Templates](/en/docs/technical/features/custom-templates/)
4. [Attachments](/en/docs/technical/features/attachments-library/)
5. [Comments](/en/docs/technical/features/comments/)
6. [Team Permissions](/en/docs/technical/features/team-roles/)
7. [Table Views](/en/docs/technical/features/table-views/)
