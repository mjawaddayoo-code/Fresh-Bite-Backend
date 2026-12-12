// Free-licensed sample photos from Wikimedia Commons. Replace them with your own photos from the admin panel.
// Credit / licence for each one: https://commons.wikimedia.org/wiki/File:<file name>
const commons = (file) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=900`;

const F = {
  chickenBurger: 'McD-McChicken.jpg',
  zinger: 'NCI Visuals Food Hamburger.jpg',
  burger: 'Hamburger (black bg).jpg',
  pizza: 'Pizza food.jpg',
  biryani: 'Sindhi Biryani.JPG',
  karahi: 'Chicken Qaurma.jpg',
  chicken: 'Fried-Chicken-Set.jpg',
  roll: 'Chicken Schnitzel Roll.jpg',
  sandwich: 'Club-sandwich.jpg',
  chocoCake: 'Chocolate cake with ganache frosting.jpg',
  creamCake: 'Chocolate cake (1).jpg',
  gulabJamun: 'Two Gulab Jamun in a plate 01.jpg',
  kheer: 'Kheer.jpg',
  falooda: 'The Royal Falooda.jpg',
  shake: 'Chocolate milkshake.JPG',
  drink: 'Coca cola bottles.JPG',
};

const map = (obj) => Object.fromEntries(Object.entries(obj).map(([name, key]) => [name, commons(F[key])]));

exports.products = map({
  'Chicken Burger': 'chickenBurger', 'Zinger Burger': 'zinger', 'Chicken Pizza': 'pizza', 'BBQ Pizza': 'pizza',
  'Chicken Biryani': 'biryani', 'Chicken Karahi': 'karahi', 'Chicken Wings': 'chicken', 'Chicken Roll': 'roll',
  'Club Sandwich': 'sandwich', 'Chocolate Cake': 'chocoCake', 'Fresh Cream Cake': 'creamCake', 'Gulab Jamun': 'gulabJamun',
  'Kheer': 'kheer', 'Falooda': 'falooda', 'Chocolate Shake': 'shake', 'Cold Drink (1.5L)': 'drink', 'Family Deal': 'burger',
});

exports.categories = map({
  'Burgers': 'burger', 'Pizza': 'pizza', 'BBQ': 'chicken', 'Chinese': 'roll', 'Biryani': 'biryani', 'Karahi': 'karahi',
  'Bakery': 'sandwich', 'Cakes': 'chocoCake', 'Sweets': 'gulabJamun', 'Ice Cream': 'falooda', 'Shakes': 'shake',
  'Drinks': 'drink', 'Deals': 'burger',
});
