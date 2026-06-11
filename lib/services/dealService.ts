import dbConnect from "../db/dbconfig";
import Deal, { IDeal } from "../db/models/Deal";
import MenuItem from "../db/models/MenuItem";

export async function getAllDeals(filterActive: boolean = false) {
  await dbConnect();
  const query = filterActive ? { isActive: true } : {};
  return await Deal.find(query)
    .populate({ path: "optionGroups.options.item", strictPopulate: false })
    .sort({ dealId: 1 });
}

export async function getDealById(id: string) {
  await dbConnect();
  return await Deal.findById(id).populate({ path: "optionGroups.options.item", strictPopulate: false });
}

export async function createDeal(data: Partial<IDeal>) {
  await dbConnect();

  // Auto-generate sequential dealId like DEAL-01, DEAL-02...
  let dealId = data.dealId;
  if (!dealId) {
    const allDeals = await Deal.find({}).sort({ dealId: -1 });
    if (allDeals.length > 0) {
      const lastId = allDeals[0].dealId; // e.g. "DEAL-09"
      const numPart = parseInt(lastId.split("-")[1], 10);
      const nextNum = isNaN(numPart) ? 1 : numPart + 1;
      dealId = `DEAL-${String(nextNum).padStart(2, "0")}`;
    } else {
      dealId = "DEAL-01";
    }
  }

  const newDeal = new Deal({ ...data, dealId });
  await newDeal.save();
  return await Deal.findById(newDeal._id).populate({ path: "optionGroups.options.item", strictPopulate: false });
}

export async function updateDeal(id: string, data: Partial<IDeal>) {
  await dbConnect();
  await Deal.findByIdAndUpdate(id, data, { new: true });
  return await Deal.findById(id).populate({ path: "optionGroups.options.item", strictPopulate: false });
}

export async function deleteDeal(id: string) {
  await dbConnect();
  return await Deal.findByIdAndDelete(id);
}
