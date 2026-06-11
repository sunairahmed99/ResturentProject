import dbConnect from "../lib/db/dbconfig";
import Banner from "../lib/db/models/Banner";
import Offer from "../lib/db/models/Offer";

const bannerData = [
  {
    title: "IT'S Breakfast Time at FOODS INN",
    description: "SATURDAYS 8 AM TO 1 PM & SUNDAYS 8 AM TO 2 PM — DINE-IN, DELIVERY & TAKEAWAY",
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1400&q=85",
    isActive: true
  },
  {
    title: "Online Exclusive Deals — Up to 40% Off",
    description: "ORDER ONLINE FOR BEST PRICES",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85",
    isActive: true
  },
  {
    title: "Savour Our Signature Grills & BBQ Platters",
    description: "OPEN DAILY 11 AM TO MIDNIGHT — VIEW FULL MENU",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1400&q=85",
    isActive: true
  }
];

const offerData = [
  {
    title: "Flat",
    discount: 25,
    suffix: "% Off",
    subtitle: "ON DELIVERY",
    isActive: true,
    bgColor: "#FAF8F4",
    badgeColor: "#F5C842"
  }
];

async function main() {
  await dbConnect();
  console.log("Connected to DB.");

  console.log("Seeding banners...");
  await Banner.deleteMany({});
  await Banner.insertMany(bannerData);
  console.log("Banners seeded.");

  console.log("Seeding offers...");
  await Offer.deleteMany({});
  await Offer.insertMany(offerData);
  console.log("Offers seeded.");

  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
