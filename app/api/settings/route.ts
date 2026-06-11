import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db/dbconfig";
import Settings from "@/lib/db/models/Settings";

// Default delivery settings
const DEFAULTS_DELIVERY = {
  deliveryFee: 150,
  freeDeliveryThreshold: 1500,
  deliveryRules: [
    { minOrder: 0,    maxOrder: 999,  fee: 200, label: "Below Rs. 1,000" },
    { minOrder: 1000, maxOrder: 1499, fee: 150, label: "Rs. 1,000 – 1,499" },
    { minOrder: 1500, maxOrder: null, fee: 0,   label: "Rs. 1,500 & above (FREE)" },
  ],
  useSimpleMode: true,
};

// Default store settings
const DEFAULTS_STORE = {
  shopName: "Savora Bistro",
  shopEmail: "contact@savorabistro.com",
  shopPhone: "0213 8899998",
  taxRate: "13",
  address: "742 Gourmet Boulevard, Culinary City",
  hours: "11:00 AM - 11:00 PM",
};

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key") || "deliverySettings";

    const doc = await Settings.findOne({ key });
    
    let defaultValue = {};
    if (key === "deliverySettings") {
      defaultValue = DEFAULTS_DELIVERY;
    } else if (key === "storeSettings") {
      defaultValue = DEFAULTS_STORE;
    }

    const value = doc ? { ...defaultValue, ...doc.value } : defaultValue;
    return NextResponse.json({ success: true, data: value });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key") || "deliverySettings";
    const body = await req.json();

    const updated = await Settings.findOneAndUpdate(
      { key },
      { key, value: body },
      { upsert: true, new: true }
    );
    return NextResponse.json({ success: true, data: updated.value });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
