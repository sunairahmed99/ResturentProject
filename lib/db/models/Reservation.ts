import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReservation extends Document {
  name: string;
  phone: string;
  guests: string;
  date: string;
  time: string;
  status: string;
}

const ReservationSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    guests: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, default: "pending" },
  },
  {
    timestamps: true,
  }
);

const Reservation: Model<IReservation> =
  mongoose.models.Reservation || mongoose.model<IReservation>("Reservation", ReservationSchema);

export default Reservation;
