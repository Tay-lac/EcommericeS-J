# Form emails through Gmail

The custom order and contact forms email each submission from your own Gmail
account. Hitting **Reply** in Gmail answers the customer directly.

You need two things: a Gmail **app password** and two settings in Vercel.
Never paste the app password into chat, email, or the code. It only goes into Vercel.

## 1. Create a Gmail app password (about 3 minutes)

1. Sign in to the Gmail account the emails should come from (for example sjcncmetalworks@gmail.com).
2. Go to **myaccount.google.com/security**.
3. Under "How you sign in to Google", turn on **2-Step Verification** if it isn't on yet. Google requires it for app passwords.
4. Go to **myaccount.google.com/apppasswords**.
5. Type a name like `SJ Maker website` and click **Create**.
6. Google shows a 16-letter password in a yellow box. Copy it now; Google won't show it again.

## 2. Add it to Vercel

1. Open the project in Vercel → **Settings** → **Environment Variables**.
2. Add `GMAIL_USER` = the Gmail address from step 1. Environments: Production and Preview.
3. Add `GMAIL_APP_PASSWORD` = the 16-letter password (spaces are fine). Tick **Sensitive**. Environments: Production and Preview.
4. Optional: `FORMS_TO_EMAIL` sends submissions to a different inbox. It's already set to sjcncmetalworks@gmail.com.
5. Go to **Deployments**, open the latest production deployment, and click **Redeploy**. Settings only take effect on a new deploy.

## 3. Test it

Send a message from the Contact page. It should arrive within a minute, from
"S&J Maker Co. website". If it doesn't, check Vercel → Logs for a line starting
with `[forms]`.

## Good to know

- Gmail allows about 500 emails a day from a personal account, far more than a small shop's forms need.
- To stop the website sending, delete the app password at myaccount.google.com/apppasswords. Your normal Gmail password never changes.
