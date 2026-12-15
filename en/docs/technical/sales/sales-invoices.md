---
title: "Fields of the Sales Invoice Form Explained"
description: "In general, an invoice will create atleast 3 transactions, and may generate more depending on the products contained in the invoice."
name: "Sales Invoices"
order: 4
translation: "technical/sales/sales-invoices"
---

1.  **Invoice Type** : The type of invoice to be created. It can be "Simple" or "Standard". This is in reference to ZATCA's types of invoices for "Simplified Tax Invoice" and "Standard Tax Invoice" respectively. Usually a "Standard Tax Invoice" is used for business to business transactions, and a "Simplified Tax Invoice" is used for business to customer transactions.
2.  **Payment Terms** : It can be "Cash" or "Credit". This is in reference to the payment terms of the invoice. Usually a "Cash" invoice is used for cash transactions (paid in full upfront), and a "Credit" invoice is used for credit transactions (paid partially or on a later date). Cash invoices always generate a matching sales receipt, while credit invoices do not.
3.  **Has Down Payment** : This can be used with credit invoices to indicate if the invoice has a down payment. If it is checked, the invoice form will display the receipt form so you can record the down payment.
4.  **Issue Date** : The date of the invoice. This is the primary date used to record all the invoice related transactions on the general ledger. It will always default to today's date, but can be manually changed but may be configured to restrict the date to be within a certain range based on your organization's settings.
5.  **Due Date** : The date when the invoice is due. This is the date when the customer is expected to pay the invoice. It will always default as 30 days from the issue date, but can be manually changed. This date is purely used to track payment status and is not used for any accounting transactions.
6.  **Delivery Date** : The date when the invoice was delivered to the customer. This is purely used to display the delivery date on the invoice. It is not used for any accounting transactions or other purposes.
7.  **Customer** : The customer to whom the invoice is issued. The invoice will be linked to the customer record and will inherit the customer's details such as address, contact details, and other relevant information. Once the invoice is created, the customer details are saved as a snapshot on the invoice at the time of creation, future edits to customer details do not change past invoices.
8.  **Inventory Store** : The inventory store from which the invoice was issued. This is used to determine where to deduct the inventory from when the invoice is confirmed. It will default to the default inventory store set in the organization's settings. It can also override the address details of the organization if the store has an address provided.
9.  **Invoice Products** : The list of products that are included in the invoice. Each product added to the invoice is linked to its original definition and inherits certain values and defaults, some of which can be changed at the time of creating the invoice. Each product has the following fields:
   1.  **Product Name** : The name of the product. Inherited from the product definition. The product name is a snapshot of the product definition at the time of creating the invoice.
   2.  **Quantity** : The quantity of the product to be sold. It usually defaults to one, and can be modified as needed. The quantity field precision allows up to 16 digits before the decimal point and 12 digits after the decimal point.
   3.  **Unit Price** : The price of the product per unit. It will default to the product's defined sale price and can be modified as needed. One way to override the default price is via the pricing policy feature.
   4.  **Percent Discount** : The percentage discount to be applied to the product. It will default to 0, and can be modified as needed. One way to override the default discount is via the pricing policy feature.
   5.  **Amount Discount** : The amount discount to be applied to the product. This is a discount on the unit price of the product. It will default to 0, and can be modified as needed. One way to override the default discount is via the pricing policy feature.
   6.  **Subtotal** : This is the subtotal of the product price after applying the discounts and before the tax is applied. This field is calculated automatically based on the unit price, quantity, percent discount, and amount discount and cannot be modified manually.
   7.  **Tax Subtotal** : The tax to be applied to the product. This is calculated based on the sales tax type attached to the product definition. The tax type name is inherited as a snapshot from the product definition at the time of creating the invoice. The tax amount is calculated based on the subtotal and the tax type.
   8.  **Tax Included** : The checkbox can be used to indicate if the original price of the product included the tax. This is used to calculate the tax amount and the total amount of the product. It will default to the product definition's tax included setting.
   9.  **Subtotal (Including Tax)** : This is the total price of the product after applying the discounts and the tax. This field is calculated automatically based on the subtotal and the tax amount. It can be modified as needed and it will automatically recalculate the unit price based on the product quantity and tax.
