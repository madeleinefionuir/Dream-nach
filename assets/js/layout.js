/* Dream-nach - assets/js/layout.js
 * Fills <header id="site-header"> and <footer id="site-footer"> on every page.
 * Edit the name, menu or accepted payments once here and it changes everywhere.
 */
(function () {
  var SHOP_NAME = "Dream-nach";

  var MENU = [
    ["shop.html", "Shop"],
    ["dream-nach.html", "Dream-nach"],
    ["about.html", "About"],
    ["contact.html", "Contact"],
    ["policies.html", "Policies"],
    ["cart.html", "Cart"]
  ];

  // Shown in the footer. Only list what you have really set up in cart.js / Stripe.
  var PAYMENTS = ["Card", "Apple Pay", "Google Pay", "PayPal", "Bank transfer", "Revolut"];

  var header = document.getElementById("site-header");
  var footer = document.getElementById("site-footer");
  var current = location.pathname.split("/").pop() || "index.html";

  if (header) {
    var play = true;

    // Only play once per visit
    try {
      if (sessionStorage.getItem("introSeen")) {
        play = false;
      } else {
        sessionStorage.setItem("introSeen", "1");
      }
    } catch (e) {}

    // Skip for people who've asked their device to reduce motion
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      play = false;
    }

    var html = SHOP_NAME;
    if (play) {
      html = SHOP_NAME.split("").map(function (c, i) {
        return '<span class="ch" style="--i:' + i + '" aria-hidden="true">' +
               (c === " " ? "&nbsp;" : c) + '</span>';
      }).join("");
    }

    header.innerHTML =
      '<a href="index.html" class="logo' + (play ? ' intro' : '') +
      '" aria-label="' + SHOP_NAME + '">' + html + '</a>';
  }

  if (footer) {
    var links = MENU.map(function (item) {
      var href = item[0];
      var label = item[1];
      var extra = href === current ? ' aria-current="page"' : "";
      // small counter next to Cart, filled in by cart.js
      var count = href === "cart.html" ? ' <span data-cart-count hidden></span>' : "";
      return '<a href="' + href + '"' + extra + '>' + label + count + '</a>';
    }).join("");

    footer.innerHTML =
      '<nav aria-label="Main menu">' + links + '</nav>' +
      '<p class="payments">We accept: ' + PAYMENTS.join(", ") + '</p>' +
      '<p>A shop in a shed in Dream-NACH.</p>';
  }
})();
