import dbConnect from "../db/dbconfig";
import Offer, { IOffer } from "../db/models/Offer";

const defaultOffers = [
  {
    title: "Flat",
    discount: 25,
    suffix: "% Off",
    subtitle: "ON DELIVERY",
    isActive: true,
    bgColor: "#EDECE9",
    badgeColor: "#F5C842",
  },
];

export async function getAllOffers(filterActive: boolean = false) {
  await dbConnect();

  const count = await Offer.countDocuments();
  if (count === 0) {
    console.log("No offers found. Seeding default offers...");
    await Offer.insertMany(defaultOffers);
    console.log("Default offers seeded successfully.");
  }

  const query = filterActive ? { isActive: true } : {};
  return await Offer.find(query).sort({ createdAt: -1 });
}

export async function getOfferById(id: string) {
  await dbConnect();
  return await Offer.findById(id);
}

export async function createOffer(data: Partial<IOffer>) {
  await dbConnect();
  const newOffer = new Offer(data);
  return await newOffer.save();
}

export async function updateOffer(id: string, data: Partial<IOffer>) {
  await dbConnect();
  return await Offer.findByIdAndUpdate(id, data, { new: true });
}

export async function deleteOffer(id: string) {
  await dbConnect();
  return await Offer.findByIdAndDelete(id);
}
