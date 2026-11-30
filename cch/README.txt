CHICKEN CRAVING HUB: ONLINE MENU (HTML, CSS, JS)
Open index.html in a browser, or upload the whole folder to any web host.

ONE THING YOU MUST DO BEFORE LAUNCH: replace the DUMMY UPI IDs with each branch's real one
  (every branch ships with a dummy ID such as cch-mirzapur@invalid. Its handle "@invalid" is not a real bank, so a payment
   attempt fails safely and a "Demo mode" note shows on the payment screen. This lets you see how UPI looks.)
  Open menu.js and fill in "upi" for every branch, for example:
    {name: "Mirzapur", ..., wa: "917778066638", upi: "cchmirzapur@okhdfcbank"}
  - Use the real UPI ID of that branch's own shop account. Customers' money goes exactly there.
  - Leave "" and UPI is hidden for that branch (customers can still use cash).
  - Change "payee" at the top of menu.js to the name that should appear in the customer's UPI app.

HOW PAYMENT WORKS
  UPI: customer chooses a branch, taps "Pay Rs X with UPI". Their UPI app opens with the exact amount and
       an order reference filled in (a QR code is shown for computers). After paying, they enter the UPI
       reference number (UTR) from their receipt and tap "Send paid order". WhatsApp opens for THAT branch
       with the order, amount, UTR and order reference. The shop matches the UTR and amount in its UPI app
       before starting the order. The same UTR cannot be used twice in one browser.
  Cash: "Cash on delivery" (delivery) or "Pay at the shop" (pickup). The order goes to the branch on WhatsApp
       straight away.

WHAT A WEBSITE ALONE CANNOT DO
  A plain website cannot see whether a UPI payment really went through, and WhatsApp always needs the customer
  to tap Send. So the shop must check the UTR before preparing a UPI order. For automatic payment confirmation
  (and orders reaching the shop with no tap by the customer) you need a payment gateway such as Razorpay or
  Cashfree plus a small server, and the WhatsApp Business API. Ask us to add that when you are ready.

OTHER SETTINGS (menu.js): branch names, addresses, WhatsApp numbers, menu items and prices.
Logo: save as img/logo.png. Food photos: put them in img/ and add the path to the item in menu.js.

DELIVERY ADDRESS (new)
  The cart asks for flat/house number and building, street and area, and an optional landmark (city is Ahmedabad),
  plus a Home / Work / Other label. "Pin my exact location" adds a Google Maps link to the order so the rider can find
  the customer (the browser asks permission; if it is refused the customer just types the address). Addresses can be
  saved on the customer's own device and re-used with one tap. Nothing is stored on any server.

DESIGN NOTES
  Fonts: Bowlby One (headlines) and Caveat Brush (hand-drawn notes) load from Google Fonts, Montserrat for everything else.
  They are set at the top of style.css (--display, --hand, --font). If the CCH brand has its own font, change them there.
  If the fonts cannot load (offline) the site falls back to heavy system fonts, so headlines never turn thin.
  The food icons have little faces that blink. The cards are fixed in place on hover so the + button never moves under a finger.

IF WHATSAPP DOES NOT OPEN
  The site opens WhatsApp for the customer's chosen branch. Some browsers and embedded pages block pop-ups. In that case
  the confirmation screen says so and shows an "Open WhatsApp" button, the full order message with a "Copy order message"
  button, and the branch number with a "Copy number" button, so the customer can paste the order into WhatsApp by hand.
  The page never navigates away on its own when it is embedded inside another website.
