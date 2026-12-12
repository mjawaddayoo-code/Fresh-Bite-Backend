// Run: npm run seed   (safe to run again: existing data is kept)
// npm run seed:destroy removes ALL products, categories and coupons
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const Settings = require('../models/Settings');
const images = require('./images');

const categories = ['Burgers', 'Pizza', 'BBQ', 'Chinese', 'Biryani', 'Karahi', 'Bakery', 'Cakes', 'Sweets', 'Ice Cream', 'Shakes', 'Drinks', 'Deals'];

// [name, category, price, discountPrice, description, ingredients, stock]
const products = [
  ['Chicken Burger', 'Burgers', 550, 450, 'Juicy grilled chicken patty with fresh lettuce and house sauce.', ['Chicken patty', 'Bun', 'Lettuce', 'Sauce'], 50],
  ['Zinger Burger', 'Burgers', 650, null, 'Crispy fried chicken fillet with mayo and crunchy lettuce.', ['Chicken fillet', 'Bun', 'Mayo', 'Lettuce'], 50],
  ['Chicken Pizza', 'Pizza', 1400, 1200, 'Hand-tossed pizza topped with seasoned chicken and mozzarella.', ['Dough', 'Chicken', 'Mozzarella', 'Tomato sauce'], 30],
  ['BBQ Pizza', 'Pizza', 1500, null, 'Smoky BBQ chicken pizza with onions and cheese.', ['Dough', 'BBQ chicken', 'Onion', 'Mozzarella'], 30],
  ['Chicken Biryani', 'Biryani', 450, null, 'Fragrant basmati rice layered with spiced chicken.', ['Basmati rice', 'Chicken', 'Spices', 'Fried onion'], 40],
  ['Chicken Karahi', 'Karahi', 1800, 1650, 'Traditional karahi cooked with tomatoes, ginger and green chilies.', ['Chicken', 'Tomato', 'Ginger', 'Green chili'], 25],
  ['Chicken Wings', 'BBQ', 600, null, 'Spicy fried wings served with garlic dip.', ['Chicken wings', 'Spices', 'Garlic dip'], 40],
  ['Chicken Roll', 'Chinese', 300, null, 'Crispy paratha roll filled with chicken tikka and chutney.', ['Paratha', 'Chicken tikka', 'Chutney'], 60],
  ['Club Sandwich', 'Bakery', 500, null, 'Triple-layer sandwich with chicken, egg and fresh vegetables.', ['Bread', 'Chicken', 'Egg', 'Veggies'], 40],
  ['Chocolate Cake', 'Cakes', 1800, 1600, 'Rich chocolate sponge with ganache frosting (1 lb).', ['Flour', 'Cocoa', 'Cream', 'Eggs'], 15],
  ['Fresh Cream Cake', 'Cakes', 1700, null, 'Soft vanilla sponge layered with fresh cream and fruit (1 lb).', ['Flour', 'Cream', 'Eggs', 'Fruit'], 15],
  ['Gulab Jamun', 'Sweets', 900, null, 'Soft milk dumplings in cardamom syrup, per kg.', ['Khoya', 'Sugar syrup', 'Cardamom'], 20],
  ['Kheer', 'Sweets', 350, null, 'Slow-cooked rice pudding with dry fruits.', ['Milk', 'Rice', 'Sugar', 'Dry fruits'], 30],
  ['Falooda', 'Ice Cream', 400, null, 'Rose falooda with vermicelli, basil seeds and ice cream.', ['Milk', 'Rose syrup', 'Vermicelli', 'Ice cream'], 30],
  ['Chocolate Shake', 'Shakes', 350, 300, 'Thick chocolate milkshake topped with cream.', ['Milk', 'Chocolate', 'Ice cream'], 50],
  ['Cold Drink (1.5L)', 'Drinks', 220, null, 'Chilled soft drink, 1.5 litre bottle.', [], 100],
  ['Family Deal', 'Deals', 2800, 2400, '2 zinger burgers, 1 small pizza, large fries and 1.5L drink.', ['2 Zinger burgers', 'Small pizza', 'Fries', '1.5L drink'], 20, true],
];

