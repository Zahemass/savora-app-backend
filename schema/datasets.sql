-- ============================================
-- INSERT DUMMY DATA
-- ============================================

-- 1. INSERT PLATFORMS
INSERT INTO platforms (name, logo_url, website) VALUES
('Amazon', 'https://logo.clearbit.com/amazon.in', 'https://amazon.in'),
('Flipkart', 'https://logo.clearbit.com/flipkart.com', 'https://flipkart.com'),
('Snapdeal', 'https://logo.clearbit.com/snapdeal.com', 'https://snapdeal.com'),
('Myntra', 'https://logo.clearbit.com/myntra.com', 'https://myntra.com'),
('Croma', 'https://logo.clearbit.com/croma.com', 'https://croma.com');

-- 2. INSERT PRODUCTS (30 products)
INSERT INTO products (name, category, brand, image_url, description) VALUES
-- Electronics (10 products)
('iPhone 15 Pro Max', 'Electronics', 'Apple', 'https://via.placeholder.com/300x300?text=iPhone+15+Pro', '256GB, Natural Titanium'),
('Samsung Galaxy S24 Ultra', 'Electronics', 'Samsung', 'https://via.placeholder.com/300x300?text=Galaxy+S24', '512GB, Titanium Gray'),
('OnePlus 12', 'Electronics', 'OnePlus', 'https://via.placeholder.com/300x300?text=OnePlus+12', '256GB, Flowy Emerald'),
('AirPods Pro 2nd Gen', 'Electronics', 'Apple', 'https://via.placeholder.com/300x300?text=AirPods+Pro', 'Active Noise Cancellation'),
('Sony WH-1000XM5', 'Electronics', 'Sony', 'https://via.placeholder.com/300x300?text=Sony+WH1000XM5', 'Wireless Noise Cancelling Headphones'),
('MacBook Air M2', 'Electronics', 'Apple', 'https://via.placeholder.com/300x300?text=MacBook+Air', '13-inch, 256GB, Midnight'),
('iPad Air 5th Gen', 'Electronics', 'Apple', 'https://via.placeholder.com/300x300?text=iPad+Air', '64GB, Space Gray'),
('Apple Watch Series 9', 'Electronics', 'Apple', 'https://via.placeholder.com/300x300?text=Apple+Watch', 'GPS, 45mm, Midnight Aluminum'),
('Samsung Galaxy Watch 6', 'Electronics', 'Samsung', 'https://via.placeholder.com/300x300?text=Galaxy+Watch', '44mm, Graphite'),
('Anker PowerCore 20000mAh', 'Electronics', 'Anker', 'https://via.placeholder.com/300x300?text=Power+Bank', 'Portable Charger'),

-- Home Appliances (5 products)
('LG 1.5 Ton Split AC', 'Home Appliances', 'LG', 'https://via.placeholder.com/300x300?text=LG+AC', '5 Star, Dual Inverter'),
('Samsung 7kg Washing Machine', 'Home Appliances', 'Samsung', 'https://via.placeholder.com/300x300?text=Washing+Machine', 'Fully Automatic Front Load'),
('Whirlpool 265L Refrigerator', 'Home Appliances', 'Whirlpool', 'https://via.placeholder.com/300x300?text=Refrigerator', 'Double Door, Frost Free'),
('Philips Air Fryer', 'Home Appliances', 'Philips', 'https://via.placeholder.com/300x300?text=Air+Fryer', '4.1L, Digital Display'),
('Dyson V12 Vacuum Cleaner', 'Home Appliances', 'Dyson', 'https://via.placeholder.com/300x300?text=Vacuum+Cleaner', 'Cordless, Lightweight'),

-- Fashion (5 products)
('Nike Air Max 270', 'Fashion', 'Nike', 'https://via.placeholder.com/300x300?text=Nike+Shoes', 'Running Shoes, Size 9'),
('Adidas Ultraboost 22', 'Fashion', 'Adidas', 'https://via.placeholder.com/300x300?text=Adidas+Shoes', 'Running Shoes, Black'),
('Levis 511 Slim Fit Jeans', 'Fashion', 'Levis', 'https://via.placeholder.com/300x300?text=Levis+Jeans', 'Dark Blue, 32W x 32L'),
('Tommy Hilfiger T-Shirt', 'Fashion', 'Tommy Hilfiger', 'https://via.placeholder.com/300x300?text=Tommy+TShirt', 'Cotton, Navy Blue, L'),
('Fossil Gen 6 Smartwatch', 'Fashion', 'Fossil', 'https://via.placeholder.com/300x300?text=Fossil+Watch', 'Stainless Steel, Black'),

