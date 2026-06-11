import dbConnect from "../lib/db/dbconfig";
import Category from "../lib/db/models/Category";
import MenuItem from "../lib/db/models/MenuItem";

const categoriesToSeed = [
  {
    name: "Online Deals",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "BBQ",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Steaks",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Italian",
    image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Burgers",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Noodles & Rice",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Desserts",
    image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Beverages",
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Appetizers",
    image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Sandwiches",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=400&q=80",
    isActive: true
  },
  {
    name: "Chinese",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=400&q=80",
    isActive: true
  }
];

const menuItemsData: Record<string, Array<{ name: string; description: string; originalPrice: number; discountedPrice: number; image: string; badge?: string; isPopular?: boolean; isChefSignature?: boolean }>> = {
  "online-deals": [
    {
      name: "Single Zinger Combo",
      description: "Crispy chicken zinger burger served with golden French fries and a 350ml chilled soft drink.",
      originalPrice: 650,
      discountedPrice: 499,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80",
      badge: "Best Seller",
      isPopular: true
    },
    {
      name: "Double Zinger Feast",
      description: "Two crispy chicken zinger burgers, one large family French fries box, and a 1-liter soft drink.",
      originalPrice: 1200,
      discountedPrice: 950,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Family Pizza Deal",
      description: "One large pizza of your choice, four garlic bread slices, and a 1.5-liter soft drink.",
      originalPrice: 1800,
      discountedPrice: 1399,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Mughlai Feast Combo",
      description: "Half chicken karahi cooked in premium spices, four hot tandoori naan, salad, and mint raita.",
      originalPrice: 1500,
      discountedPrice: 1199,
      image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "BBQ Bonanza Pack",
      description: "Two juicy chicken tikka pieces, four flame-grilled seekh kebabs, and two hot parathas.",
      originalPrice: 1400,
      discountedPrice: 1099,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Chinese Trio Deal",
      description: "A serving of sweet & sour chicken manchurian, egg fried rice, and two crispy spring rolls.",
      originalPrice: 950,
      discountedPrice: 799,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Steak & Drink Duo",
      description: "One tender grilled tarragon chicken steak with fries, sautéed vegetables, and a soft drink.",
      originalPrice: 1650,
      discountedPrice: 1299,
      image: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Burger & Wings Combo",
      description: "Classic beef smash burger, four crispy buffalo hot wings, and a cold soft drink.",
      originalPrice: 1100,
      discountedPrice: 849,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Sandwich Lunch Deal",
      description: "A triple-layered club sandwich filled with chicken, eggs, and cheese, served with fries and drink.",
      originalPrice: 850,
      discountedPrice: 649,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Sweet Treat Pack",
      description: "A slice of chocolate fudge cake, one molten lava cake, and a scoop of vanilla ice cream.",
      originalPrice: 900,
      discountedPrice: 699,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80"
    }
  ],
  "bbq": [
    {
      name: "Charcoal Chicken Tikka Leg",
      description: "Juicy chicken leg piece marinated in yogurt and traditional spices, grilled over red-hot coal.",
      originalPrice: 450,
      discountedPrice: 399,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Spicy Tikka Breast",
      description: "Succulent chicken breast piece marinated with red chili flakes and fresh herbs, charcoal-grilled.",
      originalPrice: 490,
      discountedPrice: 429,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Creamy Malai Boti",
      description: "Boneless chicken cubes marinated in heavy cream, green chilies, and white pepper, grilled soft.",
      originalPrice: 850,
      discountedPrice: 750,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80",
      badge: "Must Try",
      isPopular: true
    },
    {
      name: "Flambé Beef Seekh Kebab",
      description: "Four skewers of minced beef blended with onions, coriander, and native spices, grilled to perfection.",
      originalPrice: 900,
      discountedPrice: 799,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Chicken Reshmi Kebab",
      description: "Super soft, melt-in-mouth chicken kebabs flavored with butter, cheese, and fresh coriander.",
      originalPrice: 800,
      discountedPrice: 699,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Premium Mutton Chops BBQ",
      description: "Six juicy mutton chops marinated in raw papaya paste and special herbs, grilled over slow fire.",
      originalPrice: 1800,
      discountedPrice: 1599,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80",
      isChefSignature: true
    },
    {
      name: "Charcoal Fish Tikka",
      description: "Cubed fish fillets marinated in mustard oil, lemon juice, and Tikka spices, grilled crispy outside.",
      originalPrice: 1200,
      discountedPrice: 1050,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Tender Beef Bihari Boti",
      description: "Spicy thin beef strips marinated overnight in mustard oil and Bihari masala, grilled extra tender.",
      originalPrice: 950,
      discountedPrice: 850,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Saffron Kasturi Boti",
      description: "Boneless chicken boti marinated in a golden blend of saffron, cream, and egg white, charcoal-grilled.",
      originalPrice: 890,
      discountedPrice: 790,
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Mega Mixed BBQ Platter",
      description: "A combination of 1 Seekh Kebab, 4 Malai Boti, 4 Chicken Boti, and 1 piece Chicken Tikka, serves 2.",
      originalPrice: 2400,
      discountedPrice: 2199,
      image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80",
      badge: "Signature",
      isChefSignature: true
    }
  ],
  "steaks": [
    {
      name: "Creamy Mushroom Beef Steak",
      description: "Premium beef tenderloin cut grilled to order, served with a velvety mushroom cream reduction and garlic mash.",
      originalPrice: 1850,
      discountedPrice: 1650,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Spicy Tarragon Chicken Steak",
      description: "Twin grilled chicken fillets topped with a creamy, spicy tarragon herb sauce, served with French fries.",
      originalPrice: 1450,
      discountedPrice: 1299,
      image: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Black Pepper Beef Steak",
      description: "Tenderloin beef steak pan-seared and coated with crushed black peppercorn demi-glace sauce.",
      originalPrice: 1890,
      discountedPrice: 1699,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Twin Steak Combo",
      description: "Best of both worlds: one chicken fillet and one beef fillet grilled, with separate pepper and tarragon sauces.",
      originalPrice: 2100,
      discountedPrice: 1899,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Moroccan Grilled Chicken Steak",
      description: "Succulent chicken breasts grilled and covered in a spicy Moroccan paste with citrus and herbs.",
      originalPrice: 1490,
      discountedPrice: 1350,
      image: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Firecracker Glazed Beef Steak",
      description: "Very spicy! Tender beef tenderloin grilled and coated in our signature sweet and hot firecracker chili glaze.",
      originalPrice: 1950,
      discountedPrice: 1750,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Mexican Salsa Beef Steak",
      description: "Grilled tenderloin topped with melting cheddar cheese, spicy jalapeños, and fresh chunky tomato salsa.",
      originalPrice: 1550,
      discountedPrice: 1399,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Garlic Butter Grilled Ribeye",
      description: "Premium ribeye cut seasoned with sea salt, pan-basted with garlic, rosemary, and unsalted country butter.",
      originalPrice: 2600,
      discountedPrice: 2299,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80",
      badge: "Chef Special",
      isChefSignature: true
    },
    {
      name: "French Caramelized Onion Steak",
      description: "Beef steak topped with sweet slow-caramelized French onions and gooey melted Swiss cheese.",
      originalPrice: 1900,
      discountedPrice: 1699,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Premium Dry-Aged T-Bone Steak",
      description: "400g prime dry-aged T-Bone steak grilled to your choice, served with baked potato and sour cream.",
      originalPrice: 2800,
      discountedPrice: 2499,
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80",
      badge: "Premium Cut",
      isChefSignature: true
    }
  ],
  "italian": [
    {
      name: "Alfredo Fettuccine Pasta",
      description: "Rich, creamy fettuccine pasta with tender chicken breast slices and fresh parmesan cheese.",
      originalPrice: 1195,
      discountedPrice: 999,
      image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Crusted Chicken Parmesan",
      description: "Crispy breaded chicken breast topped with rich marinara sauce and melted mozzarella cheese on pasta.",
      originalPrice: 1250,
      discountedPrice: 1099,
      image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Lasagna Al Forno",
      description: "Layers of fresh sheet pasta, rich beef bolognese sauce, béchamel, and melted golden mozzarella.",
      originalPrice: 1350,
      discountedPrice: 1199,
      image: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=500&q=80",
      badge: "Classic",
      isPopular: true
    },
    {
      name: "Stone-Baked Margherita Pizza",
      description: "Traditional thin-crust pizza topped with Italian tomato sauce, fresh mozzarella, olive oil, and basil.",
      originalPrice: 1100,
      discountedPrice: 950,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Creamy Basil Pesto Penne",
      description: "Penne pasta tossed in a rich cream sauce flavored with fresh basil pesto, topped with pine nuts.",
      originalPrice: 1150,
      discountedPrice: 999,
      image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Traditional Spaghetti Bolognese",
      description: "Spaghetti cooked al dente, topped with a slow-simmered rich Italian ground beef ragu.",
      originalPrice: 1200,
      discountedPrice: 1050,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Garlic Butter Shrimp Scampi",
      description: "Spaghetti tossed with sautéed prawns in a light garlic, lemon butter, and white wine reduction sauce.",
      originalPrice: 1650,
      discountedPrice: 1499,
      image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=500&q=80",
      isChefSignature: true
    },
    {
      name: "Smoked Turkey Carbonara",
      description: "Penne tossed with crispy smoked turkey bits, mushrooms, egg yolk, and rich cream cheese sauce.",
      originalPrice: 1290,
      discountedPrice: 1150,
      image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Four Cheese Baked Calzone",
      description: "Folded pizza stuffed with Mozzarella, Ricotta, Parmesan, and sharp Cheddar, baked golden brown.",
      originalPrice: 1250,
      discountedPrice: 1099,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Truffle Forest Mushroom Risotto",
      description: "Slow-cooked Arborio rice cooked in vegetable stock with forest mushrooms, finished with black truffle oil.",
      originalPrice: 1550,
      discountedPrice: 1399,
      image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=500&q=80",
      badge: "Exquisite",
      isChefSignature: true
    }
  ],
  "burgers": [
    {
      name: "Crispy Fried Zinger Burger",
      description: "Golden fried crispy chicken breast topped with fresh lettuce and cool mayo on a toasted bun.",
      originalPrice: 550,
      discountedPrice: 450,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Double Smash Beef Burger",
      description: "Two smashed beef patties, double cheddar cheese, pickles, and our signature secret burger sauce.",
      originalPrice: 750,
      discountedPrice: 650,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Mushroom Swiss Beef Burger",
      description: "Juicy beef patty topped with sautéed Swiss brown mushrooms, melted Swiss cheese, and garlic aioli.",
      originalPrice: 850,
      discountedPrice: 749,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Jalapeno Crunch Chicken Burger",
      description: "Crispy fried chicken, pickled jalapenos, spicy pepperjack cheese, and fiery habanero sauce.",
      originalPrice: 590,
      discountedPrice: 499,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Smoky BBQ Grilled Burger",
      description: "Grilled chicken fillet basted with hickory-smoked BBQ sauce, topped with crispy battered onion rings.",
      originalPrice: 650,
      discountedPrice: 550,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "The Big Monster Beef Burger",
      description: "Triple beef patty, double cheese layers, a sunny-side-up fried egg, and crispy turkey bacon strips.",
      originalPrice: 1250,
      discountedPrice: 1099,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80",
      badge: "Giant",
      isChefSignature: true
    },
    {
      name: "Flamin' Hot Cheetos Zinger",
      description: "Our signature zinger dipped in hot chili oil glaze and fully crusted with crushed Flamin' Hot Cheetos.",
      originalPrice: 650,
      discountedPrice: 550,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Texas Pulled Beef Rib Burger",
      description: "Juicy beef patty topped with sweet pulled beef rib meat, smokey BBQ glaze, and creamy coleslaw.",
      originalPrice: 990,
      discountedPrice: 899,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Avocado Herb Chicken Burger",
      description: "Char-grilled chicken breast, fresh sliced avocado, Swiss cheese, and home-made garlic herb mayonnaise.",
      originalPrice: 850,
      discountedPrice: 750,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Garden Veggie Delight Burger",
      description: "Crispy fried mixed vegetable and potato patty topped with sliced cucumber, tomato, and garlic yogurt sauce.",
      originalPrice: 450,
      discountedPrice: 380,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80"
    }
  ],
  "noodles-rice": [
    {
      name: "Stir-Fried Chicken Chow Mein",
      description: "Stir-fried noodles cooked with julienned chicken, cabbage, carrots, green onions, and savory soy sauce.",
      originalPrice: 795,
      discountedPrice: 699,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Classic Egg Fried Rice",
      description: "Wok-fried premium Basmati rice scrambled with fresh eggs, spring onions, and white pepper.",
      originalPrice: 550,
      discountedPrice: 480,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Chicken Wok Fried Rice",
      description: "Fragrant rice stir-fried in a hot wok with tender chicken bits, eggs, green peas, and carrots.",
      originalPrice: 750,
      discountedPrice: 650,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Signature Singaporean Rice",
      description: "Layers of steamed rice, spicy stir-fried chicken & veggies, topped with crispy egg noodles and garlic mayo drizzle.",
      originalPrice: 995,
      discountedPrice: 850,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80",
      badge: "Popular"
    },
    {
      name: "Fiery Beef Chili Noodles",
      description: "Spicy egg noodles tossed in red hot chili oil with tender sliced beef flank, garlic, and baby bok choy.",
      originalPrice: 895,
      discountedPrice: 799,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Wok Burnt Garlic Fried Rice",
      description: "Fragrant rice stir-fried with charred golden garlic bits, green beans, and roasted sesame oil.",
      originalPrice: 590,
      discountedPrice: 499,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Spicy Schezwan Noodles",
      description: "Thick wheat noodles stir-fried with shredded chicken and bell peppers in a hot, numbing Szechuan chili sauce.",
      originalPrice: 820,
      discountedPrice: 720,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Special Basmati Chicken Biryani",
      description: "Layered basmati rice infused with rich spices, saffron, yogurt, and tender marinated chicken pieces.",
      originalPrice: 650,
      discountedPrice: 550,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80",
      isChefSignature: true
    },
    {
      name: "Aromatic Beef Pulao",
      description: "Traditional Pakistani rice dish cooked slow in beef bone broth, loaded with whole spices and tender beef.",
      originalPrice: 750,
      discountedPrice: 650,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Spanish Seafood Paella Rice",
      description: "Saffron infused Calasparra rice cooked with prawns, squid rings, white fish fillets, and sweet peas in one pan.",
      originalPrice: 1450,
      discountedPrice: 1299,
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=500&q=80",
      badge: "Gourmet",
      isChefSignature: true
    }
  ],
  "desserts": [
    {
      name: "Chocolate Molten Lava Cake",
      description: "Warm chocolate cake with a rich liquid fudge center, served with a scoop of premium vanilla ice cream.",
      originalPrice: 550,
      discountedPrice: 480,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "New York Strawberry Cheesecake",
      description: "Creamy baked cheesecake on a graham cracker crust, topped with home-made sweet strawberry sauce.",
      originalPrice: 650,
      discountedPrice: 580,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Deconstructed Espresso Tiramisu",
      description: "Coffee-soaked Italian ladyfinger biscuits layered with rich mascarpone sabayon and premium cocoa dust.",
      originalPrice: 750,
      discountedPrice: 650,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Warm Butterscotch Bread Pudding",
      description: "Baked brioche bread pudding with raisins, served warm with a buttery sweet butterscotch reduction syrup.",
      originalPrice: 480,
      discountedPrice: 399,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Fresh Nutella Strawberry Waffles",
      description: "Two crispy freshly-baked waffles spread with thick Nutella and topped with sweet sliced strawberries.",
      originalPrice: 590,
      discountedPrice: 499,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Lotus Biscoff Ice Cream Sundae",
      description: "Vanilla bean ice cream layered with crunchy Biscoff cookie crumbs and warmed cookie butter sauce.",
      originalPrice: 650,
      discountedPrice: 550,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Hot Chocolate Fudge Brownie",
      description: "Chewy double-chocolate brownie loaded with walnuts, served hot and drizzled with hot chocolate fudge.",
      originalPrice: 350,
      discountedPrice: 299,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Velvet Cream Cheese Cake",
      description: "Layered vibrant red velvet cake filled and coated with vanilla bean cream cheese frosting.",
      originalPrice: 550,
      discountedPrice: 480,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Classic French Creme Brulee",
      description: "Rich, creamy vanilla bean custard topped with a layer of hard caramelized brown sugar shell.",
      originalPrice: 590,
      discountedPrice: 499,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Royal Arabic Cheese Kunafa",
      description: "Traditional Middle Eastern warm shredded pastry filled with sweet cheese, soaked in cardamom orange syrup.",
      originalPrice: 850,
      discountedPrice: 750,
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80",
      badge: "Royal Special",
      isChefSignature: true
    }
  ],
  "beverages": [
    {
      name: "Fresh Mint Margarita",
      description: "Refreshing cold drink blended with fresh mint leaves, lemon juice, sugar syrup, and carbonated soda.",
      originalPrice: 295,
      discountedPrice: 250,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Tropical Pina Colada",
      description: "Sweet and creamy mocktail blended with pineapple juice, coconut cream, milk, and ice slurry.",
      originalPrice: 395,
      discountedPrice: 350,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Soft Drink 350ml Can",
      description: "Chilled soft drink in a can. Choose from Coca Cola, Pepsi, Sprite, Fanta, or Diet Coke.",
      originalPrice: 120,
      discountedPrice: 100,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Freshly Squeezed Orange Juice",
      description: "100% natural, freshly-pressed sweet oranges served chilled without added sugar.",
      originalPrice: 390,
      discountedPrice: 320,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Brewed Peach Iced Tea",
      description: "Freshly brewed black tea sweetened and infused with real peach fruit extract, served with ice.",
      originalPrice: 290,
      discountedPrice: 240,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Chilled Mineral Water Large",
      description: "1.5-liter bottle of clean, purified premium drinking water served cold.",
      originalPrice: 150,
      discountedPrice: 130,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Blended Ice Cold Coffee",
      description: "Double shot espresso blended with cold full-cream milk, sugar, topped with vanilla ice cream.",
      originalPrice: 450,
      discountedPrice: 390,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80",
      badge: "Favorite"
    },
    {
      name: "Premium Strawberry Milkshake",
      description: "Thick creamy milkshake blended with ripe organic strawberries, milk, and strawberry ice cream.",
      originalPrice: 420,
      discountedPrice: 360,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Hot Honey Lemon Ginger Tea",
      description: "Hot soothing herbal tea infused with fresh ginger juice, organic honey, and lime juice.",
      originalPrice: 180,
      discountedPrice: 150,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Exotic Blue Lagoon Mocktail",
      description: "A gorgeous blue drink made with Blue Curacao syrup, fresh lemon, mint leaves, Sprite and club soda.",
      originalPrice: 350,
      discountedPrice: 299,
      image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=500&q=80"
    }
  ],
  "appetizers": [
    {
      name: "Cheesy Garlic Bread",
      description: "French baguette slices toasted with rich garlic butter, topped with melted mozzarella cheese.",
      originalPrice: 450,
      discountedPrice: 380,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Spicy Buffalo Wings",
      description: "Six pieces of crispy chicken wings tossed in a spicy, buttery Buffalo hot sauce, served with ranch.",
      originalPrice: 695,
      discountedPrice: 580,
      image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Honey Chilli Potato Fries",
      description: "Crispy double-fried potato fingers coated in a sweet, sticky honey chili garlic glaze.",
      originalPrice: 490,
      discountedPrice: 420,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Spicy Dynamite Prawns",
      description: "Crispy tempura fried prawns tossed in our famous creamy, sweet, and spicy sriracha mayo sauce.",
      originalPrice: 1250,
      discountedPrice: 1099,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80",
      badge: "Signature",
      isChefSignature: true
    },
    {
      name: "Italian Mozzarella Sticks",
      description: "Five breaded seasoned mozzarella cheese sticks deep-fried till gooey inside, served with warm marinara.",
      originalPrice: 590,
      discountedPrice: 499,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Crispy Vegetable Spring Rolls",
      description: "Four golden rolls stuffed with shredded chicken, cabbage, carrots, green onions, and spices.",
      originalPrice: 390,
      discountedPrice: 320,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Loaded Nachos Grande",
      description: "Mexican tortilla chips piled high with warm melted nacho cheese, chunky salsa, sour cream, and jalapenos.",
      originalPrice: 850,
      discountedPrice: 750,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Cheese Stuffed Fried Jalapenos",
      description: "Five large jalapenos cored, stuffed with cream cheese and cheddar, breaded and fried golden.",
      originalPrice: 650,
      discountedPrice: 550,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Golden Calamari Rings",
      description: "Lightly battered crispy salt & pepper squid rings, served with a tangy lemon tartar dipping sauce.",
      originalPrice: 990,
      discountedPrice: 850,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Mexican Chicken Quesadilla",
      description: "Two toasted tortillas stuffed with spiced grilled chicken breast strips, cheese, onions, and bell peppers.",
      originalPrice: 790,
      discountedPrice: 690,
      image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=500&q=80"
    }
  ],
  "sandwiches": [
    {
      name: "Classic Triple Club Sandwich",
      description: "Three layers of toasted bread filled with shredded chicken mayo, hard-boiled egg, cheese, and lettuce.",
      originalPrice: 795,
      discountedPrice: 699,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Grilled Basil Pesto Panini",
      description: "Sourdough panini filled with grilled chicken, melted mozzarella cheese, fresh tomatoes, and basil pesto sauce.",
      originalPrice: 850,
      discountedPrice: 750,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Philly Beef Steak Sandwich",
      description: "Slices of tender roast beef sautéed with onions and bell peppers, smothered in melted provolone cheese in a hoagie roll.",
      originalPrice: 950,
      discountedPrice: 850,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Smoky BBQ Chicken Sandwich",
      description: "Grilled chicken strips tossed in hickory BBQ sauce, topped with Swiss cheese and lettuce in white bread.",
      originalPrice: 690,
      discountedPrice: 599,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Cold Chicken Salad Sandwich",
      description: "Creamy mix of shredded chicken breast, mayonnaise, black pepper, and green celery in soft bran bread.",
      originalPrice: 550,
      discountedPrice: 480,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Spicy Tandoori Tikka Sandwich",
      description: "Chicken cubes marinated in hot tandoori tikka masala, grilled and layered with spicy mint chutney mayo.",
      originalPrice: 720,
      discountedPrice: 620,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Chicken Fajita Cheese Melt",
      description: "Pan-fried fajita chicken breast strips, bell peppers, onions, topped with melted Cheddar on panini bread.",
      originalPrice: 820,
      discountedPrice: 720,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Turkey Honey Mustard Sandwich",
      description: "Sliced premium turkey breast, melted Swiss cheese, fresh lettuce, tomatoes, and honey mustard glaze.",
      originalPrice: 890,
      discountedPrice: 780,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Caprese Melt Panini",
      description: "Fresh Mozzarella cheese rounds, ripe red tomato slices, fresh basil leaves, drizzled with sweet balsamic glaze.",
      originalPrice: 650,
      discountedPrice: 550,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Crispy Long Fish Sandwich",
      description: "Golden fried fish fillet, rich tartar sauce, pickled cucumbers, shredded lettuce in a long buttered brioche bun.",
      originalPrice: 850,
      discountedPrice: 750,
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=80",
      badge: "Seafood Special",
      isChefSignature: true
    }
  ],
  "chinese": [
    {
      name: "Classic Chicken Manchurian",
      description: "Crispy chicken cubes tossed in a rich, sweet, sour and spicy red gravy with spring onions.",
      originalPrice: 950,
      discountedPrice: 850,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80",
      isPopular: true
    },
    {
      name: "Beef Chili Dry",
      description: "Sliced beef tenderloin stir-fried dry with green chilies, ginger, garlic, and light soy glaze.",
      originalPrice: 1150,
      discountedPrice: 999,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80",
      badge: "Chef Choice",
      isPopular: true
    },
    {
      name: "Spicy Szechuan Chicken",
      description: "Chicken cubes cooked in dry Szechuan chili peppers, ginger, and garlic, in a thick chili sauce.",
      originalPrice: 950,
      discountedPrice: 850,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Kung Pao Chicken",
      description: "Stir-fried chicken breast cubes with crunchy roasted peanuts, dry red chilies, and celery in brown sauce.",
      originalPrice: 990,
      discountedPrice: 890,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Sweet & Sour Fried Fish",
      description: "Battered crispy fried fish fillets tossed with pineapples, onions, and bell peppers in sweet & sour glaze.",
      originalPrice: 1250,
      discountedPrice: 1099,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Fragrant Hot Garlic Chicken",
      description: "Stir-fried chicken breast chunks tossed in a rich, spicy, and heavily aromatic hot garlic soy sauce.",
      originalPrice: 950,
      discountedPrice: 850,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Cashew Nut Stir-Fried Chicken",
      description: "Chicken strips wok-fried with roasted cashew nuts, bell peppers, carrots, and sweet oyster sauce.",
      originalPrice: 1050,
      discountedPrice: 950,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Sweet Soy Mongolian Beef",
      description: "Sliced beef cooked with lots of green scallions and fresh white onions in a sweet dark soy glaze.",
      originalPrice: 1190,
      discountedPrice: 1050,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Spiced Fried Chicken Drumsticks",
      description: "Six pieces of crispy chicken drumsticks stuffed with savory minced chicken herbs and deep-fried.",
      originalPrice: 850,
      discountedPrice: 750,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80"
    },
    {
      name: "Sichuan Chili Tofu",
      description: "Spicy Mapo style tofu cubes cooked with minced chicken, ginger, and garlic in broad-bean paste sauce.",
      originalPrice: 750,
      discountedPrice: 650,
      image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=500&q=80",
      badge: "Spicy Delight",
      isChefSignature: true
    }
  ]
};

async function main() {
  await dbConnect();
  console.log("Connected to database.");

  // 1. Clear Categories and seed them
  console.log("Clearing all categories...");
  await Category.deleteMany({});
  console.log("Seeding categories...");
  await Category.insertMany(categoriesToSeed);
  console.log("Categories seeded successfully.");

  // 2. Clear Menu Items and seed them
  console.log("Clearing all menu items...");
  await MenuItem.deleteMany({});
  
  console.log("Seeding menu items...");
  let itemIdCounter = 1;
  const menuItemsToInsert = [];

  for (const [categorySlug, items] of Object.entries(menuItemsData)) {
    console.log(`Preparing ${items.length} items for category: ${categorySlug}`);
    for (const item of items) {
      menuItemsToInsert.push({
        ...item,
        itemId: itemIdCounter++,
        category: categorySlug,
        fromText: false
      });
    }
  }

  await MenuItem.insertMany(menuItemsToInsert);
  console.log(`Seeded ${menuItemsToInsert.length} menu items successfully.`);

  process.exit(0);
}

main().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
