---
title: "Types of Sales Pricing Policies"
description: "There are two main types of sales pricing policies:"
name: "Sales Pricing Policies"
order: 7
translation: "technical/sales/sales-pricing-policies"
---

There are two main types of sales pricing policies:

1.  **Customer Pricing Policies** : Applied to specific customers, these policies define special product prices that will automatically apply when creating invoices for those customers.
2.  **POS Pricing Policies** : Applied to point of sale terminals, these policies define special product prices that will apply when selling through specific POS terminals.

## Fields of the Sales Pricing Policy Form Explained

1.  **Policy Name** : The name of the pricing policy. This can be translated to multiple languages using the translation feature.

2.  **Policy Type** : Can be either "Customer" or "Point of Sale", determining how the policy will be applied.

3.  **Start Date** : Optional. If specified, the policy will only take effect from this date onwards, it will not apply automatically before this date.

4.  **End Date** : Optional. If specified, the policy will automatically expire and stop applying automatically after this date.

5.  **Active Status** : Determines if the policy is currently active. Inactive policies won't be applied even if all other conditions are met.

6.  **Customer/POS Selection** : Depending on the policy type:

   - For customer policies: Select one or more customers to whom this policy applies
   - For POS policies: Select one or more POS terminals where this policy applies

7.  **Product Pricing Rules** : For each product included in the policy, this will override the product's default sale price & can add default discounts:

   -  **Product** : The product to which the pricing policy applies
   -  **Original Price** : The standard purchase price of the product. Defaulted to the product's defined purchase price & can be modified as needed for the policy.
   -  **Discount Percentage** : Optional percentage discount to be applied
   -  **Discount Value** : This is the unit price discount to be applied. It will be applied as a fixed currency amount discount to the product's original price.
   -  **Actual Price** : This is the final unit price after applying the discount percentage or discount value. It is calculated automatically based on the original price and the discount.

## Documents in arodoo that implement pricing policies

1.  **Sales Invoices** : Sales invoices respect pricing policies when adding products to the invoice.
2.  **Sales Quotations** : Sales quotations respect pricing policies when adding products to the quotation.

## How Pricing Policies are Applied

1. Customer pricing policies are considered when creating invoices from the main arodoo application
2. POS pricing policies are considered when creating invoices from the point of sale terminals
3. Only one pricing policy can be active at a time for a given customer or POS terminal
4. Date-restricted policies are only considered active and apply within their valid date range
5. When a customer is first selected, the products are set to the customer pricing policy if one exists, otherwise the standard product price is used
6. If the customer is changed to one which has a different pricing policy, the products are updated to the new pricing policy
7. If a product is added while a pricing policy active customer is selected, the product price is set to the customer pricing policy price if one exists, otherwise the standard product price is used
8. The pricing after the product is added can still be modified, regardless if a pricing policy is active or not

## Best Practices

1.  **Policy Naming** : Use clear, descriptive names that indicate the purpose of the policy (e.g., "Key Accounts Customer Pricing", "Summer Sale 2024")
2.  **Date Ranges** : Use date ranges for temporary promotions, seasonal pricing, or time-limited supply terms with customers to avoid manually activating/deactivating policies
3.  **Regular Review** : Periodically review active pricing policies to ensure they remain relevant and accurate
4.  **Testing** : Always test new pricing policies with sample transactions after creating them to make sure they work as you expected

## Related Features

1. [Products](/en/docs/technical/products/products/)
2. [Sales Invoices](/en/docs/technical/sales/sales-invoices/)
3. [Sales Quotations](/en/docs/technical/sales/sales-quotations/)
4. [Customers](/en/docs/technical/sales/customers/)
5. [Points of Sale](/en/docs/technical/features/points-of-sale/)
