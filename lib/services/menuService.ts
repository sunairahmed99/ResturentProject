import dbConnect from "../db/dbconfig";
import MenuItem, { IMenuItem } from "../db/models/MenuItem";
import { defaultMenuItems } from "./defaultMenuItems";

const initialMenuItems = defaultMenuItems;

export async function getAllMenuItems() {
  await dbConnect();
  
  // Auto-seed if database is empty
  const count = await MenuItem.countDocuments();
  if (count === 0) {
    console.log("Database empty. Seeding menu items...");
    await MenuItem.insertMany(initialMenuItems);
    console.log("Seeding menu items completed successfully.");
  }
  
  return await MenuItem.find({}).sort({ itemId: 1 });
}

export async function getMenuItemsByCategory(category: string) {
  await dbConnect();
  return await MenuItem.find({ category }).sort({ itemId: 1 });
}

export async function createMenuItem(data: Partial<IMenuItem>) {
  await dbConnect();
  
  // Find highest itemId to assign a new unique id
  const highestItem = await MenuItem.findOne({}).sort({ itemId: -1 });
  const nextId = highestItem ? highestItem.itemId + 1 : 1;
  
  const newItem = new MenuItem({
    ...data,
    itemId: nextId,
  });
  
  return await newItem.save();
}

export async function getMenuItemById(id: string) {
  await dbConnect();
  return await MenuItem.findById(id);
}

export async function updateMenuItem(id: string, data: Partial<IMenuItem>) {
  await dbConnect();
  return await MenuItem.findByIdAndUpdate(id, data, { new: true });
}

export async function deleteMenuItem(id: string) {
  await dbConnect();
  return await MenuItem.findByIdAndDelete(id);
}
