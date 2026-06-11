import dbConnect from "../db/dbconfig";
import Reservation, { IReservation } from "../db/models/Reservation";

export async function createReservation(data: {
  name: string;
  phone: string;
  guests: string;
  date: string;
  time: string;
}) {
  await dbConnect();
  
  const newReservation = new Reservation({
    name: data.name,
    phone: data.phone,
    guests: data.guests,
    date: data.date,
    time: data.time,
    status: "pending",
  });
  
  return await newReservation.save();
}

export async function getAllReservations() {
  await dbConnect();
  return await Reservation.find({}).sort({ createdAt: -1 });
}

export async function updateReservationStatus(id: string, status: string) {
  await dbConnect();
  return await Reservation.findByIdAndUpdate(id, { status }, { new: true });
}

