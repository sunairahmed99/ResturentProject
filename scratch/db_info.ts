import dbConnect from "../lib/db/dbconfig";
import Category from "../lib/db/models/Category";
import MenuItem from "../lib/db/models/MenuItem";

async function main() {
  await dbConnect();
  console.log("Connected to database.");

  const categories = await Category.find({});
  console.log(`Found ${categories.length} categories:`);
  for (const cat of categories) {
    const count = await MenuItem.countDocuments({ category: cat.name.toLowerCase().replace(/\s+/g, "-") });
    console.log(`- ${cat.name} (slug in menu items: ${cat.name.toLowerCase().replace(/\s+/g, "-")}): ${count} items`);
  }

  const allItems = await MenuItem.find({});
  console.log(`Total Menu Items in DB: ${allItems.length}`);
  
  // List unique categories found in MenuItem
  const uniqueCategories = await MenuItem.distinct("category");
  console.log("Unique categories in MenuItem:", uniqueCategories);

  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
