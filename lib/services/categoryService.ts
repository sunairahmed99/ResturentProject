import dbConnect from "../db/dbconfig";
import Category, { ICategory } from "../db/models/Category";

const defaultCategories = [
  {
    name: "Online Deals",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80",
    order: 1,
  },
  {
    name: "BBQ",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=400&q=80",
    order: 2,
  },
  {
    name: "Steaks",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80",
    order: 3,
  },
  {
    name: "Italian",
    image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=400&q=80",
    order: 4,
  },
  {
    name: "Burgers",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
    order: 5,
  },
  {
    name: "Noodles & Rice",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80",
    order: 6,
  },
  {
    name: "Desserts",
    image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=400&q=80",
    order: 7,
  },
  {
    name: "Beverages",
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=400&q=80",
    order: 8,
  },
  {
    name: "Appetizers",
    image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?auto=format&fit=crop&w=400&q=80",
    order: 9,
  },
  {
    name: "Sandwiches",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=400&q=80",
    order: 10,
  },
  {
    name: "Chinese",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=400&q=80",
    order: 11,
  },
];

export async function getAllCategories(filterActive: boolean = false) {
  await dbConnect();

  const count = await Category.countDocuments();
  if (count === 0) {
    console.log("No categories found. Seeding default categories...");
    const defaultWithStatus = defaultCategories.map((c) => ({ ...c, isActive: true }));
    await Category.insertMany(defaultWithStatus);
    console.log("Default categories seeded successfully.");
  }

  const query = filterActive ? { isActive: true } : {};
  return await Category.find(query).sort({ order: 1, name: 1 });
}

export async function getCategoryById(id: string) {
  await dbConnect();
  return await Category.findById(id);
}

export async function createCategory(data: Partial<ICategory>) {
  await dbConnect();
  const newCategory = new Category(data);
  return await newCategory.save();
}

export async function updateCategory(id: string, data: Partial<ICategory>) {
  await dbConnect();
  return await Category.findByIdAndUpdate(id, data, { new: true });
}

export async function deleteCategory(id: string) {
  await dbConnect();
  return await Category.findByIdAndDelete(id);
}
