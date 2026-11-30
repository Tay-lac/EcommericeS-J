# Connecting the site to Shopify

This guide connects the Next.js site to the existing S&J Maker Co. Shopify store. Until you
finish it, the site keeps running on the placeholder catalog, so nothing breaks in the meantime.

You'll do everything here yourself in Shopify admin and Vercel. **Never paste the token into a
chat, an issue, a commit or a screenshot.** It only goes in Vercel's settings and your own
`.env.local` file.

Time: about 45 minutes, most of it tidying products in step 3.

---

## 1. Install the Headless channel and get a token

The Headless channel is Shopify's official way to sell through a custom site. It gives us a
Storefront API token and lets you choose which products the new site sees.

1. In Shopify admin, open **Settings > Apps and sales channels > Shopify App Store**, search for
   **Headless** (by Shopify) and install it.
2. Open **Sales channels > Headless** in the left menu and click **Create storefront**.
   Name it `S&J Maker Co. website`.
3. Under **Storefront API permissions**, click **Edit** and make sure these are on:
   - Read products, variants and collections
   - **Read product tags** (the site uses tags to hide CNC signs and to switch on personalization)
   - Read and modify cart
   - Read metafields if offered
4. Under **Manage API access > Storefront API**, find the **Private access token** and click to
   reveal it. Keep this tab open for step 4. (Ignore the public token; the site only uses the
   private one, on the server, so it never reaches shoppers' browsers.)
5. Find your store's `.myshopify.com` address: **Settings > Domains**, the one ending in
   `.myshopify.com`. Use that, not `sjmakerco.com`.

## 2. Choose which products the new site shows

Products only appear on the new site if they're published to the Headless channel. This is how
the CNC metal signs stay on the S&J CNC Metal site.

1. **Products**, select all the 3D printed products, then **More actions > Include in sales
   channels > Headless**.
2. Make sure **no CNC metal signs** are included. If any are, select them and use
   **Exclude from sales channels > Headless**.
3. Do the same for collections: **Products > Collections**, include the collections you want on
   the site (step 3) in the Headless channel.

Backup safety net: the site also hides anything in the `cnc-metal` collection or tagged `cnc`,
`metal-sign` or `hide-from-website`, even if it's published by mistake. Those rules live in
`src/config/catalog.ts`.

## 3. Tidy the catalog

The current store was set up for its theme, so a few things need filling in for the new site.

**Fix the "Untitled" product.** Give it a real name or set it to Draft. The site hides products
named "Untitled" until then.

**Create the shopper-facing collections.** Today the store only has `3d-prints`, `cnc-metal` and
`frontpage`, which the site hides (they're for the old theme). Create these, using exactly these
handles (the URL part shown under "Search engine listing") so the site's footer links work:

| Collection title         | Handle                     |
| ------------------------ | -------------------------- |
| Mini furniture           | `mini-furniture`           |
| Stands and shelves       | `stands-and-shelves`       |
| Bag tags and charms      | `bag-tags-and-charms`      |
| Cake toppers             | `cake-toppers`             |
| Sensory and pretend play | `sensory-and-pretend-play` |
| Seasonal and limited     | `seasonal-and-limited`     |

Tip: make them **Smart collections** with a condition like "Product tag is equal to
mini-furniture". Then tagging a new product is enough to file it. Add a short description and a
photo to each; without a photo, the site borrows the first product's photo. Collections with no
products are hidden automatically.

**Turn on personalization** (bag tags, charms, cake toppers). Two ways:

- **Quick:** add the tag `personalized` to the product. The product page gets one required
  "Name" box, up to 15 characters.
- **More control:** in **Settings > Custom data > Products**, add a definition named
  `Personalization`, namespace and key `custom.personalization`, type **JSON**, and tick
  **Storefronts** access. Then on a product, fill it in like this:

  ```json
  [
    { "label": "Name", "maxLength": 12 },
    { "label": "Age", "maxLength": 3, "required": false, "helpText": "Optional" }
  ]
  ```

Whatever the shopper types shows on the order in Shopify admin under the line item, like
`Name: Ava`.

**Optional extras** (also under **Settings > Custom data > Products**, each with Storefronts
access ticked):

- `custom.subtitle` (single line text): the short line under the title, like "Fits Smiski
  figures".
- `custom.highlights` (list of single line text): bullet facts like "About 2 in tall".

**Color swatches** come from each product's **Color** option. If you set a swatch color on an
option value in Shopify, the site uses it; otherwise it picks a soft color from the name (Pink,
Purple, Sage...).

## 4. Add the settings to Vercel

1. In Vercel, open the project, then **Settings > Environment Variables**.
2. Add these, for **Production** and **Preview**:

   | Name                               | Value                                     |
   | ---------------------------------- | ----------------------------------------- |
   | `SHOPIFY_STORE_DOMAIN`             | your `something.myshopify.com` address    |
   | `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` | the private token from step 1 (Sensitive) |

   Tick **Sensitive** on the token so nobody can read it back from the dashboard later.
   `COMMERCE_PROVIDER` can stay unset: with both values present the site switches to Shopify by
   itself.

3. **Deployments**, open the latest one, **⋯ > Redeploy**. The build fetches the real catalog,
   so if the domain or token is wrong, the build fails with a message saying which one.

To use the real store on your own computer, put the same two lines in `.env.local` (git
ignores that file) and run `pnpm dev`.

## 5. Free local pickup

1. **Settings > Shipping and delivery > Local pickup**, click your Las Cruces location and tick
   **This location offers local pickup**.
2. Expected pickup time: **Usually ready in 2 to 5 business days**.
3. Pickup instructions: where and when to pick up, and that you'll message them when it's
   ready.
4. Shopify doesn't charge for local pickup, so there's no price to set.

Shoppers then choose "Pick up" at checkout. The site's cart already tells them it's free.

## 6. Optional: instant updates when you edit products

The site caches the catalog and refreshes it at least hourly. To make edits show up within
seconds:

1. **Settings > Notifications > Webhooks** (at the bottom), **Create webhook** for each of
   **Product creation**, **Product update**, **Product deletion** and **Collection update**:
   format JSON, URL `https://YOUR-SITE.vercel.app/api/shopify/webhook`, latest API version.
2. Below the list Shopify shows "Your webhooks will be signed with …". Copy that value into
   Vercel as `SHOPIFY_WEBHOOK_SECRET` (Sensitive) and redeploy.

## 7. Check it works

On the deployed site:

- [ ] `/shop` shows the real products with real photos and prices, and **no metal signs**.
- [ ] Collections page lists your new collections.
- [ ] A personalized product shows the Name box. Add it to the cart with a name.
- [ ] The cart shows the name and the right subtotal.
- [ ] **Check out** opens Shopify's checkout with the item and the name on it.
- [ ] Checkout offers **Pick up** (free) as well as shipping, and accepts a discount code.
- [ ] Stop before paying, unless you've turned on test mode in **Settings > Payments**.

Later, at launch (Phase 8): when `sjmakerco.com` points to this site instead of the Shopify
theme, checkout needs its own subdomain such as `checkout.sjmakerco.com`. We'll set that up
then.
