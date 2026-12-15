---
title: "Product Types"
description: "There are different product types on arodoo, the type of the product determines it's inventory tracking functionality and it's accounting behavior when…"
name: "Products"
order: 17
translation: "technical/products/products"
---

There are different product types on arodoo, the type of the product determines it's inventory tracking functionality and it's accounting behavior when processed via invoices or refunds in both sales and purchasing.

The different product types are:

1.  **General Items** : The main product type for invoicing, it should be used for items which don't require inventory tracking. Suitable for expenses, services or items that don't require inventory tracking. This type can be optionally enabled for purchasing or sales, or both. They can be configured to have an expense account and a revenue account. They can also be used for asset acquisition expenses, but this usually means the expense account is an assets type of account instead.
2.  **Trade Goods** : Best used for ready-to-sell products that have inventory tracking enabled. This type of product is always enabled for purchasing and sales. Assuming they are products that are purchased to be sold, they can be configured to have a cost of goods sold account and a revenue account.
3.  **Consumables** : Best used for products that are purchased to be used in the operations of the business, like ink, cleaning supplies, office supplies, etc. This type of product is always enabled for purchasing and always disabled for sales. They can have a cost of goods sold account, which is used to track the cost of the consumable as it is used in the business. Consumptions can be handled via the product page.

## Fields of the Product Form Explained

1.  **Product Type** : Product type of the product, this is a select field that can be set to one of the product types available in arodoo. This is not editable once the product is created.
2.  **Inventory Tracking Active** : Whether the product is tracked in inventory or not. This is determined by the product type, for example, trade goods and consumables types are always inventory tracked, while general items are not.
3.  **Product Category** : Product category of the product, this is a select field that can be set to one of the categories available in your organization. This is a required field, and will default to the default product category set in the organization defaults settings. You can read more about product categories [here](/en/docs/technical/products/product-categories/) .
4.  **Name** : The product's display name shown in all invoices, refunds, and reports. Keep in mind, some transactions like invoices, will take a snapshot of the product name at the time of the transaction, so if this is changed later, the name in the old transactions will not be updated.
5.  **Description** : A brief description of the product or service. Invoices will default to this description when the product is selected. Descriptions can be modified at the time of creating the invoice, for the purpose of providing more information about the product for that particular invoice, like a description of the service or product provided for that specific invoice.
6.  **Pricing Information** :
   1.  **Price Includes Tax** : To control whether the default pricing for this product includes tax or it should be added to the price of the product during the creation of the invoice or other transactions.
   2.  **Purchasing Settings** :
      1.  **Is Purchasable** : To control if the product is available for purchasing. Based on the product type, this option may be optional, or may be enforced as on or off.
      2.  **Purchase Price** : Default cost when purchasing the product, can be overridden for specific vendors via pricing policies.
      3.  **Purchase Tax Type** : Tax category applied when purchasing the product. This is a required field. It will default to the default purchasing tax type set in the organization defaults settings.
      4.  **Expense Account** : Account where the cost of the product is recorded, or in the case of inventory tracked products, is the cost of goods sold account. This is the direct expense account for non-inventory products, and the cost of goods sold account for inventory products. This is a required field. It will default to the default expense account or cost of goods sold account set in the organization defaults settings.
      5.  **Fixed Asset Acquisition Expense** : This marks the product as an asset acquisition expense, and will allow selection of an asset account to debit the expenses there which can later be used to record the acquisition of the asset.
   3.  **Sales Settings** :
      1.  **Is Sellable** : To control if the product is available for selling. Based on the product type, this option may be optional, or may be enforced as on or off.
      2.  **Sale Price** : Default price used when selling the product, can be overridden for specific customers or sales channels via pricing policies.
      3.  **Sale Tax Type** : Tax category applied to sales of this product. This is a required field. It will default to the default sales tax type set in the organization defaults settings.
      4.  **Revenue Account** : Account where sales revenue for the product is recorded. This is a required field. It will default to the default revenue account set in the organization defaults settings.
      5.  **POS Enabled** : To control if the product is available in the products list in the Point of Sale app.
7.  **Barcode** : Unique product identifier for scanning and quick lookup. This is an optional field.
8.  **SKU** : Stock Keeping Unit identifier for internal tracking. This is an optional field.

Products can be archived or edited after they are created, but cannot be deleted. This is to prevent data loss and ensure that the product history is preserved in reporting and transactions that used them.

## Related Features

1. [Inventory Tracking](/en/docs/technical/features/inventory-tracking/)
2. [Product Categories](/en/docs/technical/products/product-categories/)
3. [Tax Types](/en/docs/technical/features/tax-types/)
4. [Attachments](/en/docs/technical/features/attachments-library/)
5. [Comments](/en/docs/technical/features/comments/)