-- Books (2 products)
('Atomic Habits Book', 'Books', 'Penguin', 'https://via.placeholder.com/300x300?text=Atomic+Habits', 'By James Clear, Paperback'),
('The Psychology of Money', 'Books', 'Jaico', 'https://via.placeholder.com/300x300?text=Psychology+Money', 'By Morgan Housel'),

-- Sports (3 products)
('Yoga Mat 6mm', 'Sports', 'Decathlon', 'https://via.placeholder.com/300x300?text=Yoga+Mat', 'Anti-slip, Blue'),
('Dumbbells Set 20kg', 'Sports', 'Kore', 'https://via.placeholder.com/300x300?text=Dumbbells', 'Adjustable, Chrome'),
('Resistance Bands Set', 'Sports', 'Boldfit', 'https://via.placeholder.com/300x300?text=Resistance+Bands', '5 Levels, With Handles'),

-- Groceries (5 products)
('Amul Butter 500g', 'Groceries', 'Amul', 'https://via.placeholder.com/300x300?text=Amul+Butter', 'Salted, Fresh'),
('Tata Tea Premium 1kg', 'Groceries', 'Tata', 'https://via.placeholder.com/300x300?text=Tata+Tea', 'Black Tea Leaves'),
('Maggi Noodles Pack of 12', 'Groceries', 'Maggi', 'https://via.placeholder.com/300x300?text=Maggi', 'Masala Flavor'),
('Fortune Sunflower Oil 5L', 'Groceries', 'Fortune', 'https://via.placeholder.com/300x300?text=Fortune+Oil', 'Refined Oil'),
('India Gate Basmati Rice 5kg', 'Groceries', 'India Gate', 'https://via.placeholder.com/300x300?text=Basmati+Rice', 'Premium Quality');

-- 3. INSERT PRODUCT PRICES (Each product has 3-5 platform prices with variations)
INSERT INTO product_prices (product_id, platform_id, price, original_price, discount_percentage, in_stock, product_url) VALUES
-- iPhone 15 Pro Max (Product ID: 1)
(1, 1, 134900, 139900, 4, true, 'https://amazon.in/product/1'),
(1, 2, 132999, 139900, 5, true, 'https://flipkart.com/product/1'),
(1, 5, 135900, 139900, 3, true, 'https://croma.com/product/1'),

-- Samsung Galaxy S24 Ultra (Product ID: 2)
(2, 1, 124999, 129999, 4, true, 'https://amazon.in/product/2'),
(2, 2, 123999, 129999, 5, true, 'https://flipkart.com/product/2'),
(2, 3, 126999, 129999, 2, true, 'https://snapdeal.com/product/2'),
(2, 5, 125499, 129999, 3, true, 'https://croma.com/product/2'),

-- OnePlus 12 (Product ID: 3)
(3, 1, 64999, 69999, 7, true, 'https://amazon.in/product/3'),
(3, 2, 63999, 69999, 9, true, 'https://flipkart.com/product/3'),
(3, 3, 66999, 69999, 4, true, 'https://snapdeal.com/product/3'),

-- AirPods Pro 2nd Gen (Product ID: 4)
(4, 1, 24900, 26900, 7, true, 'https://amazon.in/product/4'),
(4, 2, 24499, 26900, 9, true, 'https://flipkart.com/product/4'),
(4, 5, 25900, 26900, 4, true, 'https://croma.com/product/4'),

-- Sony WH-1000XM5 (Product ID: 5)
(5, 1, 29990, 33990, 12, true, 'https://amazon.in/product/5'),
(5, 2, 28990, 33990, 15, true, 'https://flipkart.com/product/5'),
(5, 5, 30990, 33990, 9, true, 'https://croma.com/product/5'),

-- MacBook Air M2 (Product ID: 6)
(6, 1, 114900, 119900, 4, true, 'https://amazon.in/product/6'),
(6, 2, 112900, 119900, 6, true, 'https://flipkart.com/product/6'),
(6, 5, 115900, 119900, 3, true, 'https://croma.com/product/6'),

