import dbConnect from "../db/dbconfig";
import Banner, { IBanner } from "../db/models/Banner";

const defaultBanners = [
  {
    title: "Breakfast Time at Savora Bistro",
    description: "SATURDAYS 8 AM TO 1 PM & SUNDAYS 8 AM TO 2 PM — DINE-IN, DELIVERY & TAKEAWAY",
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1400&q=85",
  },
  {
    title: "Exclusive Online Deals — Up to 40% Off Today",
    description: "ORDER ONLINE FOR BEST PRICES",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85",
  },
  {
    title: "Savour Our Signature Grills & BBQ Platters",
    description: "OPEN DAILY 11 AM TO MIDNIGHT — VIEW FULL MENU",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1400&q=85",
  },
];

export async function getAllBanners(filterActive: boolean = false) {
  await dbConnect();
  
  const count = await Banner.countDocuments();
  if (count === 0) {
    console.log("No banners found. Seeding default banners...");
    const defaultWithStatus = defaultBanners.map(b => ({ ...b, isActive: true }));
    await Banner.insertMany(defaultWithStatus);
    console.log("Default banners seeded successfully.");
  }
  
  const query = filterActive ? { isActive: true } : {};
  return await Banner.find(query).sort({ createdAt: -1 });
}

export async function createBanner(data: Partial<IBanner>) {
  await dbConnect();
  const newBanner = new Banner(data);
  return await newBanner.save();
}

export async function updateBanner(id: string, data: Partial<IBanner>) {
  await dbConnect();
  return await Banner.findByIdAndUpdate(id, data, { new: true });
}

export async function deleteBanner(id: string) {
  await dbConnect();
  return await Banner.findByIdAndDelete(id);
}