10.  **Total** : The total of the invoice products. This field is calculated automatically based on the subtotals (including tax) of all the invoice products. It cannot be modified manually.
11.  **Transaction Note** : This is a text field to add any notes or description about the invoice. This is optional and purely for reference purposes. It does not show up on the printed invoice, only shows up on the general ledger and account statements of the related transactions.

## Sales Invoices other properties

1.  **Invoice Reference** : This is automatically generated by arodoo based on your organization counters settings. It is only generated after the invoice is confirmed for the first time. It is a unique identifier for the invoice in the organization.
2.  **Confirmation Status** : This is used to track the status of the invoice. It can be "Draft" or "Confirmed". This is a common approach across all transactions in arodoo. Confirmed state can influence if it shows up in reports by default or not, as reports can be filtered based on the confirmation status. Sales invoices are a special case in arodoo where it is not possible to "Unconfirm" an invoice once it is confirmed, due to regulatory requirements on arodoo as an entity that operates according to the regulations of Saudi Arabia. If you need to "remove" or amend a confirmed invoice, you must do so by performing the necessary refund operations to reverse all the transactions and creating a new invoice. arodoo provides a shortcut for invoices to perform a "quick refund" for confirmed invoices.
3.  **Organization Member** : This is the organization team member who created the invoice. It is automatically populated by the system based on the user who created the invoice. It is useful in reporting, permissions, and audit purposes.
4.  **Point of Sale** : This is populated by linking the point of sale from which the invoice was created, if it was created from a point of sale terminal and not the main arodoo application. This is useful in reporting and audit purposes.
5.  **Linked Sales Quotation** : This is a link to the original sales quotation that was used to create the invoice. It is automatically populated if the invoice was created via converting a sales quotation.
6.  **Linked Receipts** : To track the payment status of the invoice. In arodoo, receipts are separate records that can be created independently of invoices. Invoices can be linked to receipts to track the payment of the invoice. This is done automatically when you create receipts during the invoice creation or from within an invoice page. Linking receipts updates the calculation of "remaining amount" on the invoice. A receipt can be linked fully or partially to an invoice. An invoice can be linked to multiple receipts, and a receipt can be linked to multiple invoices.
7.  **Linked Credit** : To track the payment status of the invoice. In arodoo, credit notes are separate records that can be created independently of invoices. A credit notes "available credit" can be linked to discount the due amount of the invoice. Similar to how receipts are linked to count as payment for the receipt.
8.  **Refunds** : An invoice refund is processed as a credit note. Which is a separate transaction that can be created from within an invoice page. It can be a full or partial refund of the invoice. And can have a different date than the invoice. A return credit note is linked to a single invoice. A return credit note's credit can then be used to either settle the due amount on the invoice, or it can be used to issue a refund receipt to the customer.

## Transactions Generated by Sales Invoices

In general, an invoice will create atleast 3 transactions, and may generate more depending on the products contained in the invoice.

Core Transactions that are expected to be created by a sales invoice are:

1.  **Accounts Receivable** : A debit transaction is created on the accounts receivable account of the customer.
2.  **Revenue** : A credit transaction is created on the revenue account of each product in the invoice.
3.  **Tax** : A credit transaction is created on the sales tax type account of each product in the invoice.
4.  **Inventory** : If the created invoice is for a product that is tracked in inventory, a credit transaction is created on the inventory account of the inventory store linked to the invoice, and a debit transaction is created on the cost of goods sold account linked to the product definition.

## Related Features

1. [Inventory Tracking](/en/docs/technical/features/inventory-tracking/)
2. [Tax Types](/en/docs/technical/features/tax-types/)
3. [Sales Pricing Policies](/en/docs/technical/sales/sales-pricing-policies/)
4. [Reporting Dimensions](/en/docs/technical/accounting/reporting-dimensions/)
5. [Custom Fields](/en/docs/technical/features/custom-fields/)
6. [Custom Templates](/en/docs/technical/features/custom-templates/)
7. [Attachments](/en/docs/technical/features/attachments-library/)
8. [Comments](/en/docs/technical/features/comments/)
9. [Team Permissions](/en/docs/technical/features/team-roles/)
10. [Table Views](/en/docs/technical/features/table-views/)
