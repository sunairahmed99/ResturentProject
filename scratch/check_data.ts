import dbConnect from "../lib/db/dbconfig";
import Deal from "../lib/db/models/Deal";
import Banner from "../lib/db/models/Banner";
import Offer from "../lib/db/models/Offer";

async function main() {
  await dbConnect();
  console.log("Connected.");

  const deals = await Deal.find({});
  console.log(`Deals: ${deals.length}`);
  for (const deal of deals) {
    console.log(`- Deal ${deal.dealId}: ${deal.name}`);
  }

  const banners = await Banner.find({});
  console.log(`Banners: ${banners.length}`);
  for (const b of banners) {
    console.log(`- Banner: ${b.title}`);
  }

  const offers = await Offer.find({});
  console.log(`Offers: ${offers.length}`);
  for (const o of offers) {
    console.log(`- Offer: ${o.title} ${o.discount}${o.suffix}`);
  }

  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
