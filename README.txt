KENAFRIC BEVERAGES & BOTTLERS: PRODUCT PLACEHOLDER PAGES
=========================================================

What is here
------------
  burst/        ->  marketing.kenafricbev.com/burst
  refresh/      ->  marketing.kenafricbev.com/refresh
  cola-boost/   ->  marketing.kenafricbev.com/cola-boost

Each folder holds three files: index.html, style.css, script.js.
Nothing is loaded from other websites, so the pages are light and
work on any ordinary web host.

How to upload
-------------
Upload the three folders, as they are, into the root (public) folder
of marketing.kenafricbev.com. Keep the folder names unchanged, because
the pages link to each other ("Also on the way").

To preview on your computer first, open any index.html in a browser.

Things you may want to change
-----------------------------
1. Wording
   Open index.html. The product name, the line under it and
   "Coming soon" are plain text.

2. Countdown (off by default)
   In index.html find:   <body data-launch="">
   Put the launch date and time inside the quotes, for example:
       <body data-launch="2027-01-15T09:00:00+03:00">
   "Coming soon" is then replaced by a live countdown. When the date
   passes, the page shows "Out now". (+03:00 is Nairobi time.)

3. Colours
   Open style.css. Near the top there is one block per product
   (burst, refresh, cola-boost) with its colours.
   style.css and script.js are identical in all three folders, so if
   you edit one, copy it into the other two.

Notes
-----
- The colours and the lines under the names are placeholders, not
  taken from brand guidelines. Swap in the approved ones when ready.
- No logo is included; "Kenafric Beverages & Bottlers" is shown as text.