// Sample options and add-ons, so the product page has something to choose
const size = [{ name: 'Size', options: [{ label: 'Small', priceDelta: 0 }, { label: 'Medium', priceDelta: 300 }, { label: 'Large', priceDelta: 600 }] }];
const burgerExtras = [{ name: 'Extra cheese', price: 80 }, { name: 'Extra sauce', price: 30 }];
const options = {
  'Chicken Burger': { extras: burgerExtras },
  'Zinger Burger': { extras: burgerExtras },
  'Chicken Pizza': { variants: size },
  'BBQ Pizza': { variants: size },
};

(async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set. Create a .env file (see .env.example)');
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  console.log(`Connected: ${mongoose.connection.host}  |  database: ${mongoose.connection.name}\n`);

  if (process.argv.includes('--destroy')) {
    await Promise.all([Product.deleteMany(), Category.deleteMany(), Coupon.deleteMany()]);
    console.log('Products, categories and coupons removed');
    return;
  }

  console.log('Categories:');
  const cats = {};
  for (const [i, name] of categories.entries()) {
    let cat = await Category.findOne({ name });
    const isNew = !cat;
    if (isNew) cat = await Category.create({ name, sortOrder: i });
    // Adds a photo only where there is none, so your own uploads are never replaced
    if (!cat.image?.url) await Category.updateOne({ _id: cat._id }, { image: { url: images.categories[name] } });
    cats[name] = cat;
    console.log(`  ${isNew ? '+ added ' : '= exists'}  ${name}`);
  }

  console.log('\nProducts:');
  for (const [name, cat, price, discountPrice, description, ingredients, stock, isDeal] of products) {
    const exists = await Product.exists({ name });
    if (!exists) {
      await Product.create({
        name, description, ingredients, stock, price,
        discountPrice: discountPrice || undefined,
        category: cats[cat]._id,
        featured: !!discountPrice,
        isDeal: !!isDeal || cat === 'Deals',
        ...options[name],
      });
    }
    const photo = await Product.updateOne(
      { name, $or: [{ images: { $exists: false } }, { images: { $size: 0 } }] },
      { images: [{ url: images.products[name] }] },
    );
    console.log(`  ${exists ? '= exists' : '+ added '}  ${name}  (Rs. ${price})${photo.modifiedCount ? '  + photo' : ''}`);
  }

  console.log('\nCoupons:');
  for (const c of [
    { code: 'WELCOME10', type: 'percentage', value: 10, minOrder: 500, maxDiscount: 300 },
    { code: 'SAVE20', type: 'percentage', value: 20, minOrder: 1500, maxDiscount: 500 },
    { code: 'FIRSTORDER', type: 'fixed', value: 150, minOrder: 800, usageLimit: 500 },
  ]) {
    await Coupon.updateOne({ code: c.code }, { $setOnInsert: c }, { upsert: true });
    console.log(`  ok  ${c.code}`);
  }

  // Only written the first time, so changes made in the admin panel are never overwritten
  await Settings.updateOne({ key: 'main' }, { $setOnInsert: { businessName: 'FreshBite', address: 'Sukkur, Sindh' } }, { upsert: true });

  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!email || !process.env.ADMIN_PASSWORD) {
    console.log('\nAdmin NOT created: set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
  } else if (await User.exists({ email })) {
    console.log(`\nAccount already exists: ${email}  (run "npm run admin" to make it admin / reset password)`);
  } else {
    await User.create({ name: process.env.ADMIN_NAME || 'Admin', email, password: process.env.ADMIN_PASSWORD, role: 'admin' });
    console.log(`\nAdmin created: ${email}`);
  }

  console.log('\nNow in the database:');
  console.log(`  categories: ${await Category.countDocuments()}`);
  console.log(`  products:   ${await Product.countDocuments()}`);
  console.log(`  coupons:    ${await Coupon.countDocuments()}`);
  console.log(`  users:      ${await User.countDocuments()}`);
  console.log('\nSeed finished.');
})()
  .catch((e) => { console.error('\nSeed failed:', e.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