-- iPad Air 5th Gen (Product ID: 7)
(7, 1, 59900, 64900, 8, true, 'https://amazon.in/product/7'),
(7, 2, 58900, 64900, 9, true, 'https://flipkart.com/product/7'),
(7, 5, 60900, 64900, 6, true, 'https://croma.com/product/7'),

-- Apple Watch Series 9 (Product ID: 8)
(8, 1, 44900, 46900, 4, true, 'https://amazon.in/product/8'),
(8, 2, 43900, 46900, 6, true, 'https://flipkart.com/product/8'),
(8, 5, 45900, 46900, 2, true, 'https://croma.com/product/8'),

-- Samsung Galaxy Watch 6 (Product ID: 9)
(9, 1, 29999, 33999, 12, true, 'https://amazon.in/product/9'),
(9, 2, 28999, 33999, 15, true, 'https://flipkart.com/product/9'),
(9, 3, 30999, 33999, 9, true, 'https://snapdeal.com/product/9'),

-- Anker PowerCore (Product ID: 10)
(10, 1, 3499, 3999, 13, true, 'https://amazon.in/product/10'),
(10, 2, 3299, 3999, 18, true, 'https://flipkart.com/product/10'),
(10, 3, 3599, 3999, 10, true, 'https://snapdeal.com/product/10'),

-- LG AC (Product ID: 11)
(11, 1, 42990, 49990, 14, true, 'https://amazon.in/product/11'),
(11, 2, 41990, 49990, 16, true, 'https://flipkart.com/product/11'),
(11, 5, 43990, 49990, 12, true, 'https://croma.com/product/11'),

-- Samsung Washing Machine (Product ID: 12)
(12, 1, 32990, 37990, 13, true, 'https://amazon.in/product/12'),
(12, 2, 31990, 37990, 16, true, 'https://flipkart.com/product/12'),
(12, 5, 33990, 37990, 11, true, 'https://croma.com/product/12'),

-- Whirlpool Refrigerator (Product ID: 13)
(13, 1, 25990, 29990, 13, true, 'https://amazon.in/product/13'),
(13, 2, 24990, 29990, 17, true, 'https://flipkart.com/product/13'),
(13, 5, 26990, 29990, 10, true, 'https://croma.com/product/13'),

-- Philips Air Fryer (Product ID: 14)
(14, 1, 8999, 12999, 31, true, 'https://amazon.in/product/14'),
(14, 2, 8499, 12999, 35, true, 'https://flipkart.com/product/14'),
(14, 5, 9499, 12999, 27, true, 'https://croma.com/product/14'),

-- Dyson Vacuum (Product ID: 15)
(15, 1, 38990, 44990, 13, true, 'https://amazon.in/product/15'),
(15, 2, 37990, 44990, 16, true, 'https://flipkart.com/product/15'),
(15, 5, 39990, 44990, 11, true, 'https://croma.com/product/15'),

-- Nike Air Max (Product ID: 16)
(16, 1, 8995, 12995, 31, true, 'https://amazon.in/product/16'),
(16, 2, 8495, 12995, 35, true, 'https://flipkart.com/product/16'),
(16, 4, 9495, 12995, 27, true, 'https://myntra.com/product/16'),

-- Adidas Ultraboost (Product ID: 17)
(17, 1, 14999, 17999, 17, true, 'https://amazon.in/product/17'),
(17, 2, 13999, 17999, 22, true, 'https://flipkart.com/product/17'),
(17, 4, 15499, 17999, 14, true, 'https://myntra.com/product/17'),

-- Levis Jeans (Product ID: 18)
(18, 1, 2499, 3499, 29, true, 'https://amazon.in/product/18'),
(18, 2, 2299, 3499, 34, true, 'https://flipkart.com/product/18'),
(18, 4, 2599, 3499, 26, true, 'https://myntra.com/product/18'),

-- Tommy Hilfiger T-Shirt (Product ID: 19)
(19, 1, 1399, 1999, 30, true, 'https://amazon.in/product/19'),
(19, 2, 1299, 1999, 35, true, 'https://flipkart.com/product/19'),
(19, 4, 1499, 1999, 25, true, 'https://myntra.com/product/19'),

-- Fossil Watch (Product ID: 20)
(20, 1, 10995, 14995, 27, true, 'https://amazon.in/product/20'),
(20, 2, 10495, 14995, 30, true, 'https://flipkart.com/product/20'),
(20, 4, 11495, 14995, 23, true, 'https://myntra.com/product/20'),

