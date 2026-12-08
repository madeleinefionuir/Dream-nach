(function () {
  var header = document.getElementById("site-header");
  var footer = document.getElementById("site-footer");

  if (header) {
    var name = "Mad Shopiee";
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

    var html = name;
    if (play) {
      html = name.split("").map(function (c, i) {
        return '<span class="ch" style="--i:' + i + '" aria-hidden="true">' +
               (c === " " ? "&nbsp;" : c) + '</span>';
      }).join("");
    }

    header.innerHTML =
      '<a href="index.html" class="logo' + (play ? ' intro' : '') +
      '" aria-label="Mad Shopiee">' + html + '</a>';
  }

  if (footer) {
    footer.innerHTML =
      '<nav>' +
        '<a href="shop.html">Shop</a>' +
        '<a href="dream-nach.html">Dream-nach</a>' +
        '<a href="about.html">About</a>' +
        '<a href="contact.html">Contact</a>' +
        '<a href="policies.html">Policies</a>' +
        '<a href="cart.html">Cart <span data-cart-count hidden></span></a>' + 
      '</nav>' +
      '<p>A shop in a shed in Dream-NACH.</p>';
  }
})();
