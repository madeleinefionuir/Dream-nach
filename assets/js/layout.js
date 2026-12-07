(function () {
  var header = document.getElementById("site-header");
  var footer = document.getElementById("site-footer");

  if (header) {
    header.innerHTML = '<a href="index.html" class="logo">Mad Shopiee</a>';
  }

  if (footer) {
    footer.innerHTML =
      '<nav>' +
        '<a href="shop.html">Shop</a>' +
        '<a href="dream-nach.html">Dream-nach</a>' +
        '<a href="about.html">About</a>' +
        '<a href="contact.html">Contact</a>' +
        '<a href="policies.html">Policies</a>' +
        '<a href="cart.html">Cart</a>' +
      '</nav>' +
      '<p>A shop ran by an experimentalist</p>';
  }
})();