-- Atomic Habits (Product ID: 21)
(21, 1, 399, 599, 33, true, 'https://amazon.in/product/21'),
(21, 2, 359, 599, 40, true, 'https://flipkart.com/product/21'),
(21, 3, 429, 599, 28, true, 'https://snapdeal.com/product/21'),

-- Psychology of Money (Product ID: 22)
(22, 1, 299, 450, 34, true, 'https://amazon.in/product/22'),
(22, 2, 269, 450, 40, true, 'https://flipkart.com/product/22'),
(22, 3, 319, 450, 29, true, 'https://snapdeal.com/product/22'),

-- Yoga Mat (Product ID: 23)
(23, 1, 699, 999, 30, true, 'https://amazon.in/product/23'),
(23, 2, 649, 999, 35, true, 'https://flipkart.com/product/23'),
(23, 3, 749, 999, 25, true, 'https://snapdeal.com/product/23'),

-- Dumbbells (Product ID: 24)
(24, 1, 2999, 3999, 25, true, 'https://amazon.in/product/24'),
(24, 2, 2799, 3999, 30, true, 'https://flipkart.com/product/24'),
(24, 3, 3199, 3999, 20, true, 'https://snapdeal.com/product/24'),

-- Resistance Bands (Product ID: 25)
(25, 1, 899, 1299, 31, true, 'https://amazon.in/product/25'),
(25, 2, 849, 1299, 35, true, 'https://flipkart.com/product/25'),
(25, 3, 949, 1299, 27, true, 'https://snapdeal.com/product/25'),

-- Amul Butter (Product ID: 26)
(26, 1, 270, 285, 5, true, 'https://amazon.in/product/26'),
(26, 2, 265, 285, 7, true, 'https://flipkart.com/product/26'),
(26, 3, 275, 285, 4, true, 'https://snapdeal.com/product/26'),

-- Tata Tea (Product ID: 27)
(27, 1, 385, 420, 8, true, 'https://amazon.in/product/27'),
(27, 2, 375, 420, 11, true, 'https://flipkart.com/product/27'),
(27, 3, 395, 420, 6, true, 'https://snapdeal.com/product/27'),

-- Maggi (Product ID: 28)
(28, 1, 144, 168, 14, true, 'https://amazon.in/product/28'),
(28, 2, 138, 168, 18, true, 'https://flipkart.com/product/28'),
(28, 3, 149, 168, 11, true, 'https://snapdeal.com/product/28'),

-- Fortune Oil (Product ID: 29)
(29, 1, 885, 950, 7, true, 'https://amazon.in/product/29'),
(29, 2, 865, 950, 9, true, 'https://flipkart.com/product/29'),
(29, 3, 895, 950, 6, true, 'https://snapdeal.com/product/29'),

-- Basmati Rice (Product ID: 30)
(30, 1, 575, 650, 12, true, 'https://amazon.in/product/30'),
(30, 2, 555, 650, 15, true, 'https://flipkart.com/product/30'),
(30, 3, 585, 650, 10, true, 'https://snapdeal.com/product/30');

-- 4. INSERT GROCERY ITEMS
INSERT INTO grocery_items (name, category, unit, avg_price, image_url) VALUES
-- Staples
('Rice (Basmati)', 'Staples', 'kg', 120, 'https://via.placeholder.com/150?text=Rice'),
('Wheat Flour (Atta)', 'Staples', 'kg', 40, 'https://via.placeholder.com/150?text=Wheat'),
('Sugar', 'Staples', 'kg', 45, 'https://via.placeholder.com/150?text=Sugar'),
('Salt', 'Staples', 'kg', 20, 'https://via.placeholder.com/150?text=Salt'),
('Cooking Oil', 'Staples', 'L', 180, 'https://via.placeholder.com/150?text=Oil'),

-- Dairy
('Milk', 'Dairy', 'L', 60, 'https://via.placeholder.com/150?text=Milk'),
('Curd/Yogurt', 'Dairy', 'kg', 70, 'https://via.placeholder.com/150?text=Curd'),
('Butter', 'Dairy', 'kg', 480, 'https://via.placeholder.com/150?text=Butter'),
('Paneer', 'Dairy', 'kg', 350, 'https://via.placeholder.com/150?text=Paneer'),

