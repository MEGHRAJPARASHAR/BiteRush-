// DNS override for systems with restricted DNS
const dns = require("dns");
dns.setServers(['8.8.8.8', '8.8.4.4']);

require("dotenv").config();
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const User = require("./models/user.model");
const Shop = require("./models/shop.model");
const Item = require("./models/item.model");

const seedData = async () => {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    console.log("🧹 Clearing old shop and item data...");
    await Shop.deleteMany({});
    await Item.deleteMany({});

    // 2. Find or create an owner user
    let owner = await User.findOne({ role: "owner" });
    if (!owner) {
      console.log("👤 No owner found. Creating a default owner account...");
      owner = await User.create({
        fullName: "BiteRush Owner Manager",
        email: "owner@biterush.com",
        password: "password123", // Will be hashed by pre-save hook
        role: "owner",
        isVerified: true,
      });
      console.log(`✅ Default owner created: ${owner.email}`);
    } else {
      console.log(`👤 Using existing owner: ${owner.email}`);
    }

    // 3. Define high-quality mock shops and items
    const shopsToCreate = [
      {
        name: "Gourmet Burger Bistro",
        description: "Premium flame-grilled burgers made with artisanal buns and fresh ingredients.",
        image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80",
        city: "Delhi",
        state: "Delhi",
        address: "Block-B, Connaught Place",
        cuisineTypes: ["Burgers", "Fast Food", "Beverages"],
        isOpen: true,
        avgRating: 4.5,
        totalRatings: 120,
        deliveryTime: 25,
        minOrderAmount: 200,
        dishes: [
          {
            name: "Classic Cheeseburger",
            description: "Juicy beef patty, melted cheddar cheese, lettuce, tomato, and signature house sauce.",
            image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
            category: "Burgers",
            price: 180,
            foodType: "non-veg",
          },
          {
            name: "Spicy Jalapeno Chicken Burger",
            description: "Crispy chicken breast, spicy jalapeno slices, melted pepper jack, and hot sriracha mayo.",
            image: "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?auto=format&fit=crop&w=600&q=80",
            category: "Burgers",
            price: 220,
            foodType: "non-veg",
          },
          {
            name: "Crispy Peri-Peri Fries",
            description: "Golden crispy fries tossed in hot and spicy peri-peri seasoning.",
            image: "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80",
            category: "Snacks",
            price: 99,
            foodType: "veg",
          },
          {
            name: "Veggie Loaded Club Sandwich",
            description: "Triple-decker sandwich with cucumber, tomato, lettuce, cheese, and vibrant green chutney.",
            image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80",
            category: "Sandwiches",
            price: 149,
            foodType: "veg",
          },
          {
            name: "Crispy Onion Rings",
            description: "Thick-cut panko breaded onion rings fried until golden brown, served with garlic aioli.",
            image: "https://images.unsplash.com/photo-1639024471283-2bc7b3c6a267?auto=format&fit=crop&w=600&q=80",
            category: "Snacks",
            price: 110,
            foodType: "veg",
          },
          {
            name: "Classic Oreo Shake",
            description: "Creamy vanilla milkshake blended with Oreo cookies and topped with whipped cream.",
            image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80",
            category: "Beverages",
            price: 120,
            foodType: "veg",
          }
        ]
      },
      {
        name: "Pizza Republica",
        description: "Authentic wood-fired pizzas with fresh mozzarella and homemade tomato sauce.",
        image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
        city: "Delhi",
        state: "Delhi",
        address: "Hauz Khas Village",
        cuisineTypes: ["Pizza", "Fast Food", "Desserts"],
        isOpen: true,
        avgRating: 4.7,
        totalRatings: 240,
        deliveryTime: 30,
        minOrderAmount: 300,
        dishes: [
          {
            name: "Classic Margherita Pizza",
            description: "Fresh mozzarella, san marzano tomatoes, fresh basil leaves, and a drizzle of olive oil.",
            image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80",
            category: "Pizza",
            price: 249,
            foodType: "veg",
          },
          {
            name: "Garden Fresh Paneer Pizza",
            description: "Onion, capsicum, tomato, sweet corn, and soft tandoori paneer cubes on mozzarella cheese.",
            image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80",
            category: "Pizza",
            price: 299,
            foodType: "veg",
          },
          {
            name: "Spicy Pepperoni Pizza",
            description: "Loaded with premium pork pepperoni, loaded mozzarella, and spicy tomato sauce.",
            image: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=600&q=80",
            category: "Pizza",
            price: 349,
            foodType: "non-veg",
          },
          {
            name: "Garlic Breadsticks",
            description: "Freshly baked garlic breadsticks brushed with melted butter and oregano, served with cheese dip.",
            image: "https://images.unsplash.com/photo-1544982503-9f984c14501a?auto=format&fit=crop&w=600&q=80",
            category: "Snacks",
            price: 129,
            foodType: "veg",
          },
          {
            name: "Virgin Mojito",
            description: "Refreshing summer cooler made with fresh mint, lime juice, simple syrup, and sparkling soda.",
            image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
            category: "Beverages",
            price: 90,
            foodType: "veg",
          },
          {
            name: "Chocolate Lava Cake",
            description: "Rich chocolate cake with a warm, gooey molten chocolate center.",
            image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
            category: "Desserts",
            price: 110,
            foodType: "veg",
          }
        ]
      },
      {
        name: "The Green Bowl",
        description: "Healthy and nutritious salad bowls, superfoods, and refreshing cold-pressed juices.",
        image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=600&q=80",
        city: "Delhi",
        state: "Delhi",
        address: "Cyber City, DLF Phase 3",
        cuisineTypes: ["Sandwiches", "Beverages", "Others"],
        isOpen: true,
        avgRating: 4.4,
        totalRatings: 85,
        deliveryTime: 20,
        minOrderAmount: 150,
        dishes: [
          {
            name: "Avocado Caesar Salad",
            description: "Fresh romaine lettuce, avocado, cherry tomatoes, croutons, and vegan Caesar dressing.",
            image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=600&q=80",
            category: "Others",
            price: 199,
            foodType: "veg",
          },
          {
            name: "Grilled Chicken Salad",
            description: "Warm flame-grilled chicken breast, organic greens, mixed bell peppers, and honey mustard dressing.",
            image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
            category: "Others",
            price: 249,
            foodType: "non-veg",
          },
          {
            name: "Paneer Tikka Salad Wrap",
            description: "Soft whole wheat tortilla wrapped around spicy grilled paneer tikka, lettuce, onion, and mint yogurt.",
            image: "https://images.unsplash.com/photo-1626700051175-6518c4793f06?auto=format&fit=crop&w=600&q=80",
            category: "Sandwiches",
            price: 180,
            foodType: "veg",
          },
          {
            name: "Green Detox Juice",
            description: "Cold-pressed health booster juice made with cucumber, green apple, spinach, celery, and lime.",
            image: "https://images.unsplash.com/photo-1610970881699-44a5587caaec?auto=format&fit=crop&w=600&q=80",
            category: "Beverages",
            price: 130,
            foodType: "veg",
          },
          {
            name: "Superfood Fruit Bowl",
            description: "Seasonal fresh fruits topped with honey, chia seeds, pumpkin seeds, and granola.",
            image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
            category: "Others",
            price: 160,
            foodType: "veg",
          }
        ]
      },
      {
        name: "Royal India Curry House",
        description: "Rich, aromatic traditional North Indian curries and soft clay-oven tandoori breads.",
        image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80",
        city: "Delhi",
        state: "Delhi",
        address: "Sector 18, Noida",
        cuisineTypes: ["North Indian", "Main Course"],
        isOpen: true,
        avgRating: 4.6,
        totalRatings: 310,
        deliveryTime: 35,
        minOrderAmount: 250,
        dishes: [
          {
            name: "Butter Chicken",
            description: "Tender tandoori chicken cooked in a rich, creamy, and mildly sweet tomato-butter gravy.",
            image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80",
            category: "Main Course",
            price: 299,
            foodType: "non-veg",
          },
          {
            name: "Paneer Butter Masala",
            description: "Fresh cottage cheese cubes simmered in a velvet tomato, cashew and butter sauce.",
            image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
            category: "Main Course",
            price: 249,
            foodType: "veg",
          },
          {
            name: "Dal Makhani",
            description: "Black lentils and kidney beans slow-cooked overnight with cream, butter, and spices.",
            image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
            category: "Main Course",
            price: 199,
            foodType: "veg",
          },
          {
            name: "Chicken Biryani",
            description: "Aromatic basmati rice layered with spiced chicken, saffron, fried onions, and fresh mint.",
            image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
            category: "Main Course",
            price: 280,
            foodType: "non-veg",
          },
          {
            name: "Butter Garlic Naan",
            description: "Traditional clay-oven flatbread brushed with fresh butter and minced garlic.",
            image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80",
            category: "South Indian",
            price: 60,
            foodType: "veg",
          },
          {
            name: "Gulab Jamun (2 pcs)",
            description: "Golden fried milk-solid dumplings soaked in a cardamom flavored sugar syrup.",
            image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
            category: "Desserts",
            price: 80,
            foodType: "veg",
          }
        ]
      },
      {
        name: "Golden Dragon Chinese",
        description: "Aromatic and sizzling Indo-Chinese street style noodles, dumplings, and appetizers.",
        image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80",
        city: "Delhi",
        state: "Delhi",
        address: "Saket Main Market",
        cuisineTypes: ["Chinese", "Fast Food"],
        isOpen: true,
        avgRating: 4.3,
        totalRatings: 180,
        deliveryTime: 25,
        minOrderAmount: 180,
        dishes: [
          {
            name: "Szechuan Veg Hakka Noodles",
            description: "Wok-tossed noodles with colorful bell peppers, cabbage, and hot Szechuan chili sauce.",
            image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80",
            category: "Chinese",
            price: 160,
            foodType: "veg",
          },
          {
            name: "Steam Chicken Dumplings",
            description: "Hand-folded dumplings filled with minced chicken and scallions, served with hot dip.",
            image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80",
            category: "Chinese",
            price: 140,
            foodType: "non-veg",
          },
          {
            name: "Chilli Paneer Dry",
            description: "Crispy paneer cubes tossed with red and green bell peppers, onions, and tangy soy-chili sauce.",
            image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80",
            category: "Chinese",
            price: 199,
            foodType: "veg",
          },
          {
            name: "Veg Spring Rolls (6 pcs)",
            description: "Crunchy golden fried wrappers filled with shredded seasoned stir-fried vegetables.",
            image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
            category: "Snacks",
            price: 130,
            foodType: "veg",
          },
          {
            name: "Chicken Manchurian Gravy",
            description: "Fried chicken balls simmered in a thick, savory, sweet and sour Manchurian soy sauce gravy.",
            image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80",
            category: "Chinese",
            price: 220,
            foodType: "non-veg",
          }
        ]
      }
    ];

    const additionalShops = [
      {
        name: "The Taco Club",
        description: "Mexican style street-food tacos, quesadillas, and loaded cheesy nachos.",
        image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80",
        city: "Delhi",
        state: "Delhi",
        address: "Green Park Extension",
        cuisineTypes: ["Fast Food", "Snacks"],
        isOpen: true,
        avgRating: 4.4,
        totalRatings: 95,
        deliveryTime: 20,
        minOrderAmount: 150,
        dishes: [
          {
            name: "Crunchy Paneer Taco",
            description: "Double shell taco loaded with crispy paneer, sour cream, fresh salsa, and shredded lettuce.",
            image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80",
            category: "Snacks",
            price: 120,
            foodType: "veg",
          },
          {
            name: "Grilled Chicken Quesadilla",
            description: "Warm flour tortilla loaded with grilled chicken, melted mozzarella, onion, and jalapenos.",
            image: "https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?auto=format&fit=crop&w=600&q=80",
            category: "Snacks",
            price: 180,
            foodType: "non-veg",
          },
          {
            name: "Loaded Cheese Nachos",
            description: "Crispy tortilla chips topped with warm liquid cheese sauce, black olives, jalapenos, and salsa dip.",
            image: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=600&q=80",
            category: "Snacks",
            price: 140,
            foodType: "veg",
          }
        ]
      },
      {
        name: "Sweet Treat Bakery",
        description: "Premium dessert boutique specializing in gourmet cakes, cheesecakes, and fudge cups.",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
        city: "Delhi",
        state: "Delhi",
        address: "Rajouri Garden",
        cuisineTypes: ["Desserts", "Beverages"],
        isOpen: true,
        avgRating: 4.8,
        totalRatings: 185,
        deliveryTime: 25,
        minOrderAmount: 150,
        dishes: [
          {
            name: "Blueberry Cheesecake Slice",
            description: "Rich and creamy Philadelphia style baked cheesecake with a sweet blueberry glaze overlay.",
            image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80",
            category: "Desserts",
            price: 150,
            foodType: "veg",
          },
          {
            name: "Red Velvet Cupcake",
            description: "Classic velvety red cocoa cupcake topped with a swirling cloud of sweet cream cheese frosting.",
            image: "https://images.unsplash.com/photo-1614707267537-b85acf00c4b8?auto=format&fit=crop&w=600&q=80",
            category: "Desserts",
            price: 70,
            foodType: "veg",
          },
          {
            name: "Hot Chocolate Fudge",
            description: "Warm, rich chocolate fudge cake served with chocolate syrup and nuts.",
            image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80",
            category: "Desserts",
            price: 120,
            foodType: "veg",
          }
        ]
      },
      {
        name: "South Express Dosa",
        description: "Traditional fermented rice crepe specialities, idlis, and vadas served with hot sambar.",
        image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80",
        city: "Delhi",
        state: "Delhi",
        address: "Defence Colony",
        cuisineTypes: ["South Indian", "Main Course"],
        isOpen: true,
        avgRating: 4.6,
        totalRatings: 215,
        deliveryTime: 25,
        minOrderAmount: 120,
        dishes: [
          {
            name: "Butter Masala Dosa",
            description: "Crispy thin rice crepe filled with tempered potato mash, brushed with pure butter.",
            image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80",
            category: "South Indian",
            price: 130,
            foodType: "veg",
          },
          {
            name: "Steamed Idli (2 pcs)",
            description: "Fluffy steamed rice and lentil cakes served with mixed vegetable sambar and coconut chutney.",
            image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
            category: "South Indian",
            price: 70,
            foodType: "veg",
          },
          {
            name: "Crispy Medu Vada",
            description: "Deep-fried savory black-gram lentil fritters shaped like doughnuts, crispy outside and soft inside.",
            image: "https://images.unsplash.com/photo-1589302168068-9a4960d57d8a?auto=format&fit=crop&w=600&q=80",
            category: "South Indian",
            price: 80,
            foodType: "veg",
          }
        ]
      }
    ];

    shopsToCreate.push(...additionalShops);

    // 4. Create shops and items
    for (const shopData of shopsToCreate) {
      const { dishes, ...shopFields } = shopData;

      // Create Shop
      const newShop = await Shop.create({
        ...shopFields,
        owner: owner._id,
      });

      console.log(`🏪 Created Restaurant: "${newShop.name}"`);

      // Create Dishes for this Shop
      const createdItems = [];
      for (const dish of dishes) {
        const newItem = await Item.create({
          ...dish,
          shop: newShop._id,
        });
        createdItems.push(newItem._id);
        console.log(`  🍔 Added Dish: "${newItem.name}" (${newItem.category})`);
      }

      // Link items array back to the Shop
      newShop.items = createdItems;
      await newShop.save();
    }

    console.log("🎉 Database seeding complete!");
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    mongoose.connection.close();
    process.exit(1);
  }
};

seedData();
