import dbConnect from "../db/dbconfig";
import Coupon, { ICoupon } from "../db/models/Coupon";

export async function getAllCoupons() {
  await dbConnect();
  return await Coupon.find({}).sort({ createdAt: -1 });
}

export async function getCouponById(id: string) {
  await dbConnect();
  return await Coupon.findById(id);
}

export async function getCouponByCode(code: string) {
  await dbConnect();
  return await Coupon.findOne({ code: code.toUpperCase().trim() });
}

export async function createCoupon(data: Partial<ICoupon>) {
  await dbConnect();
  const newCoupon = new Coupon(data);
  return await newCoupon.save();
}

export async function updateCoupon(id: string, data: Partial<ICoupon>) {
  await dbConnect();
  return await Coupon.findByIdAndUpdate(id, data, { new: true });
}

export async function deleteCoupon(id: string) {
  await dbConnect();
  return await Coupon.findByIdAndDelete(id);
}