-- Vegetables
('Potato', 'Vegetables', 'kg', 30, 'https://via.placeholder.com/150?text=Potato'),
('Onion', 'Vegetables', 'kg', 40, 'https://via.placeholder.com/150?text=Onion'),
('Tomato', 'Vegetables', 'kg', 50, 'https://via.placeholder.com/150?text=Tomato'),
('Carrot', 'Vegetables', 'kg', 45, 'https://via.placeholder.com/150?text=Carrot'),
('Green Beans', 'Vegetables', 'kg', 60, 'https://via.placeholder.com/150?text=Beans'),

-- Fruits
('Apple', 'Fruits', 'kg', 150, 'https://via.placeholder.com/150?text=Apple'),
('Banana', 'Fruits', 'dozen', 50, 'https://via.placeholder.com/150?text=Banana'),
('Orange', 'Fruits', 'kg', 80, 'https://via.placeholder.com/150?text=Orange'),
('Mango', 'Fruits', 'kg', 120, 'https://via.placeholder.com/150?text=Mango'),

-- Snacks
('Biscuits', 'Snacks', 'pack', 30, 'https://via.placeholder.com/150?text=Biscuits'),
('Chips', 'Snacks', 'pack', 40, 'https://via.placeholder.com/150?text=Chips'),
('Namkeen', 'Snacks', 'pack', 50, 'https://via.placeholder.com/150?text=Namkeen'),

-- Beverages
('Tea', 'Beverages', 'kg', 400, 'https://via.placeholder.com/150?text=Tea'),
('Coffee', 'Beverages', 'kg', 500, 'https://via.placeholder.com/150?text=Coffee'),
('Juice', 'Beverages', 'L', 120, 'https://via.placeholder.com/150?text=Juice');

-- 5. INSERT PRICE HISTORY (Last 30 days for top 5 products)
-- This creates a price trend for prediction feature
INSERT INTO price_history (product_id, platform_id, price, recorded_at) VALUES
-- iPhone price history (Product 1, Platform 1 - Amazon)
(1, 1, 139900, NOW() - INTERVAL '30 days'),
(1, 1, 138900, NOW() - INTERVAL '25 days'),
(1, 1, 137900, NOW() - INTERVAL '20 days'),
(1, 1, 136900, NOW() - INTERVAL '15 days'),
(1, 1, 135900, NOW() - INTERVAL '10 days'),
(1, 1, 134900, NOW() - INTERVAL '5 days'),
(1, 1, 134900, NOW()),

-- Samsung Galaxy price history (Product 2, Platform 2 - Flipkart)
(2, 2, 129999, NOW() - INTERVAL '30 days'),
(2, 2, 128999, NOW() - INTERVAL '25 days'),
(2, 2, 127999, NOW() - INTERVAL '20 days'),
(2, 2, 126999, NOW() - INTERVAL '15 days'),
(2, 2, 125999, NOW() - INTERVAL '10 days'),
(2, 2, 124999, NOW() - INTERVAL '5 days'),
(2, 2, 123999, NOW()),

-- OnePlus price history (Product 3, Platform 1 - Amazon)
(3, 1, 69999, NOW() - INTERVAL '30 days'),
(3, 1, 68999, NOW() - INTERVAL '25 days'),
(3, 1, 67999, NOW() - INTERVAL '20 days'),
(3, 1, 66999, NOW() - INTERVAL '15 days'),
(3, 1, 65999, NOW() - INTERVAL '10 days'),
(3, 1, 64999, NOW() - INTERVAL '5 days'),
(3, 1, 64999, NOW()),

-- AirPods price history (Product 4, Platform 2 - Flipkart)
(4, 2, 26900, NOW() - INTERVAL '30 days'),
(4, 2, 26400, NOW() - INTERVAL '25 days'),
(4, 2, 25900, NOW() - INTERVAL '20 days'),
(4, 2, 25400, NOW() - INTERVAL '15 days'),
(4, 2, 24900, NOW() - INTERVAL '10 days'),
(4, 2, 24499, NOW() - INTERVAL '5 days'),
(4, 2, 24499, NOW()),

-- MacBook price history (Product 6, Platform 1 - Amazon)
(6, 1, 119900, NOW() - INTERVAL '30 days'),
(6, 1, 118900, NOW() - INTERVAL '25 days'),
(6, 1, 117900, NOW() - INTERVAL '20 days'),
(6, 1, 116900, NOW() - INTERVAL '15 days'),
(6, 1, 115900, NOW() - INTERVAL '10 days'),
(6, 1, 114900, NOW() - INTERVAL '5 days'),
(6, 1, 114900, NOW());